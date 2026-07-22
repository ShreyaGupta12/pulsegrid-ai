import {
  BrainCircuit,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

const decisions = [
  {
    title: "Redistribute Insulin",
    priority: "Critical",
    confidence: 98,
    reason:
      "PHC-12 inventory will fall below safety stock within 8 hours.",
    action: "Transfer 240 units from CHC-09",
    color: "red",
  },
  {
    title: "Deploy Additional Doctor",
    priority: "High",
    confidence: 94,
    reason:
      "Patient arrival forecast exceeds available staff capacity.",
    action: "Assign one physician to PHC-08",
    color: "amber",
  },
  {
    title: "Increase Bed Capacity",
    priority: "Medium",
    confidence: 91,
    reason:
      "District Hospital expected occupancy will exceed 90% tonight.",
    action: "Reserve 20 emergency beds",
    color: "cyan",
  },
];

function badge(color: string) {
  switch (color) {
    case "red":
      return "bg-red-500/20 text-red-400 border border-red-500/30";

    case "amber":
      return "bg-amber-500/20 text-amber-400 border border-amber-500/30";

    default:
      return "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30";
  }
}

export default function AIDecisionCenter() {
  return (
    <DashboardCard
      title="AI Decision Center"
      subtitle="Gemini-generated operational recommendations"
    >
      <div className="space-y-5">

        {decisions.map((decision) => (

          <div
            key={decision.title}
            className="
            rounded-2xl
            border
            border-slate-800
            bg-slate-900
            p-5
            transition
            hover:border-cyan-500/40
            "
          >

            <div className="flex items-start justify-between">

              <div>

                <div className="flex items-center gap-3">

                  <BrainCircuit
                    className="text-cyan-400"
                    size={20}
                  />

                  <h3 className="font-bold text-lg">
                    {decision.title}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs ${badge(
                      decision.color
                    )}`}
                  >
                    {decision.priority}
                  </span>

                </div>

                <p className="mt-3 text-slate-400">
                  {decision.reason}
                </p>

              </div>

              <Sparkles
                className="text-cyan-400"
                size={22}
              />

            </div>

            <div className="mt-5 grid grid-cols-3 gap-4">

              <div className="rounded-xl bg-slate-800 p-3">

                <div className="flex items-center gap-2 text-slate-400">

                  <CheckCircle2 size={15} />

                  Confidence

                </div>

                <p className="mt-2 text-xl font-bold text-cyan-300">
                  {decision.confidence}%
                </p>

              </div>

              <div className="rounded-xl bg-slate-800 p-3">

                <div className="flex items-center gap-2 text-slate-400">

                  <Clock3 size={15} />

                  ETA

                </div>

                <p className="mt-2 text-xl font-bold">
                  2 hrs
                </p>

              </div>

              <div className="rounded-xl bg-slate-800 p-3">

                <div className="flex items-center gap-2 text-slate-400">

                  <AlertTriangle size={15} />

                  Impact

                </div>

                <p className="mt-2 text-xl font-bold">
                  HIGH
                </p>

              </div>

            </div>

            <div
              className="
              mt-5
              rounded-xl
              bg-cyan-500/10
              p-4
              border
              border-cyan-500/20
              "
            >

              <div className="text-sm text-slate-400">
                Recommended Action
              </div>

              <div className="mt-2 flex items-center justify-between">

                <span className="font-semibold">
                  {decision.action}
                </span>

                <button
                  className="
                  flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-cyan-500
                  px-4
                  py-2
                  text-sm
                  font-semibold
                  text-black
                  transition
                  hover:bg-cyan-400
                  "
                >
                  Approve

                  <ArrowRight size={16} />

                </button>

              </div>

            </div>

          </div>

        ))}

      </div>
    </DashboardCard>
  );
}
