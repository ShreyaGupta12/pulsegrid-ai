import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

export async function askAI(question: string) {
  const response = await api.post("/api/agent/chat", {
    message: question,
  });

  return response.data;
}
