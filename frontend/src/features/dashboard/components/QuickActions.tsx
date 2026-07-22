import { motion } from "framer-motion";
import {
  Ambulance,
  Package,
  UserRound,
  Bed,
  ArrowRight,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

const actions = [
  {
    title: "Redistribute Medicine",
    description: "Move stock between PHCs",
    icon: Package,
    color: "text-orange-400",
  },
  {
    title: "Allocate Doctors",
    description: "Balance workforce",
    icon: UserRound,
    color: "text-cyan-400",
  },
  {
    title: "Manage Beds",
    description: "Optimize occupancy",
    icon: Bed,
    color: "text-emerald-400",
  },
  {
    title: "Emergency Dispatch",
    description: "Coordinate ambulances",
    icon: Ambulance,
    color: "text-red-400",
  },
];

export default function QuickActions() {
  return (
    <DashboardCard
      title="Quick Actions"
      subtitle="AI assisted operations"
    >
      <div className="grid grid-cols-2 gap-4">

        {actions.map((action, index) => {
          const Icon = action.icon;

          return (
            <motion.button
              key={action.title}
              whileHover={{
                scale: 1.03,
              }}
              whileTap={{
                scale: 0.98,
              }}
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: index * 0.08,
              }}
              className="
                rounded-2xl
                border
                border-slate-800
                bg-slate-900
                p-5
                text-left
                transition-all
                hover:border-cyan-500
                hover:bg-slate-800
              "
            >
              <Icon
                className={action.color}
                size={28}
              />

              <h3 className="mt-4 font-semibold text-white">
                {action.title}
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                {action.description}
              </p>

              <ArrowRight
                className="mt-5 text-cyan-400"
                size={18}
              />
            </motion.button>
          );
        })}

      </div>
    </DashboardCard>
  );
}
