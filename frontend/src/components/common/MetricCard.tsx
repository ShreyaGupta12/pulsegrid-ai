import { LucideIcon } from "lucide-react";
import GlassCard from "./GlassCard";

interface Props {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
}

export default function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  color,
}: Props) {
  return (
    <GlassCard className="p-6">

      <div className="flex justify-between">

        <div>

          <p className="text-slate-400 text-sm">
            {title}
          </p>

          <h2 className="mt-3 text-4xl font-bold text-white">
            {value}
          </h2>

          <p className="mt-4 text-cyan-300">
            {change}
          </p>

        </div>

        <div
          className={`h-14 w-14 rounded-2xl flex items-center justify-center ${color}`}
        >
          <Icon className="text-white" size={28} />
        </div>

      </div>

    </GlassCard>
  );
}
