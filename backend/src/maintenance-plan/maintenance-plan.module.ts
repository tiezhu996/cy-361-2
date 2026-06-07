import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MaintenancePlan } from "./maintenance-plan.entity";
import { MaintenancePlanService } from "./maintenance-plan.service";
import { MaintenancePlanController } from "./maintenance-plan.controller";

@Module({
  imports: [TypeOrmModule.forFeature([MaintenancePlan])],
  providers: [MaintenancePlanService],
  controllers: [MaintenancePlanController],
  exports: [MaintenancePlanService],
})
export class MaintenancePlanModule {}
