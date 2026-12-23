import { useState } from "react";

import { Mic, Sparkles } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import useSpeechRecognition from "@/hooks/useSpeechRecognition";
import useAgentQuery from "@/hooks/useAgentQuery";
import { AgentResult, WorkflowResponse } from "@/types/agent";

export default function AgentChat() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<WorkflowResponse | null>(null);

  const { runQuery } = useAgentQuery();

  const {
    listening,
    startListening,
  } = useSpeechRecognition();

  async function handleAsk(text?: string) {
    const question = text ?? query;

    if (!question.trim()) return;

    const data = await runQuery(question);

    if (data) {
      setResult(data);
    }
  }

  const agent =
    result &&
    (Object.values(result.results)[0] as AgentResult | undefined);

  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-950 shadow-xl">

      <CardContent className="p-6">

        <div className="flex items-center gap-3 mb-6">

          <div className="rounded-xl bg-cyan-500/20 p-3">

            <Sparkles className="text-cyan-400" />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              PulseGrid AI Assistant
            </h2>

            <p className="text-sm text-slate-400">
              Describe any healthcare incident
            </p>

          </div>

        </div>

        <div className="flex gap-3">

          <Input
            value={query}
            onChange={(e) =>
              setQuery(e.target.value)
            }
            placeholder="Example: PHC-14 is running out of insulin..."
            className="bg-slate-900 border-slate-700"
          />

          <Button
            variant="outline"
            onClick={() =>
              startListening(async (text) => {
                setQuery(text);
                await handleAsk(text);
              })
            }
          >
            <Mic
              size={18}
              className={
                listening
                  ? "animate-pulse text-red-500"
                  : ""
              }
            />
          </Button>

        </div>

        <Button
          className="w-full mt-5 bg-cyan-600 hover:bg-cyan-500"
          onClick={() => handleAsk()}
        >
          Ask PulseGrid AI
        </Button>

        {agent && (

          <Card className="mt-6 rounded-2xl border-cyan-700 bg-slate-900">

            <CardContent className="p-5">

              <div className="flex justify-between items-center">

                <h3 className="font-semibold">
                  AI Recommendation
                </h3>

                <span
                  className="
                  rounded-full
                  bg-cyan-500/20
                  px-3
                  py-1
                  text-xs
                  text-cyan-300
                  "
                >
                  {(agent.confidence * 100).toFixed(0)}%
                  Confidence
                </span>

              </div>

              <p className="mt-4 text-slate-300 leading-7">
                {agent.summary}
              </p>

              <div className="mt-6">

                <div className="flex justify-between text-sm mb-2">

                  <span>Confidence</span>

                  <span>
                    {(agent.confidence * 100).toFixed(0)}%
                  </span>

                </div>

                <div className="h-2 rounded-full bg-slate-800">

                  <div
                    className="h-2 rounded-full bg-cyan-400 transition-all duration-700"
                    style={{
                      width: `${
                        agent.confidence * 100
                      }%`,
                    }}
                  />

                </div>

              </div>

            </CardContent>

          </Card>

        )}

      </CardContent>

    </Card>
  );
}