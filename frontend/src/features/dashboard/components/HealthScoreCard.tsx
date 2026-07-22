import {
  Activity,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

export default function HealthScoreCard() {
  return (
    <div
      className="
      rounded-3xl
      border
      border-slate-700
      bg-slate-900
      p-8
      h-full
      "
    >
      <div className="flex items-center justify-between">

        <h2 className="text-xl font-bold">
          District Health Index
        </h2>

        <Activity className="text-cyan-400" />

      </div>

      <div className="mt-8 text-center">

        <div className="text-7xl font-black">
          92
        </div>

        <p className="mt-3 text-emerald-400 font-semibold">
          Excellent
        </p>

      </div>

      <div className="mt-10 space-y-5">

        <div className="flex justify-between">
          <span className="text-slate-400">
            AI Confidence
          </span>

          <span className="font-bold">
            98%
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-400">
            Weekly Trend
          </span>

          <span className="text-emerald-400 flex items-center gap-2">
            <TrendingUp size={18} />
            +6%
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-slate-400">
            Risk Level
          </span>

          <span className="text-cyan-400 flex items-center gap-2">
            <ShieldCheck size={18} />
            LOW
          </span>
        </div>

      </div>

    </div>
  );
}