import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const TOTAL_BEDS = 1080;
const OCCUPIED_BEDS = 842;

const data = [
  {
    name: "Occupied",
    value: OCCUPIED_BEDS,
    color: "#22d3ee",
  },
  {
    name: "Available",
    value: TOTAL_BEDS - OCCUPIED_BEDS,
    color: "#475569",
  },
];

export default function BedOccupancyChart() {
  const occupiedPercentage = Math.round(
    (OCCUPIED_BEDS / TOTAL_BEDS) * 100
  );

  return (
    <div
      className="
        rounded-3xl
        border
        border-slate-700
        bg-slate-900
        p-6
        shadow-xl
      "
    >
      <h2 className="text-3xl font-black text-white">
        Bed Occupancy
      </h2>

      <div className="relative mt-6 h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={70}
              outerRadius={110}
              stroke="#e2e8f0"
              strokeWidth={2}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
                borderRadius: "12px",
                color: "#fff",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Label */}
        <div
          className="
            pointer-events-none
            absolute
            inset-0
            flex
            flex-col
            items-center
            justify-center
          "
        >
          <span className="text-5xl font-black text-white">
            {occupiedPercentage}%
          </span>

          <span className="mt-1 text-sm text-slate-400">
            Occupied
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="text-lg text-slate-300">
                {item.name}
              </span>
            </div>

            <span className="font-semibold text-white">
              {item.value} Beds (
              {Math.round((item.value / TOTAL_BEDS) * 100)}%)
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-700 pt-4 flex items-center justify-between">
        <span className="text-slate-400">
          Total Capacity
        </span>

        <span className="font-semibold text-white">
          {TOTAL_BEDS} Beds
        </span>
      </div>
    </div>
  );
}