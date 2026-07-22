import {
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

type SparklineProps = {
  data: number[];
  color: string;
};

export default function Sparkline({
  data,
  color,
}: SparklineProps) {
  const chartData = data.map((value, index) => ({
    index,
    value,
  }));

  const gradientId = `spark-${color.replace("#", "")}`;

  return (
    <div className="h-14 w-full">

      <ResponsiveContainer
        width="100%"
        height="100%"
      >
        <AreaChart
          data={chartData}
          margin={{
            top: 2,
            right: 0,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>

            <linearGradient
              id={gradientId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor={color}
                stopOpacity={0.45}
              />

              <stop
                offset="95%"
                stopColor={color}
                stopOpacity={0}
              />

            </linearGradient>

          </defs>

          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={3}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={false}
            isAnimationActive
          />

        </AreaChart>
      </ResponsiveContainer>

    </div>
  );
}
