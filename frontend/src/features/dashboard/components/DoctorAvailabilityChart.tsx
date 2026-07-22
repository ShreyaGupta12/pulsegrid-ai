import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  Stethoscope,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

const data = [
  {
    department: "Emergency",
    available: 18,
    absent: 2,
  },
  {
    department: "Medicine",
    available: 14,
    absent: 3,
  },
  {
    department: "Surgery",
    available: 11,
    absent: 1,
  },
  {
    department: "Pediatrics",
    available: 10,
    absent: 2,
  },
  {
    department: "OBGYN",
    available: 9,
    absent: 1,
  },
];

export default function DoctorAvailabilityChart() {
  return (
    <DashboardCard
      title="Doctor Availability"
      subtitle="Live workforce monitoring"
    >
      <motion.div
        initial={{
          opacity: 0,
          y: 20,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.6,
        }}
      >
        <div className="mb-6 grid grid-cols-4 gap-4">

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">

            <div className="flex items-center gap-2">

              <Users
                size={18}
                className="text-cyan-400"
              />

              <span className="text-sm text-slate-400">
                Total
              </span>

            </div>

            <h2 className="mt-3 text-3xl font-bold text-white">
              126
            </h2>

          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">

            <div className="flex items-center gap-2">

              <UserCheck
                size={18}
                className="text-emerald-400"
              />

              <span className="text-sm text-slate-400">
                Present
              </span>

            </div>

            <h2 className="mt-3 text-3xl font-bold text-emerald-400">
              118
            </h2>

          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">

            <div className="flex items-center gap-2">

              <UserX
                size={18}
                className="text-red-400"
              />

              <span className="text-sm text-slate-400">
                Absent
              </span>

            </div>

            <h2 className="mt-3 text-3xl font-bold text-red-400">
              8
            </h2>

          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">

            <div className="flex items-center gap-2">

              <Stethoscope
                size={18}
                className="text-violet-400"
              />

              <span className="text-sm text-slate-400">
                Coverage
              </span>

            </div>

            <h2 className="mt-3 text-3xl font-bold text-violet-400">
              94%
            </h2>

          </div>

        </div>

        <div className="h-80">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <BarChart
              data={data}
            >
              <CartesianGrid
                stroke="#334155"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="department"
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
              />

              <Bar
                dataKey="available"
                fill="#06b6d4"
                radius={[8, 8, 0, 0]}
              />

              <Bar
                dataKey="absent"
                fill="#ef4444"
                radius={[8, 8, 0, 0]}
              />

            </BarChart>
          </ResponsiveContainer>

        </div>

        <div className="mt-8 rounded-2xl border border-cyan-900 bg-cyan-500/10 p-5">

          <h3 className="font-semibold text-cyan-300">
            AI Recommendation
          </h3>

          <p className="mt-3 leading-7 text-slate-300">
            Emergency Department is approaching staffing limits during
            evening hours. PulseGrid AI recommends temporarily
            reallocating two physicians from General Medicine between
            6:00 PM and 10:00 PM to maintain patient wait times below
            fifteen minutes.
          </p>

        </div>

      </motion.div>
    </DashboardCard>
  );
}
