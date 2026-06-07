import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { Equipment } from "../equipment/equipment.entity";
import { MaintenancePlan } from "../maintenance-plan/maintenance-plan.entity";

export type MaintenanceType = "scheduled" | "unscheduled";
export type MaintenanceRecordStatus = "in_progress" | "completed" | "cancelled";

@Entity("maintenance_records")
export class MaintenanceRecord {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  equipmentId!: number;

  @ManyToOne(() => Equipment, (equipment) => equipment.maintenanceRecords, { onDelete: "CASCADE" })
  equipment!: Equipment;

  @Column({ type: "int", nullable: true })
  planId!: number | null;

  @ManyToOne(() => MaintenancePlan, (plan) => plan.maintenanceRecords, { onDelete: "SET NULL", nullable: true })
  plan!: MaintenancePlan | null;

  @Column({
    type: "enum",
    enum: ["scheduled", "unscheduled"],
  })
  maintenanceType!: MaintenanceType;

  @Column({ type: "datetime" })
  startTime!: Date;

  @Column({ type: "datetime", nullable: true })
  endTime!: Date | null;

  @Column({ type: "text" })
  content!: string;

  @Column({ type: "text", nullable: true })
  replacedParts!: string | null;

  @Column({ type: "varchar", length: 80 })
  maintainer!: string;

  @Column({
    type: "enum",
    enum: ["in_progress", "completed", "cancelled"],
    default: "in_progress",
  })
  status!: MaintenanceRecordStatus;

  @Column({ type: "text", nullable: true })
  remark!: string | null;

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
