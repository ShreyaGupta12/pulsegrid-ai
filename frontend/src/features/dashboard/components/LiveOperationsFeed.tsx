import {
  Ambulance,
  BrainCircuit,
  Package,
  Stethoscope,
  Bed,
  Clock3,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

const events = [
  {
    id: 1,
    time: "09:42",
    icon: BrainCircuit,
    color: "text-cyan-400",
    title: "Gemini AI generated new redistribution plan",
    subtitle: "Confidence 98%",
  },
  {
    id: 2,
    time: "09:39",
    icon: Package,
    color: "text-red-400",
    title: "Insulin stock below threshold",
    subtitle: "PHC-12",
  },
  {
    id: 3,
    time: "09:34",
    icon: Ambulance,
    color: "text-orange-400",
    title: "Emergency ambulance dispatched",
    subtitle: "District Hospital → PHC-08",
  },
  {
    id: 4,
    time: "09:28",
    icon: Stethoscope,
    color: "text-emerald-400",
    title: "Doctor attendance synchronized",
    subtitle: "126 doctors online",
  },
  {
    id: 5,
    time: "09:20",
    icon: Bed,
    color: "text-violet-400",
    title: "Bed occupancy forecast updated",
    subtitle: "AI Prediction Complete",
  },
];

export default function LiveOperationsFeed() {
  return (
    <DashboardCard
      title="Live Operations Feed"
      subtitle="Real-time district activity"
    >
      <div className="space-y-5">

        {events.map((event) => {

          const Icon = event.icon;

          return (
            <div
              key={event.id}
              className="
              flex
              items-start
              gap-4
              rounded-2xl
              border
              border-slate-800
              bg-slate-900
              p-4
              transition
              hover:border-cyan-500/40
              "
            >

              <div
                className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-full
                bg-slate-800
                "
              >
                <Icon
                  size={22}
                  className={event.color}
                />
              </div>

              <div className="flex-1">

                <h3 className="font-semibold">
                  {event.title}
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  {event.subtitle}
                </p>

              </div>

              <div
                className="
                flex
                items-center
                gap-2
                text-xs
                text-slate-500
                "
              >
                <Clock3 size={14} />
                {event.time}
              </div>

            </div>
          );

        })}

      </div>
    </DashboardCard>
  );
}