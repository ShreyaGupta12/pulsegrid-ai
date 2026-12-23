import {
  Brain,
  CheckCircle2,
  ArrowDown,
  Bot,
  ShieldAlert,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { useAIStore } from "@/store/ai";

export default function DecisionTimeline() {
  const { response } = useAIStore();

  if (!response) {
    return (
      <Card className="bg-slate-950 border-slate-800 rounded-2xl mt-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold">
            AI Decision Timeline
          </h3>

          <p className="text-slate-400 mt-3">
            Submit a query to watch the AI reasoning workflow.
          </p>
        </CardContent>
      </Card>
    );
  }

  const agent = Object.values(response.results)[0];
  if (!agent) {
    return (
      <Card className="bg-slate-950 border-slate-800 rounded-2xl mt-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold">AI Decision Timeline</h3>
          <p className="text-slate-400 mt-3">
            No agent result was returned for this query.
          </p>
        </CardContent>
      </Card>
    );
  }

  const recommendation =
    typeof agent.data.recommendation === "string"
      ? agent.data.recommendation
      : agent.summary;

  const confidence = Math.round(
    agent.confidence * 100
  );

  const steps = [
    {
      icon: Brain,
      title: "Query Received",
      value: response.query,
    },
    {
      icon: Bot,
      title: "Agent Selected",
      value: agent.agent,
    },
    {
      icon: ShieldAlert,
      title: "Recommendation",
      value: recommendation,
    },
    {
      icon: CheckCircle2,
      title: "Confidence",
      value: `${confidence}%`,
    },
    {
      icon: CheckCircle2,
      title: "Status",
      value: "Completed",
    },
  ];

  return (
    <Card className="bg-slate-950 border-slate-800 rounded-2xl mt-8">
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold mb-6">
          AI Decision Timeline
        </h3>

        <div className="space-y-5">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.title}>
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-full bg-blue-900/30">
                    <Icon
                      size={18}
                      className="text-blue-400"
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm text-slate-400">
                      {step.title}
                    </p>

                    <p className="font-medium text-white mt-1">
                      {step.value}
                    </p>
                  </div>
                </div>

                {index !== steps.length - 1 && (
                  <div className="ml-5 my-2">
                    <ArrowDown
                      size={18}
                      className="text-slate-600"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
