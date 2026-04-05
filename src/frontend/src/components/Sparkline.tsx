import { Line, LineChart, ResponsiveContainer } from "recharts";
import type { SensorReading } from "../backend.d";

interface SparklineProps {
  readings: SensorReading[];
  dataKey: "ph" | "turbidity" | "temperature" | "dissolvedOxygen" | "tds";
  color: string;
}

export function Sparkline({ readings, dataKey, color }: SparklineProps) {
  const data = readings.map((r) => ({ v: r[dataKey] }));

  return (
    <ResponsiveContainer width="100%" height={36}>
      <LineChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
