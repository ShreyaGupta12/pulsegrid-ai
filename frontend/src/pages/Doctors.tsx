import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createAttendance,
  DoctorAttendance,
  getAttendance,
  getHealthCenters,
  HealthCenter,
} from "@/services/operations";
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

const panelClass = "surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5";

function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function Doctors() {
  const [attendance, setAttendance] = useState<DoctorAttendance[]>([]);
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [healthCenterId, setHealthCenterId] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [status, setStatus] = useState("PRESENT");
  const [patientsSeen, setPatientsSeen] = useState("0");
  const [attendanceDate, setAttendanceDate] = useState(todayIsoDate);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [records, facilities] = await Promise.all([getAttendance(), getHealthCenters()]);
      setAttendance(records);
      setCenters(facilities);
      setHealthCenterId((current) => current || facilities[0]?.id || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load attendance records.");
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
  const todaysRecords = attendance.filter((record) => record.attendance_date === todayIsoDate());
  const presentToday = todaysRecords.filter((record) => record.status === "PRESENT" || record.status === "LATE").length;

  async function submitAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const patientCount = Number(patientsSeen);
    if (
      !healthCenterId ||
      !doctorName.trim() ||
      !specialization.trim() ||
      !Number.isInteger(patientCount) ||
      patientCount < 0
    ) {
      setError("Choose a facility, enter the doctor's name and specialization, and provide a non-negative whole-number patient count.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await createAttendance({
        health_center_id: healthCenterId,
        doctor_name: doctorName.trim(),
        specialization: specialization.trim(),
        attendance_date: attendanceDate,
        status,
        check_in_time: null,
        check_out_time: null,
        patients_seen: patientCount,
        remarks: null,
      });
      setDoctorName("");
      setSpecialization("");
      setMessage("Attendance record saved.");
      await refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not save attendance.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-content space-y-6 text-slate-100">
      <PageHeader
        title="Doctor attendance"
        description="Review recorded attendance and facility-level availability. Recording attendance requires an administrator token."
        action={
          <button type="button" onClick={() => void refresh()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50">
            Refresh
          </button>
        }
      />
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}
      {loading ? <LoadingState label="Loading doctor attendance summaries" lines={2} /> : !(error && attendance.length === 0 && centers.length === 0) && (
        <section className="grid gap-4 sm:grid-cols-3">
          <div className={panelClass}><p className="text-sm text-slate-400">Attendance records</p><p className="mt-2 text-2xl font-bold">{attendance.length}</p></div>
          <div className={panelClass}><p className="text-sm text-slate-400">Recorded for today</p><p className="mt-2 text-2xl font-bold">{todaysRecords.length}</p></div>
          <div className={panelClass}><p className="text-sm text-slate-400">Present or late today</p><p className="mt-2 text-2xl font-bold">{presentToday}</p></div>
        </section>
      )}
      <section className={panelClass}>
        <h2 className="text-xl font-semibold">Record attendance</h2>
        <form onSubmit={submitAttendance} className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">Facility
            <select required value={healthCenterId} onChange={(event) => setHealthCenterId(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              {centers.filter((center) => center.is_active).map((center) => <option key={center.id} value={center.id}>{center.name}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm">Attendance date
            <input type="date" required value={attendanceDate} onChange={(event) => setAttendanceDate(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Doctor name
            <input required maxLength={150} value={doctorName} onChange={(event) => setDoctorName(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Specialization
            <input required maxLength={100} value={specialization} onChange={(event) => setSpecialization(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <label className="grid gap-2 text-sm">Status
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
              <option value="PRESENT">Present</option><option value="LATE">Late</option><option value="ABSENT">Absent</option><option value="ON_LEAVE">On leave</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm">Patients seen
            <input type="number" min="0" step="1" required value={patientsSeen} onChange={(event) => setPatientsSeen(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
          </label>
          <button disabled={busy || centers.length === 0} className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50 md:col-span-2">{busy ? "Saving…" : "Save attendance"}</button>
        </form>
      </section>
      <section className={`${panelClass} overflow-x-auto`}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Attendance history</h2>
        </div>
        {loading ? <LoadingState label="Loading doctor attendance" /> : error && attendance.length === 0 ? null : attendance.length === 0 ? <p className="py-8 text-center text-slate-500">No attendance records have been recorded.</p> : (
          <Table className="min-w-[700px] text-left text-sm">
            <TableHeader><TableRow><TableHead scope="col">Date</TableHead><TableHead scope="col">Doctor</TableHead><TableHead scope="col">Specialization</TableHead><TableHead scope="col">Facility</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col">Patients seen</TableHead></TableRow></TableHeader>
            <TableBody>
              {attendance.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{record.attendance_date}</TableCell>
                  <TableCell className="font-medium">{record.doctor_name}</TableCell>
                  <TableCell>{record.specialization}</TableCell>
                  <TableCell>{centerNames.get(record.health_center_id) ?? "Unknown facility"}</TableCell>
                  <TableCell><StatusPill status={record.status} /></TableCell>
                  <TableCell className="tabular-nums">{record.patients_seen}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </main>
  );
}
