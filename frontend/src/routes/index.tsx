import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import DashboardLayout from "@/layouts/DashboardLayout";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const AIInsights = lazy(() => import("@/pages/AIInsights"));
const Doctors = lazy(() => import("@/pages/Doctors"));
const Facilities = lazy(() => import("@/pages/Facilities"));
const Inventory = lazy(() => import("@/pages/Inventory"));
const Patients = lazy(() => import("@/pages/Patients"));
const SupplyChain = lazy(() => import("@/pages/SupplyChain"));

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <main role="status" className="p-8 text-slate-300">
          Loading operations page…
        </main>
      }
    >
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ai-insights" element={<AIInsights />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/facilities" element={<Facilities />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/patients" element={<Patients />} />
          <Route path="/supply-chain" element={<SupplyChain />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
