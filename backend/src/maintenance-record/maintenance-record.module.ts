import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MaintenanceRecord } from "./maintenance-record.entity";
import { MaintenanceRecordService } from "./maintenance-record.service";
import { MaintenanceRecordController } from "./maintenance-record.controller";
import { EquipmentModule } from "../equipment/equipment.module";
import { MaintenancePlanModule } from "../maintenance-plan/maintenance-plan.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([MaintenanceRecord]),
    EquipmentModule,
    MaintenancePlanModule,
  ],
  providers: [MaintenanceRecordService],
  controllers: [MaintenanceRecordController],
  exports: [MaintenanceRecordService],
})
export class MaintenanceRecordModule {}
