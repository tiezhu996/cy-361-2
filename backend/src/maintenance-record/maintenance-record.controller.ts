import { Controller, Get, Post, Put, Delete, Body, Param, Query } from "@nestjs/common";
import { MaintenanceRecordService } from "./maintenance-record.service";
import { MaintenanceRecord, MaintenanceRecordStatus } from "./maintenance-record.entity";
import { CreateMaintenanceRecordDto, UpdateMaintenanceRecordDto, CompleteMaintenanceRecordDto } from "./dto/maintenance-record.dto";

@Controller("api/maintenance-records")
export class MaintenanceRecordController {
  constructor(private readonly maintenanceRecordService: MaintenanceRecordService) {}

  @Get()
  async findAll(
    @Query("equipmentId") equipmentId?: string,
    @Query("status") status?: MaintenanceRecordStatus,
    @Query("maintenanceType") maintenanceType?: "scheduled" | "unscheduled",
  ): Promise<MaintenanceRecord[]> {
    return this.maintenanceRecordService.findAll(
      equipmentId ? Number(equipmentId) : undefined,
      status,
      maintenanceType,
    );
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<MaintenanceRecord> {
    return this.maintenanceRecordService.findOne(Number(id));
  }

  @Post()
  async create(@Body() dto: CreateMaintenanceRecordDto): Promise<MaintenanceRecord> {
    return this.maintenanceRecordService.create(dto);
  }

  @Put(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateMaintenanceRecordDto,
  ): Promise<MaintenanceRecord> {
    return this.maintenanceRecordService.update(Number(id), dto);
  }

  @Put(":id/complete")
  async complete(
    @Param("id") id: string,
    @Body() dto: CompleteMaintenanceRecordDto,
  ): Promise<MaintenanceRecord> {
    return this.maintenanceRecordService.complete(Number(id), dto);
  }

  @Put(":id/cancel")
  async cancel(
    @Param("id") id: string,
    @Body("remark") remark?: string,
  ): Promise<MaintenanceRecord> {
    return this.maintenanceRecordService.cancel(Number(id), remark);
  }

  @Delete(":id")
  async remove(@Param("id") id: string): Promise<void> {
    return this.maintenanceRecordService.remove(Number(id));
  }
}
