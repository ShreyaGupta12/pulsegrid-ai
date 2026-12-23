import { apiRequest, responseError } from "@/services/api";
import { WorkflowResponse } from "@/types/agent";

export async function askAgent(query: string): Promise<WorkflowResponse> {
  const response = await apiRequest("/agents/query", {
    method: "POST",
    body: JSON.stringify({ query }),
  });
  if (!response.ok) throw await responseError(response);
  return response.json() as Promise<WorkflowResponse>;
}
