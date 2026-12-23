import { apiRequest, responseError } from "@/services/api";

export type InventoryAlert = {
  health_center: string;
  medicine: string;
  status: "LOW" | "OUT_OF_STOCK" | "EXPIRED" | "NORMAL";
  current_stock: number;
  message: string;
};

export type DashboardSummary = {
  health_centers: number;
  active_health_centers: number;
  total_medicines: number;
  inventory_items: number;
  low_stock_items: number;
  out_of_stock_items: number;
  expired_items: number;
  today_visits: number;
  emergency_visits: number;
  total_health_centers: number;
  total_patient_visits: number;
  total_inventory_items: number;
  occupied_beds: number;
  available_beds: number;
  total_beds: number;
  active_doctors: number;
  weekly_visits: { day: string; visits: number }[];
  facilities: {
    id: string;
    name: string;
    type: string;
    district: string;
    total_beds: number;
    occupied_beds: number;
    total_visits: number;
    low_stock_items: number;
  }[];
  inventory_alerts: InventoryAlert[];
};

export async function getDashboardSummary(
  signal?: AbortSignal,
): Promise<DashboardSummary> {
  const response = await apiRequest("/dashboard/summary", { signal });
  if (!response.ok) throw await responseError(response);
  return response.json() as Promise<DashboardSummary>;
}
