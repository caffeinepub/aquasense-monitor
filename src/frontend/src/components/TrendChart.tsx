import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SensorReading } from "../backend.d";

interface TrendChartProps {
  readings: SensorReading[];
}

export function TrendChart({ readings }: TrendChartProps) {
  const data = readings.map((r) => ({
    time: new Date(Number(r.timestamp) / 1_000_000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    pH: Math.round(r.ph * 100) / 100,
    Turbidity: Math.round(r.turbidity * 100) / 100,
    Temperature: Math.round(r.temperature * 100) / 100,
    "Dissolved O₂": Math.round(r.dissolvedOxygen * 100) / 100,
  }));

  const COLORS = {
    pH: "#2EC4C3",
    Turbidity: "#F0B44C",
    Temperature: "#4FA6FF",
    "Dissolved O₂": "#2FD06F",
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div
        className="rounded-lg p-3 text-xs shadow-card"
        style={{
          background: "oklch(var(--popover))",
          border: "1px solid oklch(var(--border))",
        }}
      >
        <p className="text-muted-foreground mb-2 font-medium">{label}</p>
        {payload.map((p: any) => (
          <div key={p.name} className="flex items-center gap-2 mb-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: p.color }}
            />
            <span className="text-foreground">{p.name}:</span>
            <span className="font-semibold" style={{ color: p.color }}>
              {p.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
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
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
          formatter={(value) => (
            <span style={{ color: "oklch(var(--muted-foreground))" }}>
              {value}
            </span>
          )}
        />
        {Object.entries(COLORS).map(([key, color]) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
