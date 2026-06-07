import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { MaintenancePlan } from "../maintenance-plan/maintenance-plan.entity";
import { MaintenanceRecord } from "../maintenance-record/maintenance-record.entity";

export type EquipmentStatus = "available" | "maintenance" | "disabled";
export type EquipmentCategory = "光学仪器" | "电子仪器" | "生化设备";

@Entity("equipments")
export class Equipment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 120 })
  name!: string;

  @Column({ type: "varchar", length: 80 })
  model!: string;

  @Column({ type: "varchar", length: 40, unique: true })
  equipmentNo!: string;

  @Column({ type: "varchar", length: 40 })
  category!: string;

  @Column({ type: "varchar", length: 120 })
  location!: string;

  @Column({ type: "date", nullable: true })
  purchaseDate!: Date | null;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  imageUrl!: string | null;

  @Column({
    type: "enum",
    enum: ["available", "maintenance", "disabled"],
    default: "available",
  })
  status!: EquipmentStatus;

  @OneToMany(() => MaintenancePlan, (plan) => plan.equipment)
  maintenancePlans!: MaintenancePlan[];

  @OneToMany(() => MaintenanceRecord, (record) => record.equipment)
  maintenanceRecords!: MaintenanceRecord[];

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
