import {
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

import { Card, CardContent } from "@/components/ui/card";

const medicine = [
  { day: "Mon", stock: 96 },
  { day: "Tue", stock: 94 },
  { day: "Wed", stock: 91 },
  { day: "Thu", stock: 88 },
  { day: "Fri", stock: 82 },
  { day: "Sat", stock: 76 },
  { day: "Sun", stock: 71 },
];

const beds = [
  { day: "Mon", occupancy: 71 },
  { day: "Tue", occupancy: 74 },
  { day: "Wed", occupancy: 79 },
  { day: "Thu", occupancy: 84 },
  { day: "Fri", occupancy: 89 },
  { day: "Sat", occupancy: 93 },
  { day: "Sun", occupancy: 97 },
];

const doctors = [
  { zone: "North", doctors: 28 },
  { zone: "South", doctors: 21 },
  { zone: "East", doctors: 18 },
  { zone: "West", doctors: 24 },
];

const patients = [
  { hour: "8", patients: 40 },
  { hour: "10", patients: 110 },
  { hour: "12", patients: 180 },
  { hour: "2", patients: 220 },
  { hour: "4", patients: 170 },
  { hour: "6", patients: 90 },
];

export default function AnalyticsPanel() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

      <Card className="bg-slate-950 border-slate-800">
        <CardContent className="p-5">

          <h3 className="mb-4 font-semibold">
            Medicine Stock Trend
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={medicine}>
              <XAxis dataKey="day" />
              <Tooltip />
              <Line dataKey="stock" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>

        </CardContent>
      </Card>

      <Card className="bg-slate-950 border-slate-800">
        <CardContent className="p-5">

          <h3 className="mb-4 font-semibold">
            Bed Occupancy
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={beds}>
              <XAxis dataKey="day" />
              <Tooltip />
              <Area dataKey="occupancy" />
            </AreaChart>
          </ResponsiveContainer>

        </CardContent>
      </Card>

      <Card className="bg-slate-950 border-slate-800">
        <CardContent className="p-5">

          <h3 className="mb-4 font-semibold">
            Doctor Availability
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={doctors}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="zone" />
              <Tooltip />
              <Bar dataKey="doctors" />
            </BarChart>
          </ResponsiveContainer>

        </CardContent>
      </Card>

      <Card className="bg-slate-950 border-slate-800">
        <CardContent className="p-5">

          <h3 className="mb-4 font-semibold">
            Patient Footfall
          </h3>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={patients}>
              <XAxis dataKey="hour" />
              <Tooltip />
              <Line dataKey="patients" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>

        </CardContent>
      </Card>

    </div>
  );
}
