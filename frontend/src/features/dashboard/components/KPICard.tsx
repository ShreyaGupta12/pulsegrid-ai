import { LucideIcon } from "lucide-react";

type KPICardProps = {
  title: string;
  value: number;
  icon: LucideIcon;
};

export default function KPICard({
  title,
  value,
  icon: Icon,
}: KPICardProps) {
  return (
    <div
      className="
      rounded-3xl
      border
      border-slate-700
      bg-slate-900
      p-6
      shadow-xl
      hover:border-cyan-500/40
      transition-all
      "
    >
      <div className="flex items-center justify-between">

        <Icon
          size={34}
          className="text-cyan-400"
        />

        <div className="h-2 w-2 rounded-full bg-emerald-400" />

      </div>

      <p className="mt-8 text-slate-400">
        {title}
      </p>

      <h2 className="mt-2 text-5xl font-black text-white">
        {value.toLocaleString()}
      </h2>
    </div>
  );
}