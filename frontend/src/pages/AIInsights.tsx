import { useEffect, useState } from "react";
import FeedbackMessage from "@/components/common/FeedbackMessage";
import LoadingState from "@/components/common/LoadingState";
import PageHeader from "@/components/common/PageHeader";
import StatusPill from "@/components/common/StatusPill";
import { DashboardSummary, getDashboardSummary } from "@/services/operations";
import AICopilot from "@/features/ai/components/AICopilot";

export default function AIInsights() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      setSummary(await getDashboardSummary());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load operational signals.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <main className="page-content space-y-6 text-slate-100">
      <PageHeader
        title="AI copilot"
        description="Explore recorded operational signals. Summaries are grounded in stored data; no forecasts are presented."
        action={
          <button type="button" onClick={() => void refresh()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50">
            Refresh
          </button>
        }
      />
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {loading ? <LoadingState label="Loading operational signals" /> : summary && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <article className="surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">Inventory records requiring review</p><p className="mt-2 text-2xl font-bold">{summary.inventory_alerts.length}</p></article>
            <article className="surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">Emergency visits today</p><p className="mt-2 text-2xl font-bold">{summary.emergency_visits}</p></article>
            <article className="surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5"><p className="text-sm text-slate-400">Bed occupancy</p><p className="mt-2 text-2xl font-bold">{summary.total_beds ? `${Math.round(summary.occupied_beds / summary.total_beds * 100)}%` : "—"}</p></article>
          </section>
          <section className="surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-xl font-semibold">Recorded inventory alerts</h2>
            {summary.inventory_alerts.length === 0 ? <p className="mt-4 text-slate-400">No low-stock, out-of-stock, or expired stock alerts were found.</p> : (
              <ul className="mt-4 divide-y divide-slate-800">
                {summary.inventory_alerts.map((alert, index) => (
                  <li key={`${alert.health_center}-${alert.medicine}-${index}`} className="flex flex-wrap items-start justify-between gap-3 py-4">
                    <div><p className="font-medium">{alert.medicine}</p><p className="mt-1 text-sm text-slate-400">{alert.health_center} · {alert.message}</p></div>
                    <StatusPill status={alert.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <AICopilot />
        </>
      )}
    </main>
  );
}
