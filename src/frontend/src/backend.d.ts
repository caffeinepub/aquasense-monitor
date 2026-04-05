import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface WaterQualityStation {
    latitude: number;
    active: boolean;
    name: string;
    createdAt: Time;
    longitude: number;
    location: string;
}
export interface SensorReading {
    ph: number;
    tds: number;
    turbidity: number;
    temperature: number;
    qualityScore: bigint;
    stationId: StationId;
    timestamp: Time;
    dissolvedOxygen: number;
}
export type StationId = number;
export interface CreateStationArgs {
    latitude: number;
    name: string;
    longitude: number;
    location: string;
}
export interface Alert {
    id: number;
    parameter: QualityParameter;
    acknowledged: boolean;
    stationId: StationId;
    message: string;
    timestamp: Time;
    severity: AlertSeverity;
}
export enum AlertSeverity {
    warning = "warning",
    critical = "critical"
}
export enum QualityParameter {
    ph = "ph",
    tds = "tds",
    turbidity = "turbidity",
    temperature = "temperature",
    dissolvedOxygen = "dissolvedOxygen"
}
export interface backendInterface {
    acknowledgeAlert(alertId: number): Promise<void>;
    addReading(stationId: StationId, reading: SensorReading): Promise<void>;
    createStation(args: CreateStationArgs): Promise<StationId>;
    getActiveAlerts(stationId: StationId | null): Promise<Array<Alert>>;
    getLatestReading(stationId: StationId): Promise<SensorReading | null>;
    getReadingHistory(stationId: StationId, limit: bigint): Promise<Array<SensorReading>>;
    getStations(): Promise<Array<WaterQualityStation>>;
}
