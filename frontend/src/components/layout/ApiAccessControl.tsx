import { type FormEvent, useEffect, useState } from "react";
import { KeyRound, LogOut } from "lucide-react";

import { apiRequest, getApiToken, responseError, setApiToken } from "@/services/api";

export default function ApiAccessControl() {
  const [token, setToken] = useState(getApiToken);
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const savedToken = getApiToken();
    if (!savedToken.trim()) return;
    let isCurrent = true;

    async function verifySavedToken() {
      let responseStatus: number | undefined;
      try {
        const response = await apiRequest("/auth/session");
        responseStatus = response.status;
        if (!response.ok) throw await responseError(response);
        const result: { role: string } = await response.json();
        if (isCurrent) setRole(result.role);
      } catch (error) {
        if (!isCurrent) return;
        if (responseStatus === 401 || responseStatus === 403) {
          setApiToken("");
          setToken("");
        }
        setRole("");
        setMessage(error instanceof Error ? error.message : "Token verification failed.");
        setMessageIsError(true);
      }
    }

    void verifySavedToken();
    return () => {
      isCurrent = false;
    };
  }, []);

  async function validateToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setMessageIsError(false);
    setApiToken(token.trim());
    try {
      const response = await apiRequest("/auth/session");
      if (!response.ok) throw await responseError(response);
      const result: { role: string } = await response.json();
      setRole(result.role);
      setMessage("Token verified for this browser tab.");
    } catch (error) {
      setApiToken("");
      setToken("");
      setRole("");
      setMessage(error instanceof Error ? error.message : "Token validation failed.");
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  function clearToken() {
    setApiToken("");
    setToken("");
    setRole("");
    setMessage("Token removed from this browser tab.");
    setMessageIsError(false);
  }

  return (
    <details className="api-access">
      <summary className="flex cursor-pointer list-none items-center gap-2">
        <KeyRound size={16} aria-hidden="true" />
        API access{role ? ` · ${role}` : ""}
      </summary>
      <form onSubmit={validateToken} className="api-access-form flex flex-col gap-3 p-4 sm:flex-row">
        <label className="sr-only" htmlFor="api-access-token">API bearer token</label>
        <input
          id="api-access-token"
          type="password"
          autoComplete="off"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Paste a configured viewer or admin token"
          className="min-w-0 flex-1 rounded-lg px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={busy || !token.trim()}
          className="px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Checking…" : "Verify token"}
        </button>
        {role && (
          <button
            type="button"
            onClick={clearToken}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600"
          >
            <LogOut size={15} aria-hidden="true" /> Clear
          </button>
        )}
        {message && (
          <p
            role={messageIsError ? "alert" : "status"}
            className={`self-center text-xs ${messageIsError ? "text-red-700" : "text-slate-500"}`}
          >
            {message}
          </p>
        )}
      </form>
    </details>
  );
}
