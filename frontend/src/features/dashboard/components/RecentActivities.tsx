import { motion } from "framer-motion";
import {
  Package,
  UserRound,
  Bed,
  TrendingUp,
  BrainCircuit,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

const activities = [
  {
    time: "09:42",
    title: "Medicine Redistribution",
    description: "Insulin transferred from PHC-08 to PHC-14",
    icon: Package,
    color: "bg-orange-500",
  },
  {
    time: "09:35",
    title: "Doctor Allocation",
    description: "2 physicians assigned to CHC North",
    icon: UserRound,
    color: "bg-cyan-500",
  },
  {
    time: "09:22",
    title: "Bed Occupancy Alert",
    description: "District Hospital reached 91% occupancy",
    icon: Bed,
    color: "bg-red-500",
  },
  {
    time: "09:08",
    title: "Patient Forecast",
    description: "Evening patient volume expected to increase 18%",
    icon: TrendingUp,
    color: "bg-emerald-500",
  },
  {
    time: "08:57",
    title: "AI Decision",
    description: "Demand forecasting completed successfully",
    icon: BrainCircuit,
    color: "bg-violet-500",
  },
];

export default function RecentActivities() {
  return (
    <DashboardCard
      title="Recent Activities"
      subtitle="Live AI operational timeline"
    >
      <div className="space-y-5">
        {activities.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                delay: index * 0.08,
              }}
              className="
                flex
                items-start
                gap-4
                rounded-xl
                border
                border-slate-800
                bg-slate-900
                p-4
                hover:border-cyan-500
                transition-all
              "
            >
              <div
                className={`
                  h-11
                  w-11
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  ${item.color}
                `}
              >
                <Icon size={20} className="text-white" />
              </div>

              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-semibold text-white">
                    {item.title}
                  </h3>

                  <span className="text-xs text-slate-400">
                    {item.time}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-400 leading-6">
                  {item.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </DashboardCard>
  );
}
