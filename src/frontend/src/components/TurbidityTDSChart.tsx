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

interface TurbidityTDSChartProps {
  readings: SensorReading[];
}

export function TurbidityTDSChart({ readings }: TurbidityTDSChartProps) {
  const data = readings.map((r) => ({
    time: new Date(Number(r.timestamp) / 1_000_000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    Turbidity: Math.round(r.turbidity * 100) / 100,
    TDS: Math.round(r.tds * 10) / 10,
  }));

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
              {p.name === "Turbidity" ? " NTU" : " mg/L"}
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
        margin={{ top: 5, right: 16, left: -10, bottom: 5 }}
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
          yAxisId="left"
          tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          label={{
            value: "NTU",
            angle: -90,
            position: "insideLeft",
            offset: 14,
            style: { fill: "#F0B44C", fontSize: 9 },
          }}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fill: "oklch(var(--muted-foreground))", fontSize: 10 }}
          tickLine={false}
          axisLine={false}
          label={{
            value: "mg/L",
            angle: 90,
            position: "insideRight",
            offset: 14,
            style: { fill: "#A78BFA", fontSize: 9 },
          }}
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
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="Turbidity"
          stroke="#F0B44C"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: "#F0B44C" }}
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="TDS"
          stroke="#A78BFA"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: "#A78BFA" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
