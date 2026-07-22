import { motion } from "framer-motion";
import {
  BrainCircuit,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  Activity,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

export default function ExecutiveSummary() {
  return (
    <DashboardCard
      title="Executive Summary"
      subtitle="AI generated district-wide operational overview"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/20 p-5">
          <div className="flex items-start gap-4">
            <BrainCircuit className="text-cyan-400 mt-1" size={28} />

            <div>
              <h3 className="font-semibold text-lg text-white">
                PulseGrid AI Assessment
              </h3>

              <p className="mt-2 text-slate-300 leading-7">
                District healthcare infrastructure is operating within
                acceptable limits. AI forecasting indicates increased patient
                inflow during evening hours. Medicine inventory remains healthy,
                while two facilities should be monitored for bed occupancy.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">

          <div className="rounded-xl bg-slate-800/60 p-4">
            <ShieldCheck className="text-emerald-400" />

            <p className="mt-3 text-sm text-slate-400">
              Facilities Healthy
            </p>

            <h2 className="mt-1 text-3xl font-bold text-white">
              96%
            </h2>
          </div>

          <div className="rounded-xl bg-slate-800/60 p-4">
            <Activity className="text-cyan-400" />

            <p className="mt-3 text-sm text-slate-400">
              Live Monitoring
            </p>

            <h2 className="mt-1 text-3xl font-bold text-white">
              24/7
            </h2>
          </div>

          <div className="rounded-xl bg-slate-800/60 p-4">
            <TrendingUp className="text-violet-400" />

            <p className="mt-3 text-sm text-slate-400">
              AI Confidence
            </p>

            <h2 className="mt-1 text-3xl font-bold text-white">
              98%
            </h2>
          </div>

        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-slate-400 text-sm">
                Recommended Next Action
              </p>

              <h3 className="mt-2 text-white font-semibold">
                Redistribute insulin stock to PHC-14 before Friday.
              </h3>

            </div>

            <ArrowUpRight
              className="text-cyan-400"
              size={30}
            />

          </div>

        </div>

      </motion.div>
    </DashboardCard>
  );
}
