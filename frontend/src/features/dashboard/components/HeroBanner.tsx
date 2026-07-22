import { motion } from "framer-motion";
import {
  Activity,
  BrainCircuit,
  Hospital,
  Users,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export default function HeroBanner() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .6 }}
      className="
      relative
      overflow-hidden
      rounded-[32px]
      bg-gradient-to-br
      from-slate-950
      via-slate-900
      to-cyan-950
      p-10
      shadow-2xl
      "
    >
      {/* Background Glow */}

      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />

      <div className="relative grid lg:grid-cols-2 gap-12 items-center">

        {/* LEFT */}

        <div>

          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-cyan-300">

            <Activity size={18} />

            LIVE AI COMMAND CENTER

          </div>

          <h1 className="mt-8 text-6xl font-black leading-tight">

            PulseGrid

            <span className="block text-cyan-400">
              AI
            </span>

          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">

            AI-powered district healthcare intelligence platform for
            monitoring medicine inventory, hospital capacity,
            doctor attendance and patient flow in real time.

          </p>

          <div className="mt-10 flex gap-4">

            <Button className="rounded-xl px-7 py-6 bg-cyan-500 hover:bg-cyan-400">

              Launch AI

              <ArrowRight className="ml-2 h-5 w-5"/>

            </Button>

            <Button
              variant="outline"
              className="rounded-xl px-7 py-6"
            >
              View Analytics
            </Button>

          </div>

        </div>

        {/* RIGHT */}

        <div className="grid grid-cols-2 gap-6">

          <StatCard
            icon={<Hospital />}
            value="128"
            label="Healthcare Centers"
          />

          <StatCard
            icon={<Users />}
            value="12,430"
            label="Patients Today"
          />

          <StatCard
            icon={<BrainCircuit />}
            value="96%"
            label="AI Confidence"
          />

          <StatCard
            icon={<ShieldCheck />}
            value="99.2%"
            label="System Uptime"
          />

        </div>

      </div>

    </motion.section>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      className="
      rounded-3xl
      border
      border-slate-800
      bg-white/5
      backdrop-blur-xl
      p-6
      "
    >
      <div className="text-cyan-400">
        {icon}
      </div>

      <div className="mt-6 text-4xl font-black">
        {value}
      </div>

      <div className="mt-2 text-slate-400">
        {label}
      </div>

    </motion.div>
  );
}
