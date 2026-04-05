import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SensorReading } from "../backend.d";

interface DissolvedOxygenChartProps {
  readings: SensorReading[];
}

export function DissolvedOxygenChart({ readings }: DissolvedOxygenChartProps) {
  const data = readings.map((r) => ({
    time: new Date(Number(r.timestamp) / 1_000_000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    do: Math.round(r.dissolvedOxygen * 100) / 100,
    ts: r.timestamp.toString(),
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div
        className="rounded-lg p-2.5 text-xs shadow-card"
        style={{
          background: "oklch(var(--popover))",
          border: "1px solid oklch(var(--border))",
        }}
      >
        <p className="text-muted-foreground mb-1">{label}</p>
        <span className="font-semibold" style={{ color: "#2EC4C3" }}>
          {payload[0].value} mg/L
        </span>
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.06)"
          vertical={false}
        />
        <XAxis
          dataKey="time"
          tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
          tickLine={false}
          axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          domain={[0, 14]}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="do" radius={[3, 3, 0, 0]}>
          {data.map((entry) => {
            const opacity = 0.6 + (entry.do / 14) * 0.4;
            return (
              <Cell
                key={`cell-${entry.ts}`}
                fill={`rgba(46, 196, 195, ${opacity})`}
              />
            );
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
