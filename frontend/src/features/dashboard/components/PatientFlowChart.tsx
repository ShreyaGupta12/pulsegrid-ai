import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import ChartCard from "@/components/common/ChartCard";

const data = [
  { day: "Mon", patients: 220 },
  { day: "Tue", patients: 280 },
  { day: "Wed", patients: 260 },
  { day: "Thu", patients: 340 },
  { day: "Fri", patients: 390 },
  { day: "Sat", patients: 310 },
  { day: "Sun", patients: 270 },
];

export default function PatientFlowChart() {
  return (
    <ChartCard title="Weekly Patient Flow">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="#334155" />

            <XAxis dataKey="day" />

            <YAxis />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="patients"
              stroke="#22d3ee"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}