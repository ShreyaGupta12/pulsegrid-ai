import { askAgent } from "@/services/agent";

export async function askAI(question: string) {
  return askAgent(question);
}
