export type AgentResult = {
  agent: string;
  success: boolean;
  summary: string;
  confidence: number;
  data: Record<string, unknown>;
};

export type WorkflowResponse = {
  query: string;
  context: Record<string, unknown>;
  results: Record<string, AgentResult>;
  memory: string[];
  metadata: Record<string, unknown>;
};
