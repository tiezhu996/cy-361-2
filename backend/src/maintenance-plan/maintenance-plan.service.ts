import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import { MaintenancePlan, CycleType } from "./maintenance-plan.entity";
import { CreateMaintenancePlanDto, UpdateMaintenancePlanDto } from "./dto/maintenance-plan.dto";

@Injectable()
export class MaintenancePlanService {
  constructor(
    @InjectRepository(MaintenancePlan)
    private maintenancePlanRepository: Repository<MaintenancePlan>,
  ) {}

  async findAll(equipmentId?: number, isEnabled?: boolean): Promise<MaintenancePlan[]> {
    const where: Record<string, unknown> = {};
    if (equipmentId !== undefined) {
      where.equipmentId = equipmentId;
    }
    if (isEnabled !== undefined) {
      where.isEnabled = isEnabled;
    }
    return this.maintenancePlanRepository.find({
      where,
      relations: ["equipment"],
      order: { nextMaintenanceDate: "ASC" },
    });
  }

  async findOne(id: number): Promise<MaintenancePlan> {
    const plan = await this.maintenancePlanRepository.findOne({
      where: { id },
      relations: ["equipment", "maintenanceRecords"],
    });
    if (!plan) {
      throw new NotFoundException(`维护计划ID ${id} 不存在`);
    }
    return plan;
  }

  async create(dto: CreateMaintenancePlanDto): Promise<MaintenancePlan> {
    const nextDate = dto.nextMaintenanceDate
      ? new Date(dto.nextMaintenanceDate)
      : this.calculateNextMaintenanceDate(
          new Date(dto.startDate),
          dto.cycleType,
          dto.cycleDay ?? null,
        );

    const plan = this.maintenancePlanRepository.create({
      ...dto,
      startDate: new Date(dto.startDate),
      nextMaintenanceDate: nextDate,
      cycleDay: dto.cycleDay ?? null,
    });
    return this.maintenancePlanRepository.save(plan);
  }

  async update(id: number, dto: UpdateMaintenancePlanDto): Promise<MaintenancePlan> {
    const plan = await this.findOne(id);
    const updateData: Partial<MaintenancePlan> = {};

    if (dto.cycleType !== undefined) {
      updateData.cycleType = dto.cycleType;
    }
    if (dto.cycleDay !== undefined) {
      updateData.cycleDay = dto.cycleDay;
    }
    if (dto.startDate !== undefined) {
      updateData.startDate = new Date(dto.startDate);
    }
    if (dto.durationHours !== undefined) {
      updateData.durationHours = dto.durationHours;
    }
    if (dto.isEnabled !== undefined) {
      updateData.isEnabled = dto.isEnabled;
    }
    if (dto.nextMaintenanceDate !== undefined) {
      updateData.nextMaintenanceDate = new Date(dto.nextMaintenanceDate);
    } else if (dto.cycleType !== undefined || dto.cycleDay !== undefined) {
      updateData.nextMaintenanceDate = this.calculateNextMaintenanceDate(
        plan.nextMaintenanceDate || new Date(),
        dto.cycleType || plan.cycleType,
        dto.cycleDay ?? plan.cycleDay,
      );
    }
    Object.assign(plan, updateData);
    return this.maintenancePlanRepository.save(plan);
  }

  async remove(id: number): Promise<void> {
    const result = await this.maintenancePlanRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`维护计划ID ${id} 不存在`);
    }
  }

  async findDueMaintenancePlans(date: Date): Promise<MaintenancePlan[]> {
    const dateOnly = new Date(date.toDateString());
    return this.maintenancePlanRepository.find({
      where: {
        isEnabled: true,
        nextMaintenanceDate: LessThanOrEqual(dateOnly),
      },
      relations: ["equipment"],
    });
  }

  async updateLastMaintenanceDate(planId: number, date: Date): Promise<MaintenancePlan> {
    const plan = await this.findOne(planId);
    plan.lastMaintenanceDate = new Date(date.toDateString());
    plan.nextMaintenanceDate = this.calculateNextMaintenanceDate(
      plan.lastMaintenanceDate,
      plan.cycleType,
      plan.cycleDay,
    );
    return this.maintenancePlanRepository.save(plan);
  }

  private calculateNextMaintenanceDate(
    fromDate: Date,
    cycleType: CycleType,
    cycleDay: number | null,
  ): Date {
    const next = new Date(fromDate);
    next.setHours(0, 0, 0, 0);

    switch (cycleType) {
      case "weekly":
        next.setDate(next.getDate() + 7);
        if (cycleDay !== null && cycleDay >= 1 && cycleDay <= 7) {
          const currentDay = next.getDay() === 0 ? 7 : next.getDay();
          const diff = cycleDay - currentDay;
          next.setDate(next.getDate() + diff);
        }
        break;
      case "monthly":
        next.setMonth(next.getMonth() + 1);
        if (cycleDay !== null && cycleDay >= 1 && cycleDay <= 31) {
          const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
          next.setDate(Math.min(cycleDay, lastDay));
        }
        break;
      case "quarterly":
        next.setMonth(next.getMonth() + 3);
        if (cycleDay !== null && cycleDay >= 1 && cycleDay <= 31) {
          const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
          next.setDate(Math.min(cycleDay, lastDay));
        }
        break;
      case "yearly":
        next.setFullYear(next.getFullYear() + 1);
        if (cycleDay !== null && cycleDay >= 1 && cycleDay <= 366) {
          const yearStart = new Date(next.getFullYear(), 0, 1);
          yearStart.setDate(yearStart.getDate() + cycleDay - 1);
          next.setMonth(yearStart.getMonth());
          next.setDate(yearStart.getDate());
        }
        break;
      default:
        throw new BadRequestException(`不支持的维护周期类型: ${cycleType}`);
    }

    return next;
  }
}
