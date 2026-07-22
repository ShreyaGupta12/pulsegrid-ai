import { useState } from "react";
import {
  BrainCircuit,
  SendHorizonal,
  Sparkles,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";
import { askAgent } from "@/services/agent";

export default function AICopilot() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  async function handleAsk() {
    if (!question.trim()) return;

    try {
      setLoading(true);

      const result = await askAgent(question);

      console.log(result);

      setResponse(JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(error);
      setResponse("Unable to contact AI server.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <DashboardCard
      title="PulseGrid AI Copilot"
      subtitle="Ask Gemini about district healthcare operations"
    >
      <div className="space-y-6">

        {/* Welcome */}

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">

          <div className="flex items-center gap-3">

            <BrainCircuit
              className="text-cyan-400"
              size={30}
            />

            <div>

              <h3 className="font-bold text-lg">
                AI Assistant Online
              </h3>

              <p className="text-slate-400 text-sm">
                Ready to analyze district healthcare data.
              </p>

            </div>

          </div>

        </div>

        {/* Quick Questions */}

        <div>

          <h4 className="mb-3 text-sm font-semibold text-slate-400">
            Suggested Questions
          </h4>

          <div className="flex flex-wrap gap-3">

            {[
              "Which PHCs need attention today?",
              "Predict tomorrow's patient load",
              "Which medicine is at risk?",
              "Show doctor shortage",
            ].map((prompt) => (

              <button
                key={prompt}
                onClick={() => setQuestion(prompt)}
                className="
                rounded-full
                border
                border-cyan-500/20
                bg-cyan-500/10
                px-4
                py-2
                text-sm
                text-cyan-300
                transition
                hover:bg-cyan-500/20
                "
              >
                {prompt}
              </button>

            ))}

          </div>

        </div>

        {/* Input */}

        <div className="flex gap-3">

          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask PulseGrid AI anything..."
            className="
            flex-1
            rounded-xl
            border
            border-slate-700
            bg-slate-900
            px-4
            py-3
            text-white
            outline-none
            focus:border-cyan-500
            "
          />

          <button
            onClick={handleAsk}
            className="
            rounded-xl
            bg-cyan-500
            px-5
            text-black
            font-semibold
            hover:bg-cyan-400
            transition
            "
          >
            {loading ? (
              "Thinking..."
            ) : (
              <SendHorizonal size={20} />
            )}
          </button>

        </div>

      {/* AI Response */}

        <div
          className="
          rounded-2xl
          border
          border-cyan-500/20
          bg-cyan-500/10
          p-6
          min-h-[220px]
          "
        >

          <div className="flex items-center gap-2 mb-3">

            <Sparkles
              size={18}
              className="text-cyan-400"
            />

            <span className="font-semibold">
              Gemini Response
            </span>

          </div>

          <pre className="whitespace-pre-wrap text-sm text-slate-200">
            {response || "Ask PulseGrid AI a question to begin."}
          </pre>

        </div>

      </div>

    </DashboardCard>
  );
}