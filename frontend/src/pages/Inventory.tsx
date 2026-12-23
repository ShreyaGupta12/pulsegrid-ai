import { FormEvent, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import FeedbackMessage from "@/components/common/FeedbackMessage";
import LoadingState from "@/components/common/LoadingState";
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
import {
  getHealthCenters,
  getInventory,
  getMedicines,
  createInventoryRecord,
  HealthCenter,
  InventoryRecord,
  Medicine,
  recordStockMovement,
  StockMovement,
  getStockMovements,
} from "@/services/operations";

const panelClass = "surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5";

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [movementType, setMovementType] = useState<"RECEIPT" | "ISSUE">("RECEIPT");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [newCenterId, setNewCenterId] = useState("");
  const [newMedicineId, setNewMedicineId] = useState("");
  const [openingStock, setOpeningStock] = useState("0");
  const [minimumStock, setMinimumStock] = useState("0");
  const [maximumStock, setMaximumStock] = useState("100");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [expiryDate, setExpiryDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [movementLoading, setMovementLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [movementError, setMovementError] = useState("");
  const [message, setMessage] = useState("");
  const [movementRefreshKey, setMovementRefreshKey] = useState(0);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [inventoryRecords, healthCenters, medicineCatalog] =
        await Promise.all([getInventory(), getHealthCenters(), getMedicines()]);
      setInventory(inventoryRecords);
      setCenters(healthCenters);
      setMedicines(medicineCatalog);
      setNewCenterId((current) => current || healthCenters[0]?.id || "");
      setNewMedicineId((current) => current || medicineCatalog[0]?.id || "");
      setSelectedId((current) =>
        inventoryRecords.some((record) => record.id === current)
          ? current
          : inventoryRecords[0]?.id ?? "",
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load inventory.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setMovements([]);
      return;
    }
    let isCurrent = true;
    setMovementLoading(true);
    setMovementError("");
    getStockMovements(selectedId)
      .then((records) => {
        if (isCurrent) setMovements(records);
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setMovementError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the stock movement history.",
          );
        }
      })
      .finally(() => {
        if (isCurrent) setMovementLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [selectedId, movementRefreshKey]);

  const centerNames = useMemo(
    () => new Map(centers.map((center) => [center.id, center.name])),
    [centers],
  );
  const medicineNames = useMemo(
    () => new Map(medicines.map((medicine) => [medicine.id, `${medicine.name} (${medicine.unit})`])),
    [medicines],
  );
  const selected = inventory.find((record) => record.id === selectedId);

  async function submitMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      setError("Select a stock record and enter a positive whole-number quantity.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await recordStockMovement(selected.id, movementType, Number(quantity), notes.trim());
      setQuantity("");
      setNotes("");
      setMessage(`${movementType === "RECEIPT" ? "Stock receipt" : "Stock issue"} recorded.`);
      await refresh();
      setMovementRefreshKey((key) => key + 1);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Stock movement failed.");
    } finally {
      setBusy(false);
    }
  }

  async function submitInventoryRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = Number(openingStock);
    const minimum = Number(minimumStock);
    const maximum = Number(maximumStock);
    const reorder = Number(reorderLevel);
    if (
      !newCenterId ||
      !newMedicineId ||
      ![current, minimum, maximum, reorder].every(Number.isInteger) ||
      current < 0 ||
      minimum < 0 ||
      maximum <= 0 ||
      reorder < 0 ||
      minimum > maximum ||
      current > maximum
    ) {
      setError("Enter valid whole-number stock thresholds. Current stock and minimum stock must not exceed maximum stock.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await createInventoryRecord({
        health_center_id: newCenterId,
        medicine_id: newMedicineId,
        current_stock: current,
        minimum_stock: minimum,
        maximum_stock: maximum,
        reorder_level: reorder,
        expiry_date: expiryDate || null,
        is_active: true,
      });
      setOpeningStock("0");
      setExpiryDate("");
      setMessage("Inventory record added.");
      await refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create inventory record.");
    } finally {
      setBusy(false);
    }
  }

  const lowStockCount = inventory.filter((record) =>
    ["LOW", "OUT_OF_STOCK"].includes(record.status),
  ).length;
  const expiredCount = inventory.filter((record) => record.status === "EXPIRED").length;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isExpiringSoon = (record: InventoryRecord) => {
    if (!record.expiry_date || record.status === "EXPIRED") return false;
    const expiry = new Date(`${record.expiry_date}T00:00:00`);
    const daysUntilExpiry = (expiry.getTime() - today.getTime()) / 86_400_000;
    return daysUntilExpiry >= 0 && daysUntilExpiry <= 30;
  };
  const expiringSoonCount = inventory.filter(isExpiringSoon).length;
  const filteredInventory = inventory.filter((record) =>
    [
      centerNames.get(record.health_center_id),
      medicineNames.get(record.medicine_id),
      record.status,
      record.expiry_date,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <main className="page-content space-y-6 text-slate-100">
      <PageHeader
        title="Medicine inventory"
        description="Review recorded stock, expiry dates, and the audit trail for stock movements."
      />

      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Inventory summary">
        <div className={panelClass}><p className="text-sm text-slate-400">Active stock records</p><p className="mt-2 text-2xl font-bold">{loading || (error && inventory.length === 0) ? "—" : inventory.filter((record) => record.is_active).length}</p></div>
        <div className={panelClass}><p className="text-sm text-slate-400">Low or out of stock</p><p className="mt-2 text-2xl font-bold">{loading || (error && inventory.length === 0) ? "—" : lowStockCount}</p></div>
        <div className={panelClass}><p className="text-sm text-slate-400">Expired records</p><p className="mt-2 text-2xl font-bold">{loading || (error && inventory.length === 0) ? "—" : expiredCount}</p></div>
        <div className={panelClass}><p className="text-sm text-slate-400">Expiring within 30 days</p><p className="mt-2 text-2xl font-bold">{loading || (error && inventory.length === 0) ? "—" : expiringSoonCount}</p></div>
      </section>

      <section className={`${panelClass} overflow-x-auto`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Facility stock</h2>
            <p className="mt-1 text-sm text-slate-400">{filteredInventory.length} matching records</p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <label className="relative block min-w-0 flex-1 sm:w-64">
              <span className="sr-only">Search inventory</span>
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stock" className="w-full py-2 pl-9 pr-3 text-sm" />
            </label>
            <button type="button" onClick={() => void refresh()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50">Refresh</button>
          </div>
        </div>
        {loading ? <LoadingState label="Loading inventory records" /> : error && inventory.length === 0 ? null : inventory.length === 0 ? (
          <p className="py-8 text-center text-slate-500">No inventory records are available.</p>
        ) : filteredInventory.length === 0 ? (
          <p className="py-8 text-center text-slate-500">No stock records match “{search}”.</p>
        ) : (
          <Table className="min-w-[760px] text-left text-sm">
            <TableHeader className="text-slate-400">
              <TableRow>
                <TableHead scope="col">Facility</TableHead>
                <TableHead scope="col">Medicine</TableHead>
                <TableHead scope="col">Current stock</TableHead>
                <TableHead scope="col">Reorder level</TableHead>
                <TableHead scope="col">Expiry</TableHead>
                <TableHead scope="col">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{centerNames.get(record.health_center_id) ?? record.health_center_id.slice(0, 8)}</TableCell>
                  <TableCell>{medicineNames.get(record.medicine_id) ?? record.medicine_id.slice(0, 8)}</TableCell>
                  <TableCell className="font-semibold tabular-nums">{record.current_stock}</TableCell>
                  <TableCell>{record.reorder_level}</TableCell>
                  <TableCell>{record.expiry_date ?? "Not recorded"}</TableCell>
                  <TableCell>
                    <StatusPill
                      status={isExpiringSoon(record) ? "expiring soon" : record.status}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section className={`${panelClass} overflow-x-auto`}>
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Stock movement history</h2>
          <p className="mt-1 text-sm text-slate-400">
            {selected ? `${centerNames.get(selected.health_center_id) ?? "Facility"} · ${medicineNames.get(selected.medicine_id) ?? "Medicine"}` : "Select a stock record to view its audit trail."}
          </p>
        </div>
        {movementError ? (
          <FeedbackMessage tone="error">{movementError}</FeedbackMessage>
        ) : movementLoading ? (
          <LoadingState label="Loading stock movement history" lines={2} />
        ) : movements.length === 0 ? (
          <p className="py-6 text-center text-slate-500">No stock movements have been recorded for this item.</p>
        ) : (
          <Table className="min-w-[620px] text-left text-sm">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Date</TableHead>
                <TableHead scope="col">Movement</TableHead>
                <TableHead scope="col">Quantity</TableHead>
                <TableHead scope="col">Recorded by</TableHead>
                <TableHead scope="col">Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell>{new Date(movement.created_at).toLocaleString()}</TableCell>
                  <TableCell><StatusPill status={movement.movement_type} /></TableCell>
                  <TableCell className="tabular-nums">{movement.quantity}</TableCell>
                  <TableCell>{movement.actor}</TableCell>
                  <TableCell>{movement.notes || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section className={panelClass}>
        <h2 className="text-xl font-semibold">Record stock movement</h2>
        <p className="mt-1 text-sm text-slate-400">Every accepted receipt or issue is recorded in the stock movement audit trail. Recording movements requires an administrator token.</p>
        <form onSubmit={submitMovement} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">Stock record
            <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} required className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              {inventory.map((record) => <option key={record.id} value={record.id}>{centerNames.get(record.health_center_id) ?? "Facility"} — {medicineNames.get(record.medicine_id) ?? "Medicine"}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm">Movement
            <select value={movementType} onChange={(event) => setMovementType(event.target.value as "RECEIPT" | "ISSUE")} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              <option value="RECEIPT">Receive stock</option><option value="ISSUE">Issue stock</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm">Quantity
            <input type="number" min="1" step="1" required value={quantity} onChange={(event) => setQuantity(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Note (optional)
            <input maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <button disabled={busy || !selected} className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50 md:col-span-2">{busy ? "Saving…" : "Record movement"}</button>
        </form>
      </section>
      <details className={panelClass}>
        <summary className="cursor-pointer text-xl font-semibold">Add a facility stock record</summary>
        <p className="mt-2 text-sm text-slate-400">Opening stock is written to the stock movement audit trail. Requires an administrator token.</p>
        <form onSubmit={submitInventoryRecord} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">Facility
            <select required value={newCenterId} onChange={(event) => setNewCenterId(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              {centers.filter((center) => center.is_active).map((center) => <option key={center.id} value={center.id}>{center.name}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm">Medicine
            <select required value={newMedicineId} onChange={(event) => setNewMedicineId(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              {medicines.filter((medicine) => medicine.is_active).map((medicine) => <option key={medicine.id} value={medicine.id}>{medicine.name} · {medicine.unit}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm">Opening stock
            <input type="number" min="0" step="1" required value={openingStock} onChange={(event) => setOpeningStock(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Minimum stock
            <input type="number" min="0" step="1" required value={minimumStock} onChange={(event) => setMinimumStock(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Maximum stock
            <input type="number" min="1" step="1" required value={maximumStock} onChange={(event) => setMaximumStock(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Reorder level
            <input type="number" min="0" step="1" required value={reorderLevel} onChange={(event) => setReorderLevel(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm md:col-span-2">Expiry date (optional)
            <input type="date" value={expiryDate} onChange={(event) => setExpiryDate(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <button disabled={busy || centers.length === 0 || medicines.length === 0} className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50 md:col-span-2">{busy ? "Saving…" : "Add stock record"}</button>
        </form>
      </details>
    </main>
  );
}
