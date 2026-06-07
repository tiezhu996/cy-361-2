import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like } from "typeorm";
import { Equipment, EquipmentStatus } from "./equipment.entity";
import { CreateEquipmentDto, UpdateEquipmentDto } from "./dto/equipment.dto";

@Injectable()
export class EquipmentService {
  constructor(
    @InjectRepository(Equipment)
    private equipmentRepository: Repository<Equipment>,
  ) {}

  async findAll(
    category?: string,
    status?: EquipmentStatus,
    keyword?: string,
  ): Promise<Equipment[]> {
    const where: Record<string, unknown> = {};
    if (category) {
      where.category = category;
    }
    if (status) {
      where.status = status;
    }
    if (keyword) {
      return this.equipmentRepository.find({
        where: [
          { name: Like(`%${keyword}%`), ...where },
          { equipmentNo: Like(`%${keyword}%`), ...where },
          { model: Like(`%${keyword}%`), ...where },
        ],
        relations: ["maintenancePlans"],
        order: { id: "DESC" },
      });
    }
    return this.equipmentRepository.find({
      where,
      relations: ["maintenancePlans"],
      order: { id: "DESC" },
    });
  }

  async findOne(id: number): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findOne({
      where: { id },
      relations: ["maintenancePlans", "maintenanceRecords"],
    });
    if (!equipment) {
      throw new NotFoundException(`设备ID ${id} 不存在`);
    }
    return equipment;
  }

  async create(dto: CreateEquipmentDto): Promise<Equipment> {
    const equipment = this.equipmentRepository.create({
      ...dto,
      purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : null,
    });
    return this.equipmentRepository.save(equipment);
  }

  async update(id: number, dto: UpdateEquipmentDto): Promise<Equipment> {
    const equipment = await this.findOne(id);
    Object.assign(equipment, {
      ...dto,
      purchaseDate: dto.purchaseDate ? new Date(dto.purchaseDate) : equipment.purchaseDate,
    });
    return this.equipmentRepository.save(equipment);
  }

  async updateStatus(id: number, status: EquipmentStatus): Promise<Equipment> {
    const equipment = await this.findOne(id);
    equipment.status = status;
    return this.equipmentRepository.save(equipment);
  }

  async remove(id: number): Promise<void> {
    const result = await this.equipmentRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`设备ID ${id} 不存在`);
    }
  }

  async getCategories(): Promise<string[]> {
    const result = await this.equipmentRepository
      .createQueryBuilder("equipment")
      .select("DISTINCT equipment.category", "category")
      .getRawMany();
    return result.map((r) => r.category);
  }
}
