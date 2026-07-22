import KPIGrid from "@/features/dashboard/components/KPIGrid";
import HealthScoreCard from "@/features/dashboard/components/HealthScoreCard";
import AIAlertPanel from "@/features/dashboard/components/AIAlertPanel";

import PatientFlowChart from "@/features/dashboard/components/PatientFlowChart";
import BedOccupancyChart from "@/features/dashboard/components/BedOccupancyChart";
import NotificationsPanel from "@/features/dashboard/components/NotificationsPanel";

import DistrictMap from "@/features/dashboard/components/DistrictMap";
import FacilityTable from "@/features/dashboard/components/FacilityTable";
import AIDecisionCenter from "@/features/dashboard/components/AIDecisionCenter";
import LiveOperationsFeed from "@/features/dashboard/components/LiveOperationsFeed";
import AICopilot from "@/features/ai/components/AICopilot";

export default function Dashboard() {
  return (
    <div className="space-y-8">

      <KPIGrid />

      {/* Health Score + AI Alert */}
      <div className="grid grid-cols-12 gap-8">

        <div className="col-span-4">
          <HealthScoreCard />
        </div>

        <div className="col-span-8">
          <AIAlertPanel />
        </div>

      </div>

      {/* Charts */}
      <div className="grid grid-cols-12 gap-8">

        <div className="col-span-7">
          <PatientFlowChart />
        </div>

        <div className="col-span-5">
          <BedOccupancyChart />
        </div>

      </div>

      {/* Notifications */}
      <NotificationsPanel />

      {/* Live District Map */}
      <DistrictMap />

      {/* Facility Operations Table */}
      <FacilityTable />
      <div className="col-span-4">
        <AIDecisionCenter />
      </div>
      <div className="grid grid-cols-12 gap-8">

  <div className="col-span-12">
    <LiveOperationsFeed />
  </div>

</div>
<div className="grid grid-cols-12 gap-8">

  <div className="col-span-12">
    <AICopilot />
  </div>

</div>
    </div>

  );
}