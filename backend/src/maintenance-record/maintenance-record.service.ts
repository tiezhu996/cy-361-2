import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { MaintenanceRecord, MaintenanceRecordStatus } from "./maintenance-record.entity";
import { CreateMaintenanceRecordDto, UpdateMaintenanceRecordDto, CompleteMaintenanceRecordDto } from "./dto/maintenance-record.dto";
import { EquipmentService } from "../equipment/equipment.service";
import { MaintenancePlanService } from "../maintenance-plan/maintenance-plan.service";

@Injectable()
export class MaintenanceRecordService {
  constructor(
    @InjectRepository(MaintenanceRecord)
    private maintenanceRecordRepository: Repository<MaintenanceRecord>,
    private equipmentService: EquipmentService,
    private maintenancePlanService: MaintenancePlanService,
  ) {}

  async findAll(
    equipmentId?: number,
    status?: MaintenanceRecordStatus,
    maintenanceType?: "scheduled" | "unscheduled",
  ): Promise<MaintenanceRecord[]> {
    const where: Record<string, unknown> = {};
    if (equipmentId !== undefined) {
      where.equipmentId = equipmentId;
    }
    if (status) {
      where.status = status;
    }
    if (maintenanceType) {
      where.maintenanceType = maintenanceType;
    }
    return this.maintenanceRecordRepository.find({
      where,
      relations: ["equipment", "plan"],
      order: { startTime: "DESC" },
    });
  }

  async findOne(id: number): Promise<MaintenanceRecord> {
    const record = await this.maintenanceRecordRepository.findOne({
      where: { id },
      relations: ["equipment", "plan"],
    });
    if (!record) {
      throw new NotFoundException(`维护记录ID ${id} 不存在`);
    }
    return record;
  }

  async create(dto: CreateMaintenanceRecordDto): Promise<MaintenanceRecord> {
    await this.equipmentService.findOne(dto.equipmentId);

    if (dto.planId !== undefined) {
      await this.maintenancePlanService.findOne(dto.planId);
    }

    const record = this.maintenanceRecordRepository.create({
      ...dto,
      startTime: new Date(dto.startTime),
      endTime: dto.endTime ? new Date(dto.endTime) : null,
    });

    if (dto.status === "in_progress" || !dto.status) {
      await this.equipmentService.updateStatus(dto.equipmentId, "maintenance");
    }

    return this.maintenanceRecordRepository.save(record);
  }

  async update(id: number, dto: UpdateMaintenanceRecordDto): Promise<MaintenanceRecord> {
    const record = await this.findOne(id);
    const updateData: Partial<MaintenanceRecord> = {};

    if (dto.startTime !== undefined) {
      updateData.startTime = new Date(dto.startTime);
    }
    if (dto.endTime !== undefined) {
      updateData.endTime = dto.endTime ? new Date(dto.endTime) : null;
    }
    if (dto.content !== undefined) {
      updateData.content = dto.content;
    }
    if (dto.replacedParts !== undefined) {
      updateData.replacedParts = dto.replacedParts ?? null;
    }
    if (dto.maintainer !== undefined) {
      updateData.maintainer = dto.maintainer;
    }
    if (dto.status !== undefined) {
      updateData.status = dto.status;
    }
    if (dto.remark !== undefined) {
      updateData.remark = dto.remark ?? null;
    }

    Object.assign(record, updateData);
    return this.maintenanceRecordRepository.save(record);
  }

  async complete(id: number, dto: CompleteMaintenanceRecordDto): Promise<MaintenanceRecord> {
    const record = await this.findOne(id);

    if (record.status === "completed") {
      throw new BadRequestException("该维护记录已完成，无需重复操作");
    }

    if (record.status === "cancelled") {
      throw new BadRequestException("该维护记录已取消，无法标记为完成");
    }

    record.endTime = new Date(dto.endTime);
    record.content = dto.content;
    record.replacedParts = dto.replacedParts || null;
    record.remark = dto.remark || null;
    record.status = "completed";

    const saved = await this.maintenanceRecordRepository.save(record);

    await this.equipmentService.updateStatus(record.equipmentId, "available");

    if (record.planId) {
      await this.maintenancePlanService.updateLastMaintenanceDate(record.planId, record.endTime);
    }

    return saved;
  }

  async cancel(id: number, remark?: string): Promise<MaintenanceRecord> {
    const record = await this.findOne(id);

    if (record.status === "completed") {
      throw new BadRequestException("该维护记录已完成，无法取消");
    }

    record.status = "cancelled";
    if (remark) {
      record.remark = remark;
    }

    const saved = await this.maintenanceRecordRepository.save(record);

    const inProgressRecords = await this.maintenanceRecordRepository.count({
      where: {
        equipmentId: record.equipmentId,
        status: "in_progress",
      },
    });

    if (inProgressRecords === 0) {
      await this.equipmentService.updateStatus(record.equipmentId, "available");
    }

    return saved;
  }

  async remove(id: number): Promise<void> {
    const result = await this.maintenanceRecordRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`维护记录ID ${id} 不存在`);
    }
  }
}
