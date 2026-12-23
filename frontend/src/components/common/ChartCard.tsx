import { ReactNode } from "react";

type Props = {
  title: string;
  children: ReactNode;
};

export default function ChartCard({
  title,
  children,
}: Props) {
  return (
    <div
      className="
      surface-card
      rounded-3xl
      border
      border-slate-700
      bg-slate-900
      p-6
      shadow-xl
      "
    >
      <h2 className="text-xl font-bold mb-6">
        {title}
      </h2>

      {children}
    </div>
  );
}
