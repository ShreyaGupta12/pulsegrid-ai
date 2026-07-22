import { create } from "zustand";

interface DashboardState {
  patientsToday: number;
  availableBeds: number;
  activeDoctors: number;
  medicineStock: number;

  updateMetrics: (
    data: Partial<DashboardState>
  ) => void;
}

export const useDashboardStore =
create<DashboardState>((set)=>({

    patientsToday:12430,
    availableBeds:842,
    activeDoctors:126,
    medicineStock:94,

    updateMetrics:(data)=>
        set(data),

}));
