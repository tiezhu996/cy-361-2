import { API_BASE_URL } from "../constants/app";
import type {
  OverviewResponse,
  Equipment,
  EquipmentStatus,
  MaintenancePlan,
  MaintenanceRecord,
  MaintenanceRecordStatus,
  CreateEquipmentDto,
  UpdateEquipmentDto,
  CreateMaintenancePlanDto,
  UpdateMaintenancePlanDto,
  CreateMaintenanceRecordDto,
  CompleteMaintenanceRecordDto,
} from "../types";

export async function fetchOverview(): Promise<OverviewResponse> {
  const response = await fetch(`${API_BASE_URL}/overview`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Overview request failed: ${response.status}`);
  }

  return response.json() as Promise<OverviewResponse>;
}

export async function fetchEquipments(
  category?: string,
  status?: EquipmentStatus,
  keyword?: string,
): Promise<Equipment[]> {
  const params = new URLSearchParams();
  if (category) params.append("category", category);
  if (status) params.append("status", status);
  if (keyword) params.append("keyword", keyword);

  const url = `${API_BASE_URL}/equipments${params.toString() ? `?${params.toString()}` : ""}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Equipments request failed: ${response.status}`);
  }

  return response.json() as Promise<Equipment[]>;
}

export async function fetchEquipment(id: number): Promise<Equipment> {
  const response = await fetch(`${API_BASE_URL}/equipments/${id}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Equipment request failed: ${response.status}`);
  }

  return response.json() as Promise<Equipment>;
}

export async function fetchEquipmentCategories(): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/equipments/categories`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Categories request failed: ${response.status}`);
  }

  return response.json() as Promise<string[]>;
}

export async function createEquipment(dto: CreateEquipmentDto): Promise<Equipment> {
  const response = await fetch(`${API_BASE_URL}/equipments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Create equipment failed: ${response.status}`);
  }

  return response.json() as Promise<Equipment>;
}

export async function updateEquipment(id: number, dto: UpdateEquipmentDto): Promise<Equipment> {
  const response = await fetch(`${API_BASE_URL}/equipments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Update equipment failed: ${response.status}`);
  }

  return response.json() as Promise<Equipment>;
}

export async function updateEquipmentStatus(id: number, status: EquipmentStatus): Promise<Equipment> {
  const response = await fetch(`${API_BASE_URL}/equipments/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw new Error(`Update equipment status failed: ${response.status}`);
  }

  return response.json() as Promise<Equipment>;
}

export async function deleteEquipment(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/equipments/${id}`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Delete equipment failed: ${response.status}`);
  }
}

export async function fetchMaintenancePlans(
  equipmentId?: number,
  isEnabled?: boolean,
): Promise<MaintenancePlan[]> {
  const params = new URLSearchParams();
  if (equipmentId !== undefined) params.append("equipmentId", String(equipmentId));
  if (isEnabled !== undefined) params.append("isEnabled", String(isEnabled));

  const url = `${API_BASE_URL}/maintenance-plans${params.toString() ? `?${params.toString()}` : ""}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Maintenance plans request failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenancePlan[]>;
}

export async function fetchMaintenancePlan(id: number): Promise<MaintenancePlan> {
  const response = await fetch(`${API_BASE_URL}/maintenance-plans/${id}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Maintenance plan request failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenancePlan>;
}

export async function createMaintenancePlan(dto: CreateMaintenancePlanDto): Promise<MaintenancePlan> {
  const response = await fetch(`${API_BASE_URL}/maintenance-plans`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Create maintenance plan failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenancePlan>;
}

export async function updateMaintenancePlan(
  id: number,
  dto: UpdateMaintenancePlanDto,
): Promise<MaintenancePlan> {
  const response = await fetch(`${API_BASE_URL}/maintenance-plans/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Update maintenance plan failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenancePlan>;
}

export async function deleteMaintenancePlan(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/maintenance-plans/${id}`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Delete maintenance plan failed: ${response.status}`);
  }
}

export async function fetchMaintenanceRecords(
  equipmentId?: number,
  status?: MaintenanceRecordStatus,
  maintenanceType?: "scheduled" | "unscheduled",
): Promise<MaintenanceRecord[]> {
  const params = new URLSearchParams();
  if (equipmentId !== undefined) params.append("equipmentId", String(equipmentId));
  if (status) params.append("status", status);
  if (maintenanceType) params.append("maintenanceType", maintenanceType);

  const url = `${API_BASE_URL}/maintenance-records${params.toString() ? `?${params.toString()}` : ""}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Maintenance records request failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenanceRecord[]>;
}

export async function fetchMaintenanceRecord(id: number): Promise<MaintenanceRecord> {
  const response = await fetch(`${API_BASE_URL}/maintenance-records/${id}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Maintenance record request failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenanceRecord>;
}

export async function createMaintenanceRecord(
  dto: CreateMaintenanceRecordDto,
): Promise<MaintenanceRecord> {
  const response = await fetch(`${API_BASE_URL}/maintenance-records`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Create maintenance record failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenanceRecord>;
}

export async function updateMaintenanceRecord(
  id: number,
  dto: Partial<CreateMaintenanceRecordDto>,
): Promise<MaintenanceRecord> {
  const response = await fetch(`${API_BASE_URL}/maintenance-records/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Update maintenance record failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenanceRecord>;
}

export async function completeMaintenanceRecord(
  id: number,
  dto: CompleteMaintenanceRecordDto,
): Promise<MaintenanceRecord> {
  const response = await fetch(`${API_BASE_URL}/maintenance-records/${id}/complete`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(dto),
  });

  if (!response.ok) {
    throw new Error(`Complete maintenance record failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenanceRecord>;
}

export async function cancelMaintenanceRecord(id: number, remark?: string): Promise<MaintenanceRecord> {
  const response = await fetch(`${API_BASE_URL}/maintenance-records/${id}/cancel`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ remark }),
  });

  if (!response.ok) {
    throw new Error(`Cancel maintenance record failed: ${response.status}`);
  }

  return response.json() as Promise<MaintenanceRecord>;
}

export async function deleteMaintenanceRecord(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/maintenance-records/${id}`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Delete maintenance record failed: ${response.status}`);
  }
}
