const API_URL = "http://127.0.0.1:8000/api/v1";

export async function queryAgent(query: string) {
  const response = await fetch(`${API_URL}/agents/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to query agent");
  }

  return response.json();
}
