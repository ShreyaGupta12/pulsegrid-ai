import { useEffect, useState } from "react";
import { Building2, RefreshCw, Search } from "lucide-react";

import FeedbackMessage from "@/components/common/FeedbackMessage";
import LoadingState from "@/components/common/LoadingState";
import PageHeader from "@/components/common/PageHeader";
import StatusPill from "@/components/common/StatusPill";
import { getHealthCenters, HealthCenter, updateOccupiedBeds } from "@/services/operations";

const panelClass = "surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5";

export default function Facilities() {
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [search, setSearch] = useState("");
  const [occupancy, setOccupancy] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const facilities = await getHealthCenters();
      setCenters(facilities);
      setOccupancy((current) => {
        const next = { ...current };
        for (const center of facilities) {
          next[center.id] = String(center.occupied_beds);
        }
        return next;
      });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load facility records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function saveBeds(center: HealthCenter) {
    const value = Number(occupancy[center.id]);
    if (!Number.isInteger(value) || value < 0 || value > center.total_beds) {
      setError(`Occupied beds must be a whole number from 0 to ${center.total_beds}.`);
      setMessage("");
      return;
    }
    setSavingId(center.id);
    setError("");
    setMessage("");
    try {
      await updateOccupiedBeds(center.id, value);
      setMessage(`Bed availability updated for ${center.name}.`);
      await refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update bed availability.");
    } finally {
      setSavingId("");
    }
  }

  const visibleCenters = centers.filter((center) =>
    [center.name, center.center_code, center.type, center.district]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <main className="page-content space-y-6 text-slate-100">
      <PageHeader
        title="Facilities"
        description="Find facilities, review live bed capacity, and update occupied-bed counts."
        action={
          <button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50">
            <RefreshCw size={15} aria-hidden="true" /> Refresh
          </button>
        }
      />
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}
      <section className={panelClass}>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Facility directory</h2>
            <p className="mt-1 text-sm text-slate-400">
              {loading || (error && centers.length === 0)
                ? "Facility totals unavailable"
                : `${centers.length} registered · ${centers.filter((center) => center.is_active).length} active`}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search facilities</span>
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, code, or district"
              className="w-full py-2 pl-9 pr-3 text-sm"
            />
          </label>
        </div>
        <p className="mb-4 text-xs text-slate-500">
          Updating occupied beds requires an administrator token.
        </p>
        {loading ? <LoadingState label="Loading registered facilities" /> : error && centers.length === 0 ? null : centers.length === 0 ? (
          <div className="py-10 text-center">
            <Building2 className="mx-auto text-slate-400" size={25} aria-hidden="true" />
            <p className="mt-3 text-slate-500">No facility records are available.</p>
          </div>
        ) : visibleCenters.length === 0 ? (
          <p className="py-8 text-center text-slate-500">No facilities match “{search}”.</p>
        ) : (
          <div className="space-y-4">
            {visibleCenters.map((center) => {
              const available = Math.max(center.total_beds - center.occupied_beds, 0);
              return (
                <article key={center.id} className="surface-card rounded-xl border border-slate-800 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{center.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">{center.center_code} · {center.type.replaceAll("_", " ")} · {center.district}</p>
                    </div>
                    <StatusPill status={center.is_active ? "active" : "inactive"} />
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div><p className="text-sm text-slate-400">Total beds</p><p className="mt-1 text-lg font-semibold">{center.total_beds}</p></div>
                    <div><p className="text-sm text-slate-400">Available beds</p><p className="mt-1 text-lg font-semibold">{available}</p></div>
                    <label className="grid gap-2 text-sm">Occupied beds
                      <div className="flex gap-2">
                        <input type="number" min="0" max={center.total_beds} step="1" value={occupancy[center.id] ?? center.occupied_beds} onChange={(event) => setOccupancy((current) => ({ ...current, [center.id]: event.target.value }))} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
                        <button type="button" disabled={savingId === center.id} onClick={() => void saveBeds(center)} className="rounded-lg bg-cyan-500 px-3 py-2 font-semibold text-slate-950 disabled:opacity-50">{savingId === center.id ? "Saving…" : "Save"}</button>
                      </div>
                    </label>
                  </div>
                  {center.total_beds > 0 && <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800" role="img" aria-label={`${Math.round((center.occupied_beds / center.total_beds) * 100)} percent of beds occupied`}><div className="h-full bg-cyan-500" style={{ width: `${Math.min((center.occupied_beds / center.total_beds) * 100, 100)}%` }} /></div>}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
