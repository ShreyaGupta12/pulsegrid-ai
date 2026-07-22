import {
  AlertTriangle,
  Activity,
  Stethoscope,
  Bed,
  Package,
  Clock,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useAIStore } from "@/store/ai";

function getIcon(agent: string) {
  switch (agent) {
    case "inventory":
      return <Package className="text-red-400" size={20} />;

    case "beds":
      return <Bed className="text-orange-400" size={20} />;

    case "doctors":
      return <Stethoscope className="text-blue-400" size={20} />;

    case "patients":
      return <Activity className="text-purple-400" size={20} />;

    default:
      return <AlertTriangle className="text-yellow-400" size={20} />;
  }
}

export default function IncidentCenter() {
  const { incidents } = useAIStore();

  return (
    <Card className="bg-slate-950 border-slate-800 rounded-2xl">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">
            AI Incident Center
          </h2>

          <span className="text-xs text-slate-400">
            {incidents.length} Active
          </span>
        </div>

        {incidents.length === 0 && (
          <p className="text-slate-400">
            No incidents detected.
          </p>
        )}

        <div className="space-y-4">
          {incidents.map((incident, index) => {
            const key = Object.keys(incident.results)[0];
            const agent = incident.results[key];

            return (
              <div
                key={index}
                className="
                  rounded-xl
                  border
                  border-slate-800
                  bg-slate-900
                  p-4
                "
              >
                <div className="flex justify-between">
                  <div className="flex gap-3 items-center">
                    {getIcon(agent.agent)}

                    <div>
                      <h3 className="font-semibold capitalize">
                        {agent.agent} Agent
                      </h3>

                      <p className="text-sm text-slate-400">
                        {incident.query}
                      </p>
                    </div>
                  </div>

                  <Clock
                    size={16}
                    className="text-slate-500"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-sm text-slate-300">
                    <strong>Recommendation</strong>
                  </p>

                  <p className="mt-1">
                    {agent.summary}
                  </p>
                </div>

                <div className="flex justify-between mt-4 text-sm">
                  <span className="text-slate-400">
                    Confidence
                  </span>

                  <span className="font-semibold text-green-400">
                    {(agent.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
