import { Activity } from "lucide-react";

type Props = {
  status: "live" | "healthy" | "warning" | "critical";
};

export default function StatusBadge({
  status,
}: Props) {
  const colors = {
    live: "bg-cyan-500",
    healthy: "bg-emerald-500",
    warning: "bg-yellow-500",
    critical: "bg-red-500",
  };

  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs">
      <span
        className={`h-2 w-2 rounded-full ${colors[status]} animate-pulse`}
      />

      <Activity size={12} />

      <span className="uppercase tracking-wider">
        {status}
      </span>
    </div>
  );
}