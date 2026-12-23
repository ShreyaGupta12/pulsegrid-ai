const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();

export const apiBase = (configuredApiBase || "/api/v1").replace(/\/+$/, "");

export function getApiToken(): string {
  return sessionStorage.getItem("pulsegrid-api-token") ?? "";
}

export function setApiToken(token: string): void {
  if (token) {
    sessionStorage.setItem("pulsegrid-api-token", token);
  } else {
    sessionStorage.removeItem("pulsegrid-api-token");
  }
}

export async function apiRequest(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getApiToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${apiBase}${path}`, { ...init, headers });
}

export async function responseError(response: Response): Promise<Error> {
  let detail = `Request failed (${response.status}).`;
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "detail" in body &&
      typeof body.detail === "string"
    ) {
      detail = body.detail;
    }
  } catch {
    // Keep the HTTP status message when the server did not return JSON.
  }
  return new Error(detail);
}
