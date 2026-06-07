import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { Equipment } from "../equipment/equipment.entity";
import { MaintenanceRecord } from "../maintenance-record/maintenance-record.entity";

export type CycleType = "weekly" | "monthly" | "quarterly" | "yearly";

@Entity("maintenance_plans")
export class MaintenancePlan {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  equipmentId!: number;

  @ManyToOne(() => Equipment, (equipment) => equipment.maintenancePlans, { onDelete: "CASCADE" })
  equipment!: Equipment;

  @Column({
    type: "enum",
    enum: ["weekly", "monthly", "quarterly", "yearly"],
  })
  cycleType!: CycleType;

  @Column({ type: "int", nullable: true })
  cycleDay!: number | null;

  @Column({ type: "date" })
  startDate!: Date;

  @Column({ type: "int", default: 4 })
  durationHours!: number;

  @Column({ type: "tinyint", default: 1 })
  isEnabled!: boolean;

  @Column({ type: "date", nullable: true })
  lastMaintenanceDate!: Date | null;

  @Column({ type: "date", nullable: true })
  nextMaintenanceDate!: Date | null;

  @Column({ type: "varchar", length: 80 })
  createdBy!: string;

  @OneToMany(() => MaintenanceRecord, (record) => record.plan)
  maintenanceRecords!: MaintenanceRecord[];

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
