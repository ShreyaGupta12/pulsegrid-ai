import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Bed,
  Users,
  Stethoscope,
  Pill,
  Activity,
  ArrowUpRight,
} from "lucide-react";

import DashboardCard from "@/components/common/DashboardCard";

type Facility = {
  id: number;
  name: string;
  location: string;
  status: "Healthy" | "Warning" | "Critical";
  beds: number;
  doctors: number;
  medicines: number;
  patients: number;
  score: number;
};

const facilities: Facility[] = [
  {
    id: 1,
    name: "District Hospital",
    location: "Jodhpur City",
    status: "Healthy",
    beds: 214,
    doctors: 74,
    medicines: 96,
    patients: 624,
    score: 96,
  },
  {
    id: 2,
    name: "CHC-04",
    location: "Osian",
    status: "Warning",
    beds: 48,
    doctors: 12,
    medicines: 78,
    patients: 182,
    score: 82,
  },
  {
    id: 3,
    name: "PHC-08",
    location: "Luni",
    status: "Critical",
    beds: 8,
    doctors: 3,
    medicines: 42,
    patients: 144,
    score: 61,
  },
  {
    id: 4,
    name: "PHC-12",
    location: "Bhopalgarh",
    status: "Healthy",
    beds: 18,
    doctors: 6,
    medicines: 91,
    patients: 81,
    score: 93,
  },
  {
    id: 5,
    name: "CHC-09",
    location: "Bilara",
    status: "Healthy",
    beds: 54,
    doctors: 18,
    medicines: 97,
    patients: 214,
    score: 95,
  },
];

function statusBadge(status: Facility["status"]) {
  switch (status) {
    case "Healthy":
      return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";

    case "Warning":
      return "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30";

    default:
      return "bg-red-500/20 text-red-400 border border-red-500/30";
  }
}

function scoreColor(score: number) {
  if (score >= 90) return "text-emerald-400";
  if (score >= 75) return "text-yellow-400";
  return "text-red-400";
}

export default function FacilityTable() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return facilities.filter(
      (facility) =>
        facility.name.toLowerCase().includes(search.toLowerCase()) ||
        facility.location.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  return (
    <DashboardCard
      title="Facility Operations"
      subtitle="Live monitoring across district healthcare facilities"
    >
      <div className="space-y-6">

        <div className="relative">

          <Search
            size={18}
            className="absolute left-4 top-3.5 text-slate-500"
          />

          <input
            placeholder="Search facility..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full
              rounded-xl
              border
              border-slate-700
              bg-slate-900
              py-3
              pl-11
              pr-4
              text-white
              outline-none
              transition
              focus:border-cyan-500
            "
          />

        </div>

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>

              <tr className="border-b border-slate-800 text-sm text-slate-400">

                <th className="pb-4 text-left">Facility</th>
                <th className="pb-4 text-left">Status</th>
                <th className="pb-4 text-center">Beds</th>
                <th className="pb-4 text-center">Doctors</th>
                <th className="pb-4 text-center">Medicine</th>
                <th className="pb-4 text-center">Patients</th>
                <th className="pb-4 text-center">AI Score</th>
                <th className="pb-4 text-right">Action</th>

              </tr>

            </thead>

            <tbody>

              {filtered.map((facility) => (

                <motion.tr
                  key={facility.id}
                  whileHover={{
                    scale: 1.01,
                    backgroundColor: "rgba(15,23,42,.55)",
                  }}
                  transition={{ duration: 0.2 }}
                  className="border-b border-slate-900"
                >

                  <td className="py-5">

                    <div className="font-semibold text-white">
                      {facility.name}
                    </div>

                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">

                      <MapPin size={13} />

                      {facility.location}

                    </div>

                  </td>

                  <td>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(
                        facility.status
                      )}`}
                    >
                      {facility.status}
                    </span>

                  </td>

                  <td className="text-center">

                    <div className="flex flex-col items-center gap-2">

                      <div className="flex items-center gap-2">

                        <Bed size={15} />

                        {facility.beds}

                      </div>

                      <div className="h-2 w-24 rounded-full bg-slate-800">

                        <div
                          className="h-2 rounded-full bg-cyan-500"
                          style={{
                            width: `${Math.min(facility.beds / 220 * 100, 100)}%`,
                          }}
                        />

                      </div>

                    </div>

                  </td>

                  <td className="text-center">

                    <div className="flex flex-col items-center gap-2">

                      <div className="flex items-center gap-2">

                        <Stethoscope size={15} />

                        {facility.doctors}

                      </div>

                      <div className="h-2 w-20 rounded-full bg-slate-800">

                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{
                            width: `${facility.doctors * 4}%`,
                          }}
                        />

                      </div>

                    </div>

                  </td>

                  <td className="text-center">

                    <div className="flex flex-col items-center gap-2">

                      <div className="flex items-center gap-2">

                        <Pill size={15} />

                        {facility.medicines}%

                      </div>

                      <div className="h-2 w-24 rounded-full bg-slate-800">

                        <div
                          className="h-2 rounded-full bg-violet-500"
                          style={{
                            width: `${facility.medicines}%`,
                          }}
                        />

                      </div>

                    </div>

                  </td>

                  <td className="text-center">

                    <div className="flex items-center justify-center gap-2">

                      <Users size={15} />

                      {facility.patients}

                    </div>

                  </td>

                  <td className="text-center">

                    <div className="flex flex-col items-center">

                      <Activity
                        size={18}
                        className={scoreColor(facility.score)}
                      />

                      <span
                        className={`mt-1 text-lg font-bold ${scoreColor(
                          facility.score
                        )}`}
                      >
                        {facility.score}
                      </span>

                    </div>

                  </td>

                  <td className="text-right">

                    <button
                      className="
                        inline-flex
                        items-center
                        gap-2
                        rounded-xl
                        bg-cyan-500/15
                        px-4
                        py-2
                        text-sm
                        font-medium
                        text-cyan-300
                        transition
                        hover:bg-cyan-500/25
                      "
                    >
                      Open Dashboard

                      <ArrowUpRight size={16} />

                    </button>

                  </td>

                </motion.tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>
    </DashboardCard>
  );
}