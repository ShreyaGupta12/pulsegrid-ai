import { Outlet } from "react-router-dom";

import ApiAccessControl from "@/components/layout/ApiAccessControl";
import Sidebar from "@/components/layout/Sidebar";

export default function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <a className="sr-only focus:not-sr-only" href="#main-content">
        Skip to main content
      </a>
      <div className="dashboard-sidebar-container">
        <Sidebar />
      </div>
      <div className="dashboard-main">
        <ApiAccessControl />
        <div id="main-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
