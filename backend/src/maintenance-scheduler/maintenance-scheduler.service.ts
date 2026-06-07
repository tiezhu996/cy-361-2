import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { MaintenancePlanService } from "../maintenance-plan/maintenance-plan.service";
import { MaintenanceRecordService } from "../maintenance-record/maintenance-record.service";
import { AppLogger } from "../common/app.logger";

@Injectable()
export class MaintenanceSchedulerService {
  private readonly logger = new Logger(MaintenanceSchedulerService.name);

  constructor(
    private maintenancePlanService: MaintenancePlanService,
    private maintenanceRecordService: MaintenanceRecordService,
    private appLogger: AppLogger,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, {
    name: "check_due_maintenance",
    timeZone: "Asia/Shanghai",
  })
  async checkDueMaintenance() {
    this.logger.log("开始检查到期维护计划...");
    this.appLogger.log("scheduler", "开始执行每日维护计划检查");

    try {
      const today = new Date();
      const duePlans = await this.maintenancePlanService.findDueMaintenancePlans(today);

      this.logger.log(`发现 ${duePlans.length} 个到期维护计划`);

      for (const plan of duePlans) {
        try {
          const existingRecord = await this.maintenanceRecordService.findAll(
            plan.equipmentId,
            "in_progress",
            "scheduled",
          );

          if (existingRecord.length > 0) {
            this.logger.log(`设备 ${plan.equipment.name} 已有进行中的维护记录，跳过`);
            continue;
          }

          const startTime = new Date();
          startTime.setHours(9, 0, 0, 0);

          await this.maintenanceRecordService.create({
            equipmentId: plan.equipmentId,
            planId: plan.id,
            maintenanceType: "scheduled",
            startTime: startTime.toISOString(),
            content: `定期维护 - ${this.getCycleTypeLabel(plan.cycleType)}`,
            maintainer: plan.createdBy,
            status: "in_progress",
          });

          this.logger.log(
            `已为设备 ${plan.equipment.name} 创建维护记录，状态已自动变更为维护中`,
          );

          this.appLogger.log(
            "maintenance",
            `设备[${plan.equipmentId}]${plan.equipment.name} 维护计划到期，自动开始维护`,
          );
        } catch (error) {
          this.logger.error(
            `创建设备 ${plan.equipmentId} 维护记录失败: ${(error as Error).message}`,
          );
        }
      }

      this.logger.log("维护计划检查完成");
    } catch (error) {
      this.logger.error(`维护计划检查失败: ${(error as Error).message}`);
      this.appLogger.error("scheduler", `维护计划检查失败: ${(error as Error).message}`);
    }
  }

  @Cron(CronExpression.EVERY_HOUR, {
    name: "check_maintenance_status",
    timeZone: "Asia/Shanghai",
  })
  async checkMaintenanceStatus() {
    this.logger.verbose("定时检查维护状态...");

    try {
      const inProgressRecords = await this.maintenanceRecordService.findAll(
        undefined,
        "in_progress",
      );

      const now = new Date();
      for (const record of inProgressRecords) {
        if (!record.startTime) continue;

        const duration = now.getTime() - new Date(record.startTime).getTime();
        const hours = duration / (1000 * 60 * 60);

        if (hours > 72) {
          this.logger.warn(
            `设备 ${record.equipmentId} 维护已超过72小时未完成，请及时处理`,
          );
          this.appLogger.warn(
            "maintenance",
            `设备[${record.equipmentId}]维护超时(${Math.round(hours)}小时)`,
          );
        }
      }
    } catch (error) {
      this.logger.error(`维护状态检查失败: ${(error as Error).message}`);
    }
  }

  private getCycleTypeLabel(cycleType: string): string {
    const labels: Record<string, string> = {
      weekly: "周检",
      monthly: "月检",
      quarterly: "季检",
      yearly: "年检",
    };
    return labels[cycleType] || cycleType;
  }
}
