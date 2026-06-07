import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { envConfig } from "./config/env.config";
import { OverviewController } from "./overview/overview.controller";
import { OverviewService } from "./overview/overview.service";
import { AppLogger } from "./common/app.logger";
import { EquipmentModule } from "./equipment/equipment.module";
import { MaintenancePlanModule } from "./maintenance-plan/maintenance-plan.module";
import { MaintenanceRecordModule } from "./maintenance-record/maintenance-record.module";
import { MaintenanceSchedulerModule } from "./maintenance-scheduler/maintenance-scheduler.module";
import { Equipment } from "./equipment/equipment.entity";
import { MaintenancePlan } from "./maintenance-plan/maintenance-plan.entity";
import { MaintenanceRecord } from "./maintenance-record/maintenance-record.entity";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: envConfig.db.host,
      port: envConfig.db.port,
      username: envConfig.db.username,
      password: envConfig.db.password,
      database: envConfig.db.database,
      entities: [Equipment, MaintenancePlan, MaintenanceRecord],
      synchronize: false,
      logging: false,
      timezone: "+08:00",
    }),
    EquipmentModule,
    MaintenancePlanModule,
    MaintenanceRecordModule,
    MaintenanceSchedulerModule,
  ],
  controllers: [OverviewController],
  providers: [OverviewService, AppLogger],
})
export class AppModule {}
