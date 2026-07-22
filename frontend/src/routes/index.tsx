import { Routes, Route } from "react-router-dom"

import DashboardLayout from "@/layouts/DashboardLayout"

import Dashboard from "@/pages/Dashboard"
import AIInsights from "@/pages/AIInsights"
import Doctors from "@/pages/Doctors"
import Inventory from "@/pages/Inventory"
import Patients from "@/pages/Patients"
import SupplyChain from "@/pages/SupplyChain"


export default function AppRoutes() {
  return (
    <Routes>

      <Route element={<DashboardLayout />}>

        <Route
          path="/"
          element={<Dashboard />}
        />

        <Route
          path="/ai-insights"
          element={<AIInsights />}
        />

        <Route
          path="/doctors"
          element={<Doctors />}
        />

        <Route
          path="/inventory"
          element={<Inventory />}
        />

        <Route
          path="/patients"
          element={<Patients />}
        />

        <Route
          path="/supply-chain"
          element={<SupplyChain />}
        />

      </Route>

    </Routes>
  )
}