const API = "http://127.0.0.1:8000/api/v1";

export async function askAgent(query: string) {
  const response = await fetch(`${API}/agents/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
    }),
  });

  if (!response.ok) {
    throw new Error("Agent request failed");
  }

  return response.json();
}
