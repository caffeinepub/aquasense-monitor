import { useCallback, useEffect, useState } from "react";
import type { CreateStationArgs, SensorReading, StationId } from "../backend.d";
import { useActor } from "./useActor";

const DEMO_STATIONS: CreateStationArgs[] = [
  {
    name: "Hudson River Station",
    location: "New York, NY",
    latitude: 40.7282,
    longitude: -74.0776,
  },
  {
    name: "Lake Erie Sensor",
    location: "Buffalo, NY",
    latitude: 42.8864,
    longitude: -78.8784,
  },
  {
    name: "Bay Area Monitor",
    location: "San Francisco, CA",
    latitude: 37.8044,
    longitude: -122.2712,
  },
];

function generateHourlyReadings(
  stationId: StationId,
  count: number,
): SensorReading[] {
  const now = BigInt(Date.now()) * 1_000_000n;
  const hourNs = 3_600_000_000_000n;
  const readings: SensorReading[] = [];

  // Base values per station for variety
  const bases: {
    ph: number;
    turbidity: number;
    temperature: number;
    dissolvedOxygen: number;
    tds: number;
  }[] = [
    {
      ph: 7.2,
      turbidity: 1.8,
      temperature: 18.5,
      dissolvedOxygen: 9.2,
      tds: 145,
    },
    {
      ph: 7.6,
      turbidity: 0.8,
      temperature: 15.2,
      dissolvedOxygen: 10.1,
      tds: 98,
    },
    {
      ph: 7.1,
      turbidity: 2.4,
      temperature: 20.8,
      dissolvedOxygen: 8.4,
      tds: 182,
    },
  ];
  const base = bases[stationId % 3];

  for (let i = count; i >= 0; i--) {
    const noise = () => (Math.random() - 0.5) * 0.3;
    const ph = Math.max(5.5, Math.min(9.5, base.ph + noise() * 0.8));
    const turbidity = Math.max(0.1, base.turbidity + noise() * 1.5);
    const temperature = Math.max(
      5,
      Math.min(35, base.temperature + noise() * 3),
    );
    const dissolvedOxygen = Math.max(
      2,
      Math.min(14, base.dissolvedOxygen + noise() * 1.5),
    );
    const tds = Math.max(10, base.tds + noise() * 40);

    // Calculate quality score
    let score = 100;
    if (ph < 6.5 || ph > 8.5) score -= 20;
    else if (ph < 7.0 || ph > 8.0) score -= 10;
    if (turbidity > 4) score -= 30;
    else if (turbidity > 1) score -= 15;
    if (temperature > 25 || temperature < 15) score -= 10;
    if (dissolvedOxygen < 5) score -= 30;
    else if (dissolvedOxygen < 8) score -= 10;
    const qualityScore = BigInt(Math.max(0, Math.min(100, Math.round(score))));

    readings.push({
      stationId,
      timestamp: now - BigInt(i) * hourNs,
      ph: Math.round(ph * 100) / 100,
      turbidity: Math.round(turbidity * 100) / 100,
      temperature: Math.round(temperature * 100) / 100,
      dissolvedOxygen: Math.round(dissolvedOxygen * 100) / 100,
      tds: Math.round(tds),
      qualityScore,
    });
  }
  return readings;
}

export type SeedStatus = "idle" | "checking" | "seeding" | "done" | "error";

export function useSeedData() {
  const { actor, isFetching } = useActor();
  const [status, setStatus] = useState<SeedStatus>("idle");
  const [stationIds, setStationIds] = useState<StationId[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const seed = useCallback(async () => {
    if (!actor || isFetching) return;
    setStatus("checking");
    try {
      const existing = await actor.getStations();
      if (existing.length > 0) {
        const ids = existing.map((_, i) => i);
        setStationIds(ids);
        setStatus("done");
        return;
      }

      setStatus("seeding");
      // Create stations in sequence
      const newIds: StationId[] = [];
      for (const stationArgs of DEMO_STATIONS) {
        const id = await actor.createStation(stationArgs);
        newIds.push(id);
      }

      // Seed readings in parallel per station
      await Promise.all(
        newIds.map(async (stationId) => {
          const readings = generateHourlyReadings(stationId, 24);
          // Add readings in sequence per station
          for (const reading of readings) {
            await actor.addReading(stationId, reading);
          }
        }),
      );

      setStationIds(newIds);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }, [actor, isFetching]);

  useEffect(() => {
    if (actor && !isFetching && status === "idle") {
      seed();
    }
  }, [actor, isFetching, status, seed]);

  return { status, stationIds, errorMsg };
}
