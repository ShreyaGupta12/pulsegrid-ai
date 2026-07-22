import { motion } from "framer-motion";
import {
  BrainCircuit,
  Database,
  MapPinned,
  Activity,
  Wifi,
  Server,
  CheckCircle2,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

const systems = [
  {
    title: "AI Engine",
    subtitle: "Gemini 2.5",
    status: "Online",
    value: 100,
    icon: BrainCircuit,
    color: "text-cyan-400",
  },
  {
    title: "Database",
    subtitle: "PostgreSQL",
    status: "Healthy",
    value: 98,
    icon: Database,
    color: "text-emerald-400",
  },
  {
    title: "Hospital Network",
    subtitle: "District Connected",
    status: "Connected",
    value: 96,
    icon: Wifi,
    color: "text-blue-400",
  },
  {
    title: "Prediction Engine",
    subtitle: "Forecast Service",
    status: "Running",
    value: 94,
    icon: Activity,
    color: "text-orange-400",
  },
  {
    title: "GIS Maps",
    subtitle: "Live Tracking",
    status: "Synced",
    value: 99,
    icon: MapPinned,
    color: "text-violet-400",
  },
  {
    title: "Backend API",
    subtitle: "FastAPI Server",
    status: "Healthy",
    value: 100,
    icon: Server,
    color: "text-green-400",
  },
];

export default function SystemStatus() {
  return (
    <DashboardCard
      title="System Status"
      subtitle="Realtime platform health"
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {systems.map((system, index) => {
          const Icon = system.icon;

          return (
            <motion.div
              key={system.title}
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
                transition-all
                duration-300
                hover:border-cyan-500
                hover:-translate-y-1
              "
            >
              <div className="flex items-center justify-between">

                <div
                  className="
                    flex
                    h-12
                    w-12
                    items-center
                    justify-center
                    rounded-xl
                    bg-slate-800
                  "
                >
                  <Icon
                    size={24}
                    className={system.color}
                  />
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-2
                    rounded-full
                    bg-emerald-500/15
                    px-3
                    py-1
                    text-xs
                    font-medium
                    text-emerald-400
                  "
                >
                  <motion.span
                    animate={{
                      opacity: [1, 0.3, 1],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.5,
                    }}
                    className="
                      h-2
                      w-2
                      rounded-full
                      bg-emerald-400
                    "
                  />

                  {system.status}
                </div>

              </div>

              <h3 className="mt-5 text-lg font-semibold text-white">
                {system.title}
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                {system.subtitle}
              </p>

              <div className="mt-6">

                <div className="mb-2 flex justify-between text-xs">

                  <span className="text-slate-400">
                    Health
                  </span>

                  <span className="font-semibold text-white">
                    {system.value}%
                  </span>

                </div>

                <div
                  className="
                    h-2
                    overflow-hidden
                    rounded-full
                    bg-slate-800
                  "
                >
                  <motion.div
                    initial={{
                      width: 0,
                    }}
                    animate={{
                      width: `${system.value}%`,
                    }}
                    transition={{
                      duration: 1.2,
                      delay: index * 0.1,
                    }}
                    className="
                      h-full
                      rounded-full
                      bg-gradient-to-r
                      from-cyan-500
                      to-blue-500
                    "
                  />
                </div>

              </div>

              <div
                className="
                  mt-5
                  flex
                  items-center
                  gap-2
                  text-xs
                  text-slate-400
                "
              >
                <CheckCircle2
                  size={15}
                  className="text-emerald-400"
                />

                Last checked just now

              </div>

            </motion.div>
          );
        })}
      </div>
    </DashboardCard>
  );
}
