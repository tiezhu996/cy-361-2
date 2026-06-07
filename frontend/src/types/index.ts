export interface FeatureItem {
  id: number;
  title: string;
  description: string;
  status: string;
  metric: string;
}

export interface KpiItem {
  label: string;
  value: string;
  trend: string;
  tone: string;
}

export interface OperationRecord {
  key: string;
  name: string;
  owner: string;
  status: string;
  metric: string;
  priority: string;
}

export interface OverviewResponse {
  appName: string;
  appCode: string;
  description: string;
  features: FeatureItem[];
  kpis: KpiItem[];
  records: OperationRecord[];
}

export type EquipmentStatus = "available" | "maintenance" | "disabled";
export type CycleType = "weekly" | "monthly" | "quarterly" | "yearly";
export type MaintenanceType = "scheduled" | "unscheduled";
export type MaintenanceRecordStatus = "in_progress" | "completed" | "cancelled";

export interface Equipment {
  id: number;
  name: string;
  model: string;
  equipmentNo: string;
  category: string;
  location: string;
  purchaseDate: string | null;
  description: string | null;
  imageUrl: string | null;
  status: EquipmentStatus;
  maintenancePlans?: MaintenancePlan[];
  maintenanceRecords?: MaintenanceRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface MaintenancePlan {
  id: number;
  equipmentId: number;
  equipment?: Equipment;
  cycleType: CycleType;
  cycleDay: number | null;
  startDate: string;
  durationHours: number;
  isEnabled: boolean;
  lastMaintenanceDate: string | null;
  nextMaintenanceDate: string | null;
  createdBy: string;
  maintenanceRecords?: MaintenanceRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceRecord {
  id: number;
  equipmentId: number;
  equipment?: Equipment;
  planId: number | null;
  plan?: MaintenancePlan | null;
  maintenanceType: MaintenanceType;
  startTime: string;
  endTime: string | null;
  content: string;
  replacedParts: string | null;
  maintainer: string;
  status: MaintenanceRecordStatus;
  remark: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEquipmentDto {
  name: string;
  model: string;
  equipmentNo: string;
  category: string;
  location: string;
  purchaseDate?: string;
  description?: string;
  imageUrl?: string;
  status?: EquipmentStatus;
}

export interface UpdateEquipmentDto {
  name?: string;
  model?: string;
  equipmentNo?: string;
  category?: string;
  location?: string;
  purchaseDate?: string;
  description?: string;
  imageUrl?: string;
  status?: EquipmentStatus;
}

export interface CreateMaintenancePlanDto {
  equipmentId: number;
  cycleType: CycleType;
  cycleDay?: number;
  startDate: string;
  durationHours?: number;
  isEnabled?: boolean;
  nextMaintenanceDate?: string;
  createdBy: string;
}

export interface UpdateMaintenancePlanDto {
  cycleType?: CycleType;
  cycleDay?: number;
  startDate?: string;
  durationHours?: number;
  isEnabled?: boolean;
  nextMaintenanceDate?: string;
}

export interface CreateMaintenanceRecordDto {
  equipmentId: number;
  planId?: number;
  maintenanceType: MaintenanceType;
  startTime: string;
  endTime?: string;
  content: string;
  replacedParts?: string;
  maintainer: string;
  status?: MaintenanceRecordStatus;
  remark?: string;
}

export interface CompleteMaintenanceRecordDto {
  endTime: string;
  content: string;
  replacedParts?: string;
  remark?: string;
}

export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, string> = {
  available: "可用",
  maintenance: "维护中",
  disabled: "停用",
};

export const EQUIPMENT_STATUS_COLORS: Record<EquipmentStatus, string> = {
  available: "success",
  maintenance: "warning",
  disabled: "default",
};

export const CYCLE_TYPE_LABELS: Record<CycleType, string> = {
  weekly: "每周",
  monthly: "每月",
  quarterly: "每季度",
  yearly: "每年",
};

export const MAINTENANCE_TYPE_LABELS: Record<MaintenanceType, string> = {
  scheduled: "计划内",
  unscheduled: "计划外",
};

export const MAINTENANCE_RECORD_STATUS_LABELS: Record<MaintenanceRecordStatus, string> = {
  in_progress: "进行中",
  completed: "已完成",
  cancelled: "已取消",
};

export const MAINTENANCE_RECORD_STATUS_COLORS: Record<MaintenanceRecordStatus, string> = {
  in_progress: "processing",
  completed: "success",
  cancelled: "default",
};
