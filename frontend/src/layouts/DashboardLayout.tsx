import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="p-10">
        <Outlet />
      </div>
    </div>
  );
}