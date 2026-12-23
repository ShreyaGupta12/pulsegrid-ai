import { askAgent } from "@/services/agent";

export function queryAgent(query: string) {
  return askAgent(query);
}
