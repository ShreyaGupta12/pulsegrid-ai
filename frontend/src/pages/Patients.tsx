import { FormEvent, useEffect, useState } from "react";
import FeedbackMessage from "@/components/common/FeedbackMessage";
import LoadingState from "@/components/common/LoadingState";
import PageHeader from "@/components/common/PageHeader";
import {
  createPatientVisit,
  DashboardSummary,
  DepartmentVisitCount,
  getHealthCenters,
  getDashboardSummary,
  getDepartmentVisitCounts,
  HealthCenter,
} from "@/services/operations";

const panelClass = "surface-card rounded-2xl border border-slate-800 bg-slate-900 p-5";

function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function Patients() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [departments, setDepartments] = useState<DepartmentVisitCount[]>([]);
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [facilityId, setFacilityId] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER">("OTHER");
  const [visitDate, setVisitDate] = useState(todayIsoDate);
  const [department, setDepartment] = useState("GENERAL");
  const [diagnosis, setDiagnosis] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [isEmergency, setIsEmergency] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const [dashboardSummary, departmentCounts, facilities] = await Promise.all([
        getDashboardSummary(),
        getDepartmentVisitCounts(),
        getHealthCenters(),
      ]);
      setSummary(dashboardSummary);
      setDepartments(departmentCounts);
      setCenters(facilities);
      setFacilityId((current) => current || facilities[0]?.id || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load patient visit analytics.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const maxDepartmentVisits = Math.max(...departments.map((item) => item.count), 1);

  async function submitVisit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const patientAge = Number(age);
    if (
      !facilityId ||
      !Number.isInteger(patientAge) ||
      patientAge < 0 ||
      patientAge > 120 ||
      !diagnosis.trim() ||
      !doctorName.trim()
    ) {
      setError("Choose a facility, enter an age from 0 to 120, and complete the clinician and diagnosis fields.");
      return;
    }
    setSaving(true);
    try {
      await createPatientVisit({
        health_center_id: facilityId,
        patient_age: patientAge,
        patient_gender: gender,
        visit_date: visitDate,
        department,
        diagnosis: diagnosis.trim(),
        doctor_name: doctorName.trim(),
        consultation_time_minutes: 15,
        follow_up_required: false,
        is_emergency: isEmergency,
      });
      setAge("");
      setDiagnosis("");
      setDoctorName("");
      setIsEmergency(false);
      setMessage("Patient visit recorded. Only aggregate results are shown on this page.");
      await refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not record patient visit.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-content space-y-6 text-slate-100">
      <PageHeader
        title="Patient visit analytics"
        description="Aggregated operational counts only. This page never displays individual patient records."
        action={
          <button type="button" onClick={() => void refresh()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50">
            Refresh
          </button>
        }
      />
      {error && <FeedbackMessage tone="error">{error}</FeedbackMessage>}
      {message && <FeedbackMessage tone="success">{message}</FeedbackMessage>}
      {loading ? <LoadingState label="Loading aggregate patient visit analytics" /> : summary && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className={panelClass}><p className="text-sm text-slate-400">All recorded visits</p><p className="mt-2 text-2xl font-bold">{summary.total_patient_visits.toLocaleString()}</p></div>
            <div className={panelClass}><p className="text-sm text-slate-400">Visits today</p><p className="mt-2 text-2xl font-bold">{summary.today_visits.toLocaleString()}</p></div>
            <div className={panelClass}><p className="text-sm text-slate-400">Emergency visits today</p><p className="mt-2 text-2xl font-bold">{summary.emergency_visits.toLocaleString()}</p></div>
            <div className={panelClass}><p className="text-sm text-slate-400">Reporting facilities</p><p className="mt-2 text-2xl font-bold">{summary.active_health_centers.toLocaleString()}</p></div>
          </section>
          <section className={panelClass}>
            <h2 className="text-xl font-semibold">Department visits</h2>
            <p className="mt-1 text-sm text-slate-400">Counts reflect available recorded data; no forecasting is applied.</p>
            {departments.length === 0 ? <p className="mt-4 text-slate-400">No department visits have been recorded.</p> : (
              <div className="mt-5 space-y-4">
                {departments.map((item) => (
                  <div key={item.department} className="grid grid-cols-[minmax(7rem,1fr)_3fr_3rem] items-center gap-3 text-sm">
                    <span>{item.department.replaceAll("_", " ")}</span>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-800" aria-hidden="true"><div className="h-full rounded-full bg-cyan-500" style={{ width: `${(item.count / maxDepartmentVisits) * 100}%` }} /></div>
                    <span className="text-right tabular-nums">{item.count}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className={panelClass}>
            <h2 className="text-xl font-semibold">Recorded visits by day</h2>
            {summary.weekly_visits.length === 0 ? <p className="mt-3 text-slate-400">No visits are available for this period.</p> : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {summary.weekly_visits.map((item) => <div key={item.day} className="rounded-xl border border-slate-800 p-4"><p className="text-sm text-slate-400">{item.day}</p><p className="mt-1 text-xl font-semibold">{item.visits.toLocaleString()}</p></div>)}
              </div>
            )}
          </section>
          <details className={panelClass}>
            <summary className="cursor-pointer text-xl font-semibold">Record a patient visit</summary>
            <p className="mt-2 text-sm text-slate-400">Recording visits requires an administrator token. Do not enter patient names or direct identifiers; submitted records are protected by the API and are not displayed on this page.</p>
            <form onSubmit={submitVisit} className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">Facility
                <select required value={facilityId} onChange={(event) => setFacilityId(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
                  {centers.filter((center) => center.is_active).map((center) => <option key={center.id} value={center.id}>{center.name}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm">Visit date
                <input type="date" required value={visitDate} onChange={(event) => setVisitDate(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
              </label>
              <label className="grid gap-2 text-sm">Age
                <input type="number" min="0" max="120" step="1" required value={age} onChange={(event) => setAge(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
              </label>
              <label className="grid gap-2 text-sm">Gender
                <select value={gender} onChange={(event) => setGender(event.target.value as typeof gender)} className="rounded-lg border border-slate-700 bg-slate-950 p-2"><option value="OTHER">Other / not specified</option><option value="FEMALE">Female</option><option value="MALE">Male</option></select>
              </label>
              <label className="grid gap-2 text-sm">Department
                <select value={department} onChange={(event) => setDepartment(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2">
                  {["GENERAL", "PEDIATRICS", "GYNECOLOGY", "ORTHOPEDICS", "CARDIOLOGY", "DERMATOLOGY", "ENT", "OPHTHALMOLOGY", "DENTAL", "EMERGENCY"].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm">Clinician
                <input required maxLength={150} value={doctorName} onChange={(event) => setDoctorName(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
              </label>
              <label className="grid gap-2 text-sm md:col-span-2">Diagnosis
                <input required maxLength={255} value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 p-2" />
              </label>
              <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={isEmergency} onChange={(event) => setIsEmergency(event.target.checked)} /> Emergency visit</label>
              <button disabled={saving || centers.length === 0} className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50 md:col-span-2">{saving ? "Saving…" : "Record visit"}</button>
            </form>
          </details>
        </>
      )}
    </main>
  );
}
