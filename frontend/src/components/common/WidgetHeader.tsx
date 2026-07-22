import { ChevronRight } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
};

export default function WidgetHeader({
  title,
  subtitle,
}: Props) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-bold text-white">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1 text-sm text-slate-400">
            {subtitle}
          </p>
        )}
      </div>

      <button
        className="
        flex
        items-center
        gap-2
        rounded-xl
        bg-slate-800
        px-4
        py-2
        text-sm
        hover:bg-slate-700
        "
      >
        Details

        <ChevronRight size={16} />
      </button>
    </div>
  );
}
