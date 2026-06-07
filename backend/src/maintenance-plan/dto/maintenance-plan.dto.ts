import { IsNumber, IsNotEmpty, IsOptional, IsEnum, IsDateString, IsBoolean, IsString } from "class-validator";
import type { CycleType } from "../maintenance-plan.entity";

export class CreateMaintenancePlanDto {
  @IsNumber()
  @IsNotEmpty()
  equipmentId!: number;

  @IsEnum(["weekly", "monthly", "quarterly", "yearly"])
  @IsNotEmpty()
  cycleType!: CycleType;

  @IsOptional()
  @IsNumber()
  cycleDay?: number;

  @IsDateString()
  @IsNotEmpty()
  startDate!: string;

  @IsOptional()
  @IsNumber()
  durationHours?: number;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsDateString()
  nextMaintenanceDate?: string;

  @IsString()
  @IsNotEmpty()
  createdBy!: string;
}

export class UpdateMaintenancePlanDto {
  @IsOptional()
  @IsEnum(["weekly", "monthly", "quarterly", "yearly"])
  cycleType?: CycleType;

  @IsOptional()
  @IsNumber()
  cycleDay?: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsNumber()
  durationHours?: number;

  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @IsOptional()
  @IsDateString()
  nextMaintenanceDate?: string;
}
