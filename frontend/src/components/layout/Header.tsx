import {
  Bell,
  Search,
  Sparkles,
  Clock3,
  Wifi,
} from "lucide-react";

import { useEffect, useState } from "react";

export default function Header() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );

    update();

    const interval = setInterval(update, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className="
      sticky
      top-0
      z-40
      border-b
      border-white/10
      bg-slate-950/70
      backdrop-blur-xl
      "
    >
      <div className="px-10 py-6">

        <div className="flex items-center justify-between">

          {/* LEFT */}

          <div>

            <p className="text-cyan-400 font-semibold">
              District Healthcare Command Center
            </p>

            <h1 className="mt-2 text-4xl font-black">
              PulseGrid AI
            </h1>

          </div>

          {/* CENTER */}

          <div className="w-[520px]">

            <div
              className="
              flex
              items-center
              rounded-2xl
              border
              border-slate-700
              bg-slate-900
              px-5
              py-4
              "
            >
              <Search
                size={20}
                className="text-slate-400"
              />

              <input
                className="
                ml-3
                w-full
                bg-transparent
                outline-none
                placeholder:text-slate-500
                "
                placeholder="Search doctors, medicines, facilities..."
              />

            </div>

          </div>

          {/* RIGHT */}

          <div className="flex items-center gap-5">

            <div
              className="
              flex
              items-center
              gap-2
              rounded-xl
              bg-emerald-500/15
              px-4
              py-2
              "
            >
              <Wifi
                size={16}
                className="text-emerald-400"
              />

              <span className="text-emerald-300 text-sm">
                LIVE
              </span>

            </div>

            <div
              className="
              flex
              items-center
              gap-2
              rounded-xl
              bg-slate-900
              px-4
              py-2
              "
            >
              <Clock3
                size={16}
                className="text-cyan-400"
              />

              <span>{time}</span>

            </div>

            <button
              className="
              relative
              rounded-xl
              bg-slate-900
              p-3
              hover:bg-slate-800
              transition
              "
            >
              <Bell size={20} />

              <span
                className="
                absolute
                right-2
                top-2
                h-2
                w-2
                rounded-full
                bg-red-500
                "
              />
            </button>

            <div
              className="
              flex
              items-center
              gap-4
              rounded-2xl
              bg-slate-900
              px-4
              py-3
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
                bg-gradient-to-br
                from-cyan-500
                to-blue-600
                font-bold
                "
              >
                SG
              </div>

              <div>

                <p className="font-semibold">
                  District Officer
                </p>

                <p className="text-sm text-slate-400">
                  Healthcare Admin
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* AI STATUS BAR */}

        <div
          className="
          mt-6
          flex
          items-center
          justify-between
          rounded-2xl
          border
          border-cyan-500/20
          bg-gradient-to-r
          from-cyan-500/10
          to-blue-500/10
          px-6
          py-4
          "
        >

          <div className="flex items-center gap-3">

            <Sparkles className="text-cyan-400" />

            <span>
              Gemini AI Agents are actively monitoring district healthcare infrastructure.
            </span>

          </div>

          <div className="flex gap-8 text-sm">

            <div>
              <p className="text-slate-400">
                AI Confidence
              </p>

              <h3 className="font-bold text-cyan-300">
                98.6%
              </h3>

            </div>

            <div>
              <p className="text-slate-400">
                Facilities
              </p>

              <h3 className="font-bold">
                128
              </h3>

            </div>

            <div>
              <p className="text-slate-400">
                Active Alerts
              </p>

              <h3 className="font-bold text-yellow-300">
                3
              </h3>

            </div>

          </div>

        </div>

      </div>

    </header>
  );
}
