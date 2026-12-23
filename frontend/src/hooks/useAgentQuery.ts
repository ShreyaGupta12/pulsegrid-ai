import { toast } from "sonner";

import { askAgent } from "@/services/agent";
import { useAIStore } from "@/store/ai";
import { useWorkflowStore } from "@/store/workflow";
import { AgentResult } from "@/types/agent";

export default function useAgentQuery() {
  const {
    setLoading,
    setResponse,
    addIncident,
  } = useAIStore();

  const {
    startWorkflow,
    nextStep,
    finishWorkflow,
  } = useWorkflowStore();

  async function runQuery(query: string) {
    if (!query.trim()) return null;

    setLoading(true);
    startWorkflow();

    try {
      // Start backend request immediately
      const request = askAgent(query);

      // Animate workflow while backend processes
      await new Promise((resolve) => setTimeout(resolve, 500));
      nextStep();

      await new Promise((resolve) => setTimeout(resolve, 500));
      nextStep();

      await new Promise((resolve) => setTimeout(resolve, 500));
      nextStep();

      // Await backend response
      const data = await request;

      finishWorkflow();

      setResponse(data);
      addIncident(data);

      const agent = Object.values(data.results)[0] as AgentResult | undefined;

      if (agent?.summary) {
        toast.success(agent.summary);
      } else {
        toast.success("AI recommendation generated successfully.");
      }

      return data;
    } catch {
      toast.error("Unable to process the request. Please try again.");

      return null;
    } finally {
      setLoading(false);
    }
  }

  return {
    runQuery,
  };
}