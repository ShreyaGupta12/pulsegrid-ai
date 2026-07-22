import {
  Sparkles,
  AlertTriangle,
  Clock3,
} from "lucide-react";

export default function AIAlertPanel() {
  return (
    <div
      className="
      rounded-3xl
      border
      border-cyan-500/20
      bg-gradient-to-r
      from-cyan-500/10
      to-blue-500/10
      p-8
      "
    >
      <div className="flex items-center gap-3">

        <Sparkles
          className="text-cyan-400"
          size={28}
        />

        <h2 className="text-2xl font-bold">
          AI Decision Center
        </h2>

      </div>

      <div className="mt-8 rounded-2xl bg-slate-900 p-6">

        <div className="flex items-center gap-3">

          <AlertTriangle className="text-yellow-400" />

          <h3 className="font-bold text-lg">
            Insulin Stock-Out Predicted
          </h3>

        </div>

        <p className="mt-4 text-slate-300 leading-7">
          PulseGrid AI predicts that three Primary Health Centres
          will exhaust insulin inventory within the next 14 hours.
          Immediate redistribution is recommended.
        </p>

        <div className="mt-8 flex gap-8">

          <div>

            <p className="text-slate-400">
              Confidence
            </p>

            <h3 className="font-bold text-cyan-400">
              98%
            </h3>

          </div>

          <div>

            <p className="text-slate-400">
              Impact
            </p>

            <h3 className="font-bold text-red-400">
              HIGH
            </h3>

          </div>

          <div>

            <p className="text-slate-400">
              Response
            </p>

            <h3 className="font-bold flex items-center gap-2">
              <Clock3 size={18} />
              6 hrs
            </h3>

          </div>

        </div>

      </div>

    </div>
  );
}