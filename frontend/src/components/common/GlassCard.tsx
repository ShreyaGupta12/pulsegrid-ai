import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export default function GlassCard({
  children,
  className,
}: GlassCardProps) {
  return (
    <div
      className={cn(
        `
        relative
        overflow-hidden
        rounded-3xl
        border
        border-white/10
        bg-white/5
        backdrop-blur-xl
        shadow-2xl
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-cyan-400/40
        hover:shadow-cyan-500/10
        `,
        className
      )}
    >
      <div
        className="
        absolute
        inset-0
        bg-gradient-to-br
        from-cyan-400/5
        via-transparent
        to-blue-500/5
        "
      />

      <div className="relative">
        {children}
      </div>
    </div>
  );
}
