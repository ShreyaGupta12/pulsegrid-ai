import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bed,
  Building2,
  Clock3,
  CircleCheck,
  LoaderCircle,
  RefreshCw,
  Stethoscope,
  Users,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartCard from "@/components/common/ChartCard";
import FeedbackMessage from "@/components/common/FeedbackMessage";
import PageHeader from "@/components/common/PageHeader";
import StatusPill from "@/components/common/StatusPill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardSummary, getDashboardSummary } from "@/services/dashboard";
import AICopilot from "@/features/ai/components/AICopilot";
import { Link } from "react-router-dom";

function Metric({
  label,
  value,
  icon: Icon,
  detail,
}: {
  label: string;
  value: number;
  icon: typeof Activity;
  detail: string;
}) {
  return (
    <article className="surface-card metric-card rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-3 text-3xl font-bold tabular-nums">
            {value.toLocaleString()}
          </p>
          <p className="mt-2 text-xs text-slate-500">{detail}</p>
        </div>
        <span className="rounded-xl bg-cyan-500/10 p-3 text-cyan-300">
          <Icon aria-hidden="true" size={20} />
        </span>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getDashboardSummary(controller.signal)
      .then((nextSummary) => {
        setSummary(nextSummary);
        setLastChecked(new Date());
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load district data.",
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [reloadKey]);

  const metrics = summary ? [
    {
      label: "Patient visits today",
      value: summary.today_visits,
      icon: Users,
      detail: `${summary.emergency_visits} emergency visits today`,
    },
    {
      label: "Available beds",
      value: summary.available_beds,
      icon: Bed,
      detail: `${summary.occupied_beds} occupied of ${summary.total_beds}`,
    },
    {
      label: "Doctors present today",
      value: summary.active_doctors,
      icon: Stethoscope,
      detail: "Based on recorded attendance",
    },
    {
      label: "Facilities reporting",
      value: summary.active_health_centers,
      icon: Building2,
      detail: `${summary.health_centers} total registered facilities`,
    },
  ] : [];

  return (
    <main className="page-content mx-auto max-w-7xl">
      <AICopilot variant="hero" />
      <section className="mt-8 space-y-6">
        <PageHeader
          titleLevel={2}
          eyebrow="PulseGrid AI · District overview"
          title="District operations"
          description="A clear view of the latest recorded facility activity and capacity."
          action={
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={loading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              {loading ? "Refreshing…" : "Refresh data"}
            </button>
          }
        />

        <div className="surface-card flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            {summary ? (
              <CircleCheck size={17} className="text-emerald-600" aria-hidden="true" />
            ) : (
              <Clock3 size={17} className="text-slate-400" aria-hidden="true" />
            )}
            <span>
              {lastChecked
                ? `Data checked ${lastChecked.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
                : "Waiting for the latest district snapshot"}
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>Aggregate operational data</span>
            <span>Token-protected API</span>
          </div>
        </div>

        {summary && error && (
          <FeedbackMessage tone="error">
            {`Latest refresh failed: ${error}. Showing the last successful response.`}
          </FeedbackMessage>
        )}

        {summary ? (
          <>
            <section aria-label="District key performance indicators" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => <Metric key={metric.label} {...metric} />)}
            </section>

            <section aria-labelledby="priority-actions-heading" className="grid gap-4 md:grid-cols-3">
              <h2 id="priority-actions-heading" className="sr-only">Priority actions</h2>
              <Link to="/inventory" className="surface-card group rounded-2xl border border-slate-200 bg-white p-4 no-underline transition hover:-translate-y-0.5 hover:border-amber-300">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Inventory watch</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{summary.low_stock_items + summary.out_of_stock_items + summary.expired_items} stock alerts</p>
                    <p className="mt-1 text-sm text-slate-500">Review shortages and expiry records</p>
                  </div>
                  <ArrowUpRight size={18} className="text-slate-400 transition group-hover:text-amber-700" aria-hidden="true" />
                </div>
              </Link>
              <Link to="/facilities" className="surface-card group rounded-2xl border border-slate-200 bg-white p-4 no-underline transition hover:-translate-y-0.5 hover:border-teal-300">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Capacity watch</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{summary.available_beds.toLocaleString()} beds available</p>
                    <p className="mt-1 text-sm text-slate-500">Update facility occupancy counts</p>
                  </div>
                  <ArrowUpRight size={18} className="text-slate-400 transition group-hover:text-teal-700" aria-hidden="true" />
                </div>
              </Link>
              <Link to="/supply-chain" className="surface-card group rounded-2xl border border-slate-200 bg-white p-4 no-underline transition hover:-translate-y-0.5 hover:border-indigo-300">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Redistribution</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">Move stock where it matters</p>
                    <p className="mt-1 text-sm text-slate-500">Review and approve transfer requests</p>
                  </div>
                  <ArrowUpRight size={18} className="text-slate-400 transition group-hover:text-indigo-700" aria-hidden="true" />
                </div>
              </Link>
            </section>

            <section className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard title="Patient visits · last 7 days">
            {summary.weekly_visits.every((item) => item.visits === 0) ? (
              <p className="py-16 text-center text-sm text-slate-400">
                No visits are recorded for this period.
              </p>
            ) : (
              <div className="h-72" role="img" aria-label="Line chart of patient visits for the last seven days">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={summary.weekly_visits} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                    <CartesianGrid stroke="#e4eaf1" strokeDasharray="4 4" />
                    <XAxis
                      dataKey="day"
                      tickFormatter={(value: string) =>
                        new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { weekday: "short" })
                      }
                      stroke="#74839a"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis allowDecimals={false} stroke="#74839a" tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(value) => new Date(`${value}T00:00:00`).toLocaleDateString()}
                      contentStyle={{ background: "#fff", border: "1px solid #e4eaf1", borderRadius: 12, color: "#18283b", boxShadow: "0 8px 24px rgb(20 41 66 / 10%)" }}
                    />
                    <Line type="monotone" dataKey="visits" name="Visits" stroke="#087f79" strokeWidth={3} dot={{ r: 3, fill: "#087f79", strokeWidth: 0 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        <article className="surface-card rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
          <div className="flex items-center gap-3">
            <Bed className="text-cyan-300" aria-hidden="true" />
            <h2 className="text-xl font-semibold">Bed capacity</h2>
          </div>
          <p className="mt-6 text-4xl font-bold tabular-nums">
            {summary.total_beds === 0
              ? "—"
              : `${Math.round((summary.occupied_beds / summary.total_beds) * 100)}%`}
          </p>
          <p className="mt-1 text-sm text-slate-400">occupied across reporting facilities</p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-700" aria-label={`${summary.occupied_beds} of ${summary.total_beds} beds occupied`}>
            <div
              className="h-full rounded-full bg-cyan-400"
              style={{
                width: `${summary.total_beds ? Math.min(100, (summary.occupied_beds / summary.total_beds) * 100) : 0}%`,
              }}
            />
          </div>
          <div className="mt-4 flex justify-between text-sm">
            <span className="text-slate-400">Occupied: {summary.occupied_beds}</span>
            <span className="text-slate-400">Available: {summary.available_beds}</span>
          </div>
          <div className="mt-7 flex items-center justify-between border-t border-slate-800 pt-5">
            <span className="text-slate-400">Inventory warnings</span>
            <span className="inline-flex items-center gap-2 font-semibold text-amber-300">
              <AlertTriangle size={17} aria-hidden="true" />
              {summary.low_stock_items + summary.out_of_stock_items + summary.expired_items}
            </span>
          </div>
        </article>
      </section>

            <section className="grid gap-6 xl:grid-cols-2">
        <article className="surface-card overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-800 p-5">
            <div>
              <h2 className="text-xl font-semibold">Facility overview</h2>
              <p className="mt-1 text-sm text-slate-400">Visits, capacity, and stock warnings</p>
            </div>
            <Activity size={20} className="text-cyan-300" aria-hidden="true" />
          </div>
          {summary.facilities.length === 0 ? (
            <p className="p-6 text-sm text-slate-400">No active facilities have been added yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[580px] text-left text-sm">
                <TableHeader className="text-xs uppercase text-slate-500">
                  <TableRow>
                    <TableHead scope="col" className="px-5 py-3">Facility</TableHead>
                    <TableHead scope="col" className="px-5 py-3">Visits</TableHead>
                    <TableHead scope="col" className="px-5 py-3">Beds</TableHead>
                    <TableHead scope="col" className="px-5 py-3">Stock alerts</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.facilities.map((facility) => (
                    <TableRow key={facility.id} className="border-t border-slate-800">
                      <TableHead scope="row" className="px-5 py-4 font-medium">
                        {facility.name}
                        <span className="mt-1 block text-xs font-normal text-slate-500">
                          {facility.type.replaceAll("_", " ")} · {facility.district}
                        </span>
                      </TableHead>
                      <TableCell className="px-5 py-4 tabular-nums">{facility.total_visits}</TableCell>
                      <TableCell className="px-5 py-4 tabular-nums">
                        {facility.occupied_beds}/{facility.total_beds}
                      </TableCell>
                      <TableCell className="px-5 py-4 tabular-nums">{facility.low_stock_items}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </article>

        <article className="surface-card overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 p-5">
            <h2 className="text-xl font-semibold">Inventory alerts</h2>
            <p className="mt-1 text-sm text-slate-400">Calculated from current stock and expiry records</p>
          </div>
          {summary.inventory_alerts.length === 0 ? (
            <p className="p-6 text-sm text-slate-400">No low-stock, out-of-stock, or expiry alerts.</p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {summary.inventory_alerts.slice(0, 8).map((alert, index) => (
                <li key={`${alert.health_center}-${alert.medicine}-${index}`} className="flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{alert.medicine}</p>
                    <p className="mt-1 text-xs text-slate-400">{alert.health_center} · {alert.message}</p>
                  </div>
                  <StatusPill status={alert.status} />
                </li>
              ))}
            </ul>
          )}
        </article>
            </section>
          </>
        ) : loading ? (
          <section aria-label="District overview loading" aria-live="polite" className="space-y-4">
            <p role="status" className="flex items-center gap-2 text-sm text-slate-500">
              <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              Loading recorded facility data…
            </p>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  key={index}
                  className="surface-card h-32 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          </section>
        ) : (
          <section className="surface-card max-w-3xl rounded-2xl border border-rose-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold">District operations unavailable</h2>
            <div className="mt-4">
              <FeedbackMessage tone="error">
                {error || "Unable to load district data."}
              </FeedbackMessage>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Check that the API is running, database migrations are applied,
              and VITE_API_BASE_URL points to the backend.
            </p>
            <button
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-medium text-slate-950"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw size={16} aria-hidden="true" /> Retry dashboard
            </button>
          </section>
        )}
      </section>
    </main>
  );
}
