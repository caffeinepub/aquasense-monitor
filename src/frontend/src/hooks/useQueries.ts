import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Alert,
  CreateStationArgs,
  SensorReading,
  StationId,
  WaterQualityStation,
} from "../backend.d";
import { useActor } from "./useActor";

export function useGetStations() {
  const { actor, isFetching } = useActor();
  return useQuery<WaterQualityStation[]>({
    queryKey: ["stations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getStations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetLatestReading(stationId: StationId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<SensorReading | null>({
    queryKey: ["latestReading", stationId],
    queryFn: async () => {
      if (!actor || stationId === null) return null;
      return actor.getLatestReading(stationId);
    },
    enabled: !!actor && !isFetching && stationId !== null,
    refetchInterval: 30000,
  });
}

export function useGetReadingHistory(stationId: StationId | null, limit = 24n) {
  const { actor, isFetching } = useActor();
  return useQuery<SensorReading[]>({
    queryKey: ["readingHistory", stationId, limit.toString()],
    queryFn: async () => {
      if (!actor || stationId === null) return [];
      return actor.getReadingHistory(stationId, limit);
    },
    enabled: !!actor && !isFetching && stationId !== null,
    refetchInterval: 30000,
  });
}

export function useGetActiveAlerts(stationId: StationId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Alert[]>({
    queryKey: ["activeAlerts", stationId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveAlerts(stationId);
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30000,
  });
}

export function useCreateStation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: CreateStationArgs) => {
      if (!actor) throw new Error("No actor available");
      return actor.createStation(args);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stations"] });
    },
  });
}

export function useAddReading() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      stationId,
      reading,
    }: { stationId: StationId; reading: SensorReading }) => {
      if (!actor) throw new Error("No actor available");
      return actor.addReading(stationId, reading);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["latestReading"] });
      queryClient.invalidateQueries({ queryKey: ["readingHistory"] });
    },
  });
}

export function useAcknowledgeAlert() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (alertId: number) => {
      if (!actor) throw new Error("No actor available");
      return actor.acknowledgeAlert(alertId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeAlerts"] });
    },
  });
}
