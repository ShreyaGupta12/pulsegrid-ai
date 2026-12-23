import { apiRequest, responseError } from "@/services/api";

export type HealthCenter = {
  id: string;
  center_code: string;
  name: string;
  type: string;
  district: string;
  total_beds: number;
  occupied_beds: number;
  doctor_capacity: number;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
};

export type Medicine = {
  id: string;
  medicine_code: string;
  name: string;
  unit: string;
  is_active: boolean;
};

export type InventoryRecord = {
  id: string;
  health_center_id: string;
  medicine_id: string;
  current_stock: number;
  minimum_stock: number;
  maximum_stock: number;
  reorder_level: number;
  expiry_date: string | null;
  status: string;
  is_active: boolean;
};

export type StockMovement = {
  id: string;
  inventory_id: string;
  movement_type: string;
  quantity: number;
  actor: string;
  notes: string | null;
  created_at: string;
};

export type RedistributionRequest = {
  id: string;
  donor_inventory_id: string;
  recipient_inventory_id: string;
  quantity: number;
  status: string;
  requested_by: string;
  decided_by: string | null;
  decision_note: string | null;
  created_at: string;
};

export type DoctorAttendance = {
  id: string;
  health_center_id: string;
  doctor_name: string;
  specialization: string;
  attendance_date: string;
  status: string;
  check_in_time: string | null;
  check_out_time: string | null;
  patients_seen: number;
  remarks: string | null;
};

export type DashboardSummary = {
  health_centers: number;
  active_health_centers: number;
  today_visits: number;
  emergency_visits: number;
  total_patient_visits: number;
  occupied_beds: number;
  available_beds: number;
  total_beds: number;
  active_doctors: number;
  weekly_visits: { day: string; visits: number }[];
  inventory_alerts: {
    health_center: string;
    medicine: string;
    status: string;
    current_stock: number;
    message: string;
  }[];
};

export type DepartmentVisitCount = {
  department: string;
  count: number;
};

export type PatientVisitCreate = {
  health_center_id: string;
  patient_age: number;
  patient_gender: "MALE" | "FEMALE" | "OTHER";
  visit_date: string;
  department: string;
  diagnosis: string;
  doctor_name: string;
  consultation_time_minutes: number;
  follow_up_required: boolean;
  is_emergency: boolean;
};

export type InventoryCreate = {
  health_center_id: string;
  medicine_id: string;
  current_stock: number;
  minimum_stock: number;
  maximum_stock: number;
  reorder_level: number;
  expiry_date: string | null;
  is_active: boolean;
};

export async function requestJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await apiRequest(path, init);
  if (!response.ok) throw await responseError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function getHealthCenters() {
  return requestJson<HealthCenter[]>("/health-centers");
}

export function getMedicines() {
  return requestJson<Medicine[]>("/medicines");
}

export function getInventory() {
  return requestJson<InventoryRecord[]>("/medicine-inventory");
}

export function getStockMovements(inventoryId: string) {
  return requestJson<StockMovement[]>(`/medicine-inventory/${inventoryId}/movements`);
}

export function getRedistributions() {
  return requestJson<RedistributionRequest[]>("/redistributions");
}

export function getAttendance() {
  return requestJson<DoctorAttendance[]>("/doctor-attendance");
}

export function getDashboardSummary() {
  return requestJson<DashboardSummary>("/dashboard/summary");
}

export function getDepartmentVisitCounts() {
  return requestJson<DepartmentVisitCount[]>("/dashboard/department-visits");
}

export function createPatientVisit(visit: PatientVisitCreate) {
  return requestJson<unknown>("/patient-visits", {
    method: "POST",
    body: JSON.stringify(visit),
  });
}

export function recordStockMovement(
  inventoryId: string,
  movementType: "RECEIPT" | "ISSUE",
  quantity: number,
  notes: string,
) {
  return requestJson<StockMovement>(
    `/medicine-inventory/${inventoryId}/movements`,
    {
      method: "POST",
      body: JSON.stringify({ movement_type: movementType, quantity, notes }),
    },
  );
}

export function createInventoryRecord(record: InventoryCreate) {
  return requestJson<InventoryRecord>("/medicine-inventory", {
    method: "POST",
    body: JSON.stringify(record),
  });
}

export function createRedistribution(
  donorInventoryId: string,
  recipientInventoryId: string,
  quantity: number,
) {
  return requestJson<RedistributionRequest>("/redistributions", {
    method: "POST",
    body: JSON.stringify({
      donor_inventory_id: donorInventoryId,
      recipient_inventory_id: recipientInventoryId,
      quantity,
    }),
  });
}

export function decideRedistribution(
  requestId: string,
  decision: "approve" | "reject",
  decisionNote: string,
) {
  return requestJson<RedistributionRequest>(
    `/redistributions/${requestId}/${decision}`,
    {
      method: "POST",
      body: JSON.stringify({ decision_note: decisionNote || null }),
    },
  );
}

export function createAttendance(
  attendance: Omit<DoctorAttendance, "id">,
) {
  return requestJson<DoctorAttendance>("/doctor-attendance", {
    method: "POST",
    body: JSON.stringify(attendance),
  });
}

export function updateOccupiedBeds(centerId: string, occupiedBeds: number) {
  return requestJson<HealthCenter>(
    `/health-centers/${centerId}/beds?occupied_beds=${occupiedBeds}`,
    { method: "PATCH" },
  );
}
