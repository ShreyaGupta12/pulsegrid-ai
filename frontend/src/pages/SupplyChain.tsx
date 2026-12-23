import { FormEvent, useEffect, useMemo, useState } from "react";
import FeedbackMessage from "@/components/common/FeedbackMessage";
import LoadingState from "@/components/common/LoadingState";
import PageHeader from "@/components/common/PageHeader";
import StatusPill from "@/components/common/StatusPill";
import {
  createRedistribution,
  decideRedistribution,
  getHealthCenters,
  getInventory,
  getMedicines,
  getRedistributions,
  HealthCenter,
  InventoryRecord,
  Medicine,
  RedistributionRequest,
} from "@/services/operations";

const panelClass = "surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5";

export default function SupplyChain() {
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [requests, setRequests] = useState<RedistributionRequest[]>([]);
  const [donorId, setDonorId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [stock, facilities, catalog, redistributionRequests] =
        await Promise.all([
          getInventory(),
          getHealthCenters(),
          getMedicines(),
          getRedistributions(),
        ]);
      setInventory(stock);
      setCenters(facilities);
      setMedicines(catalog);
      setRequests(redistributionRequests);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load redistribution data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const centerNames = useMemo(
    () => new Map(centers.map((center) => [center.id, center.name])),
    [centers],
  );
  const medicineById = useMemo(
    () => new Map(medicines.map((medicine) => [medicine.id, medicine])),
    [medicines],
  );
  const inventoryById = useMemo(
    () => new Map(inventory.map((record) => [record.id, record])),
    [inventory],
  );
  const stockOptions = inventory.filter((record) => record.is_active);

  function describeStock(record: InventoryRecord) {
    const medicine = medicineById.get(record.medicine_id)?.name ?? "Medicine";
    const facility = centerNames.get(record.health_center_id) ?? "Facility";
    return `${facility} — ${medicine} (${record.current_stock} available)`;
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !donorId ||
      !recipientId ||
      donorId === recipientId ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      setError("Choose two different stock records and enter a positive whole-number quantity.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await createRedistribution(donorId, recipientId, Number(quantity));
      setQuantity("");
      setMessage("Transfer request submitted for administrator review.");
      await refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create redistribution request.");
    } finally {
      setBusy(false);
    }
  }

  async function decide(requestId: string, decision: "approve" | "reject") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await decideRedistribution(requestId, decision, (decisionNotes[requestId] ?? "").trim());
      setDecisionNotes((current) => ({ ...current, [requestId]: "" }));
      setMessage(`Transfer request ${decision === "approve" ? "approved" : "rejected"}.`);
      await refresh();
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Could not update request.");
    } finally {
      setBusy(false);
    }
  }

  const pendingCount = requests.filter((request) => request.status === "PENDING").length;

  return (
    <main className="page-content space-y-6 text-slate-100">
      <PageHeader
        title="Medicine redistribution"
        description="Review facility-to-facility requests. Inventory changes only after an administrator approves a transfer."
      />

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className={panelClass}><p className="text-sm text-slate-400">Transfer requests</p><p className="mt-2 text-2xl font-bold">{loading || (error && requests.length === 0) ? "—" : requests.length}</p></div>
        <div className={panelClass}><p className="text-sm text-slate-400">Awaiting approval</p><p className="mt-2 text-2xl font-bold">{loading || (error && requests.length === 0) ? "—" : pendingCount}</p></div>
      </section>

      <section className={panelClass}>
        <h2 className="text-xl font-semibold">Propose a transfer</h2>
        <p className="mt-1 text-sm text-slate-400">Requests are checked against medicine, facility, stock, and expiry rules when reviewed. No recommendation confidence score is available.</p>
        <form onSubmit={submitRequest} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">Donor stock
            <select required value={donorId} onChange={(event) => setDonorId(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              <option value="">Select donor</option>
              {stockOptions.map((record) => <option key={record.id} value={record.id}>{describeStock(record)}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm">Recipient stock
            <select required value={recipientId} onChange={(event) => setRecipientId(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              <option value="">Select recipient</option>
              {stockOptions.filter((record) => record.id !== donorId).map((record) => <option key={record.id} value={record.id}>{describeStock(record)}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm">Quantity
            <input type="number" min="1" step="1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <button disabled={busy || stockOptions.length < 2} className="self-end rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">{busy ? "Submitting…" : "Submit for approval"}</button>
        </form>
        <p className="mt-3 text-xs text-slate-500">Creating, approving, and rejecting requests requires an administrator token.</p>
      </section>

      <section className={panelClass}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Transfer request history</h2>
          <button type="button" onClick={() => void refresh()} className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800">Refresh</button>
        </div>
        {loading ? <LoadingState label="Loading redistribution requests" /> : error && requests.length === 0 ? null : requests.length === 0 ? (
          <p className="py-8 text-center text-slate-500">No redistribution requests have been recorded.</p>
        ) : (
          <div className="space-y-3">
            {requests.map((request) => {
              const donor = inventoryById.get(request.donor_inventory_id);
              const recipient = inventoryById.get(request.recipient_inventory_id);
              const sameMedicine = donor && recipient && donor.medicine_id === recipient.medicine_id;
              return (
                <article key={request.id} className="surface-card rounded-xl border border-slate-800 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                      <div className="min-w-0 rounded-lg bg-slate-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Source facility</p>
                        <p className="mt-1 break-words font-medium">{donor ? describeStock(donor) : request.donor_inventory_id}</p>
                      </div>
                      <p className="text-center text-slate-500" aria-label="transfers to">→</p>
                      <div className="min-w-0 rounded-lg bg-slate-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Destination facility</p>
                        <p className="mt-1 break-words font-medium">{recipient ? describeStock(recipient) : request.recipient_inventory_id}</p>
                      </div>
                    </div>
                    <StatusPill status={request.status} />
                  </div>
                  <p className="mt-3 text-sm text-slate-500">Requested quantity: <span className="font-semibold tabular-nums text-slate-800">{request.quantity}</span> · Requested {new Date(request.created_at).toLocaleString()}</p>
                  {request.decision_note && <p className="mt-1 text-sm text-slate-400">Decision note: {request.decision_note}</p>}
                  {request.status === "PENDING" && (
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                      <label className="sr-only" htmlFor={`note-${request.id}`}>Decision note</label>
                      <input id={`note-${request.id}`} value={decisionNotes[request.id] ?? ""} onChange={(event) => setDecisionNotes((current) => ({ ...current, [request.id]: event.target.value }))} maxLength={500} placeholder="Optional decision note" className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm" />
                      <button type="button" disabled={busy || !sameMedicine} onClick={() => void decide(request.id, "approve")} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold disabled:opacity-50">Approve</button>
                      <button type="button" disabled={busy} onClick={() => void decide(request.id, "reject")} className="rounded-lg border border-red-700 px-4 py-2 text-sm font-semibold text-red-200 disabled:opacity-50">Reject</button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <p className="text-xs text-slate-500">
        Approval rechecks donor safety stock, recipient capacity, expiry, active status, and district/medicine compatibility on the server.
      </p>
    </main>
  );
}
