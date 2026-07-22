import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import DashboardCard from "@/components/common/DashboardCard";

const data = [
  { day: "Mon", stock: 96, demand: 81 },
  { day: "Tue", stock: 94, demand: 83 },
  { day: "Wed", stock: 91, demand: 86 },
  { day: "Thu", stock: 89, demand: 90 },
  { day: "Fri", stock: 86, demand: 95 },
  { day: "Sat", stock: 83, demand: 98 },
  { day: "Sun", stock: 80, demand: 103 },
];

export default function MedicineTrendChart() {
  return (
    <DashboardCard
      title="Medicine Demand Forecast"
      subtitle="Inventory vs AI Predicted Demand"
    >
      <motion.div
        initial={{
          opacity: 0,
          y: 25,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.6,
        }}
      >
        <div className="mb-6 grid grid-cols-3 gap-4">

          <div className="rounded-xl bg-slate-900 p-4 border border-slate-800">

            <p className="text-xs text-slate-400">
              Current Stock
            </p>

            <h2 className="mt-2 text-3xl font-bold text-cyan-400">
              80%
            </h2>

          </div>

          <div className="rounded-xl bg-slate-900 p-4 border border-slate-800">

            <p className="text-xs text-slate-400">
              Predicted Demand
            </p>

            <h2 className="mt-2 text-3xl font-bold text-orange-400">
              103%
            </h2>

          </div>

          <div className="rounded-xl bg-slate-900 p-4 border border-slate-800">

            <p className="text-xs text-slate-400">
              AI Confidence
            </p>

            <h2 className="mt-2 text-3xl font-bold text-emerald-400">
              96%
            </h2>

          </div>

        </div>

        <div className="h-80">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <AreaChart data={data}>

              <defs>

                <linearGradient
                  id="stock"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#06b6d4"
                    stopOpacity={0.6}
                  />

                  <stop
                    offset="95%"
                    stopColor="#06b6d4"
                    stopOpacity={0}
                  />

                </linearGradient>

                <linearGradient
                  id="demand"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#f97316"
                    stopOpacity={0.6}
                  />

                  <stop
                    offset="95%"
                    stopColor="#f97316"
                    stopOpacity={0}
                  />

                </linearGradient>

              </defs>

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="day"
                stroke="#94a3b8"
              />

              <YAxis
                stroke="#94a3b8"
              />

              <Tooltip
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: 12,
                }}
                labelStyle={{
                  color: "#ffffff",
                }}
              />

              <Area
                type="monotone"
                dataKey="stock"
                stroke="#06b6d4"
                strokeWidth={3}
                fill="url(#stock)"
              />

              <Area
                type="monotone"
                dataKey="demand"
                stroke="#f97316"
                strokeWidth={3}
                fill="url(#demand)"
              />

            </AreaChart>
          </ResponsiveContainer>

        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">

          <div className="rounded-xl border border-cyan-800 bg-cyan-500/10 p-4">

            <p className="text-sm text-cyan-300">
              AI Recommendation
            </p>

            <h3 className="mt-2 font-semibold text-white">
              Redistribute insulin from PHC-08 to PHC-14 before Friday.
            </h3>

          </div>

          <div className="rounded-xl border border-orange-800 bg-orange-500/10 p-4">

            <p className="text-sm text-orange-300">
              Risk Forecast
            </p>

            <h3 className="mt-2 font-semibold text-white">
              Stock-out probability reaches 87% within 4 days.
            </h3>

          </div>

        </div>

      </motion.div>
    </DashboardCard>
  );
}
