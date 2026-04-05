import type { SensorReading } from "../backend.d";
import { Sparkline } from "./Sparkline";

interface KpiCardProps {
  title: string;
  value: string;
  unit: string;
  status: string;
  statusColor: string;
  readings: SensorReading[];
  dataKey: "ph" | "turbidity" | "temperature" | "dissolvedOxygen" | "tds";
  sparklineColor: string;
}

export function KpiCard({
  title,
  value,
  unit,
  status,
  statusColor,
  readings,
  dataKey,
  sparklineColor,
}: KpiCardProps) {
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-2 shadow-card"
      style={{
        background:
          "linear-gradient(135deg, oklch(var(--card)) 0%, oklch(0.18 0.035 220) 100%)",
        border: "1px solid oklch(var(--border))",
      }}
    >
      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
        {title}
      </p>
      <div className="flex items-end gap-1.5">
        <span className="text-2xl font-bold text-foreground leading-none">
          {value}
        </span>
        <span className="text-xs text-muted-foreground mb-0.5">{unit}</span>
      </div>
      <span className="text-xs font-semibold" style={{ color: statusColor }}>
        {status}
      </span>
      {readings.length > 0 && (
        <div className="mt-1">
          <Sparkline
            readings={readings}
            dataKey={dataKey}
            color={sparklineColor}
          />
        </div>
      )}
    </div>
  );
}
