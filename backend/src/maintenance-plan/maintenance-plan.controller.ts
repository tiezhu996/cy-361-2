import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common";
import { MaintenancePlanService } from "./maintenance-plan.service";
import { MaintenancePlan } from "./maintenance-plan.entity";
import { CreateMaintenancePlanDto, UpdateMaintenancePlanDto } from "./dto/maintenance-plan.dto";

@Controller("api/maintenance-plans")
export class MaintenancePlanController {
  constructor(private readonly maintenancePlanService: MaintenancePlanService) {}

  @Get()
  async findAll(
    @Query("equipmentId") equipmentId?: string,
    @Query("isEnabled") isEnabled?: string,
  ): Promise<MaintenancePlan[]> {
    return this.maintenancePlanService.findAll(
      equipmentId ? Number(equipmentId) : undefined,
      isEnabled !== undefined ? isEnabled === "true" : undefined,
    );
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<MaintenancePlan> {
    return this.maintenancePlanService.findOne(Number(id));
  }

  @Post()
  async create(@Body() dto: CreateMaintenancePlanDto): Promise<MaintenancePlan> {
    return this.maintenancePlanService.create(dto);
  }

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateMaintenancePlanDto,
  ): Promise<MaintenancePlan> {
    return this.maintenancePlanService.update(Number(id), dto);
  }

  @Delete(":id")
  async remove(@Param("id") id: string): Promise<void> {
    return this.maintenancePlanService.remove(Number(id));
  }
}
