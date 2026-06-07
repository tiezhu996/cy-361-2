import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { MaintenanceSchedulerService } from "./maintenance-scheduler.service";
import { MaintenancePlanModule } from "../maintenance-plan/maintenance-plan.module";
import { MaintenanceRecordModule } from "../maintenance-record/maintenance-record.module";
import { AppLogger } from "../common/app.logger";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    MaintenancePlanModule,
    MaintenanceRecordModule,
  ],
  providers: [MaintenanceSchedulerService, AppLogger],
  exports: [MaintenanceSchedulerService],
})
export class MaintenanceSchedulerModule {}
