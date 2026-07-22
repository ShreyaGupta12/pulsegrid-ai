import {
  AlertTriangle,
  Package,
  UserCheck,
  Ambulance,
  Sparkles,
} from "lucide-react";

const notifications = [
  {
    title: "Inventory Forecast Updated",
    description:
      "AI predicts insulin demand will increase by 12% tomorrow.",
    level: "High",
    time: "2 min ago",
    icon: Package,
    color: "text-amber-400",
  },
  {
    title: "Doctor Attendance Synced",
    description:
      "Attendance records successfully updated across all PHCs.",
    level: "Normal",
    time: "6 min ago",
    icon: UserCheck,
    color: "text-emerald-400",
  },
  {
    title: "Bed Occupancy Alert",
    description:
      "District Hospital crossed 90% occupancy.",
    level: "Critical",
    time: "11 min ago",
    icon: AlertTriangle,
    color: "text-red-400",
  },
  {
    title: "Emergency Response Activated",
    description:
      "Ambulance dispatched to PHC-12.",
    level: "High",
    time: "18 min ago",
    icon: Ambulance,
    color: "text-cyan-400",
  },
  {
    title: "Gemini Analysis Complete",
    description:
      "Resource optimization recommendations generated.",
    level: "Info",
    time: "25 min ago",
    icon: Sparkles,
    color: "text-violet-400",
  },
];

export default function NotificationsPanel() {
  return (
    <div className="rounded-3xl border border-slate-700 bg-slate-900 p-8 shadow-xl">
      <h2 className="text-3xl font-black text-white">
        Notifications
      </h2>

      <p className="mt-2 text-slate-400">
        Realtime system updates
      </p>

      <div className="mt-6 space-y-4">
        {notifications.map((notification) => {
          const Icon = notification.icon;

          return (
            <div
              key={notification.title}
              className="
                rounded-2xl
                border
                border-slate-800
                bg-slate-950/40
                p-4
                transition-all
                hover:border-cyan-500/30
              "
            >
              <div className="flex items-start gap-4">
                <div
                  className="
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-xl
                    bg-slate-800
                  "
                >
                  <Icon
                    size={22}
                    className={notification.color}
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white">
                      {notification.title}
                    </h3>

                    <span className="text-xs text-slate-500">
                      {notification.time}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {notification.description}
                  </p>

                  <span
                    className="
                      mt-3
                      inline-flex
                      rounded-full
                      bg-slate-800
                      px-3
                      py-1
                      text-xs
                      font-semibold
                      text-cyan-300
                    "
                  >
                    {notification.level}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}