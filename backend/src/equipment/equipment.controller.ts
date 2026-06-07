import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common";
import { EquipmentService } from "./equipment.service";
import { Equipment, EquipmentStatus } from "./equipment.entity";
import { CreateEquipmentDto, UpdateEquipmentDto } from "./dto/equipment.dto";

@Controller("api/equipments")
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  async findAll(
    @Query("category") category?: string,
    @Query("status") status?: EquipmentStatus,
    @Query("keyword") keyword?: string,
  ): Promise<Equipment[]> {
    return this.equipmentService.findAll(category, status, keyword);
  }

  @Get("categories")
  async getCategories(): Promise<string[]> {
    return this.equipmentService.getCategories();
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<Equipment> {
    return this.equipmentService.findOne(Number(id));
  }

  @Post()
  async create(@Body() dto: CreateEquipmentDto): Promise<Equipment> {
    return this.equipmentService.create(dto);
  }

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateEquipmentDto,
  ): Promise<Equipment> {
    return this.equipmentService.update(Number(id), dto);
  }

  @Put(":id/status")
  async updateStatus(
    @Param("id") id: string,
    @Body("status") status: EquipmentStatus,
  ): Promise<Equipment> {
    return this.equipmentService.updateStatus(Number(id), status);
  }

  @Delete(":id")
  async remove(@Param("id") id: string): Promise<void> {
    return this.equipmentService.remove(Number(id));
  }
}
