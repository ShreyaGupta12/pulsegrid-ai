import { ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export default function Section({
  title,
  subtitle,
  children,
}: Props) {
  return (
    <section
      className="
      rounded-3xl
      border
      border-slate-800
      bg-[#0b1220]
      p-6
      shadow-xl
      "
    >
      <div className="mb-6">

        <h2 className="text-2xl font-bold">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-2 text-slate-400">
            {subtitle}
          </p>
        )}

      </div>

      {children}

    </section>
  );
}
