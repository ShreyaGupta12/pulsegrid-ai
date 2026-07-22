import {
  Users,
  Bed,
  Stethoscope,
  PackageCheck,
} from "lucide-react";

import KPICard from "./KPICard";

const metrics = [
  {
    title: "Patients Today",
    value: 12430,
    icon: Users,
  },
  {
    title: "Available Beds",
    value: 842,
    icon: Bed,
  },
  {
    title: "Doctors Active",
    value: 126,
    icon: Stethoscope,
  },
  {
    title: "Medicine Stock %",
    value: 94,
    icon: PackageCheck,
  },
];

export default function KPIGrid() {
  return (
    <section className="space-y-6">

      <div>

        <h1 className="text-4xl font-black">
          Executive Dashboard
        </h1>

        <p className="mt-2 text-slate-400">
          District Healthcare Overview
        </p>

      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        {metrics.map((metric) => (
          <KPICard
            key={metric.title}
            title={metric.title}
            value={metric.value}
            icon={metric.icon}
          />
        ))}

      </div>

    </section>
  );
}