import { IsNumber, IsNotEmpty, IsOptional, IsEnum, IsDateString, IsString } from "class-validator";
import type { MaintenanceType, MaintenanceRecordStatus } from "../maintenance-record.entity";

export class CreateMaintenanceRecordDto {
  @IsNumber()
  @IsNotEmpty()
  equipmentId!: number;

  @IsOptional()
  @IsNumber()
  planId?: number;

  @IsEnum(["scheduled", "unscheduled"])
  @IsNotEmpty()
  maintenanceType!: MaintenanceType;

  @IsDateString()
  @IsNotEmpty()
  startTime!: string;

  @IsOptional()
  @IsDateString()
  endTime?: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsOptional()
  @IsString()
  replacedParts?: string;

  @IsString()
  @IsNotEmpty()
  maintainer!: string;

  @IsOptional()
  @IsEnum(["in_progress", "completed", "cancelled"])
  status?: MaintenanceRecordStatus;

  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateMaintenanceRecordDto {
  @IsOptional()
  @IsDateString()
  startTime?: string;

  @IsOptional()
  @IsDateString()
  endTime?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  replacedParts?: string;

  @IsOptional()
  @IsString()
  maintainer?: string;

  @IsOptional()
  @IsEnum(["in_progress", "completed", "cancelled"])
  status?: MaintenanceRecordStatus;

  @IsOptional()
  @IsString()
  remark?: string;
}

export class CompleteMaintenanceRecordDto {
  @IsDateString()
  @IsNotEmpty()
  endTime!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsOptional()
  @IsString()
  replacedParts?: string;

  @IsOptional()
  @IsString()
  remark?: string;
}
