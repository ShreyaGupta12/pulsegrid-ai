import {
  LayoutDashboard,
  BrainCircuit,
  Package,
  Users,
  Stethoscope,
  Bed,
  BarChart3,
  Settings,
  HeartPulse,
  Activity,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menu = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/",
  },
  {
    title: "AI Intelligence",
    icon: BrainCircuit,
    path: "/ai-insights",
  },
  {
    title: "Inventory",
    icon: Package,
    path: "/inventory",
  },
  {
    title: "Doctors",
    icon: Stethoscope,
    path: "/doctors",
  },
  {
    title: "Patients",
    icon: Users,
    path: "/patients",
  },
  {
    title: "Beds",
    icon: Bed,
    path: "/beds",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    path: "/analytics",
  },
];

export default function Sidebar() {
  return (
    <aside
      className="
      w-[280px]
      bg-[#08111f]
      border-r
      border-slate-800
      flex
      flex-col
      justify-between
      "
    >
      {/* Logo */}

      <div>

        <div className="px-8 py-8">

          <div className="flex items-center gap-4">

            <div
              className="
              h-14
              w-14
              rounded-2xl
              bg-gradient-to-br
              from-cyan-500
              to-blue-700
              flex
              items-center
              justify-center
              shadow-xl
              "
            >
              <HeartPulse size={28} />
            </div>

            <div>

              <h1 className="text-2xl font-bold">
                PulseGrid
              </h1>

              <p className="text-sm text-slate-400">
                AI Healthcare
              </p>

            </div>

          </div>

        </div>

        {/* Navigation */}

        <div className="px-4 space-y-2">

          {menu.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.title}
                to={item.path}
                className={({ isActive }) =>
                  `
                  flex
                  items-center
                  gap-4
                  rounded-2xl
                  px-5
                  py-4
                  transition-all
                  ${
                    isActive
                      ? "bg-cyan-500 text-white shadow-lg"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }
                  `
                }
              >
                <Icon size={21} />

                <span>{item.title}</span>

              </NavLink>
            );

          })}

        </div>

      </div>

      {/* Footer */}

      <div className="p-6 space-y-5">

        <div
          className="
          rounded-3xl
          bg-gradient-to-br
          from-cyan-600
          to-blue-700
          p-5
          "
        >

          <div className="flex justify-between">

            <span>District Health</span>

            <Activity />

          </div>

          <h2 className="mt-4 text-5xl font-bold">
            92
          </h2>

          <p className="text-cyan-100">
            Excellent
          </p>

        </div>

        <button
          className="
          w-full
          rounded-2xl
          bg-slate-800
          py-4
          flex
          items-center
          justify-center
          gap-3
          hover:bg-slate-700
          transition
          "
        >
          <Settings size={18} />
          Settings
        </button>

      </div>

    </aside>
  );
}
