import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { AlertTriangle, Droplets, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { AlertsPanel } from "./components/AlertsPanel";
import { DissolvedOxygenChart } from "./components/DissolvedOxygenChart";
import { Header } from "./components/Header";
import { KpiCard } from "./components/KpiCard";
import { QualityGauge } from "./components/QualityGauge";
import { Sidebar } from "./components/Sidebar";
import { StationsMap } from "./components/StationsMap";
import { TrendChart } from "./components/TrendChart";
import { TurbidityTDSChart } from "./components/TurbidityTDSChart";
import { UraniumChecker } from "./components/UraniumChecker";
import {
  useGetActiveAlerts,
  useGetLatestReading,
  useGetReadingHistory,
  useGetStations,
} from "./hooks/useQueries";
import { useSeedData } from "./hooks/useSeedData";

function pHStatus(ph: number) {
  if (ph >= 6.5 && ph <= 8.5) return { text: "Optimal", color: "#2FD06F" };
  return { text: "Warning", color: "#F3B24A" };
}
function turbidityStatus(v: number) {
  if (v < 1) return { text: "Excellent", color: "#2FD06F" };
  if (v < 4) return { text: "Good", color: "#2EC4C3" };
  return { text: "Poor", color: "#ef4444" };
}
function temperatureStatus(v: number) {
  if (v >= 15 && v <= 25) return { text: "Normal", color: "#2FD06F" };
  return { text: "Check", color: "#F3B24A" };
}
function dissolvedOxygenStatus(v: number) {
  if (v > 8) return { text: "Excellent", color: "#2FD06F" };
  if (v > 5) return { text: "Adequate", color: "#2EC4C3" };
  return { text: "Low", color: "#ef4444" };
}
function tdsStatus(v: number) {
  if (v < 150) return { text: "Excellent", color: "#2FD06F" };
  if (v < 300) return { text: "Good", color: "#2EC4C3" };
  if (v < 500) return { text: "Fair", color: "#F3B24A" };
  return { text: "Poor", color: "#ef4444" };
}
function conductivityStatus(v: number) {
  if (v < 300) return { text: "Low", color: "#2EC4C3" };
  if (v < 600) return { text: "Normal", color: "#2FD06F" };
  if (v < 1000) return { text: "Elevated", color: "#F3B24A" };
  return { text: "High", color: "#ef4444" };
}

const KPI_SKELETON_IDS = ["kpi-1", "kpi-2", "kpi-3", "kpi-4", "kpi-5", "kpi-6"];

function LoadingScreen({ message }: { message: string }) {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-4 z-50"
      style={{ background: "oklch(var(--background))" }}
      data-ocid="app.loading_state"
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{
          background: "oklch(var(--primary) / 0.15)",
          border: "1px solid oklch(var(--primary) / 0.3)",
          boxShadow: "0 0 30px oklch(var(--primary) / 0.2)",
        }}
      >
        <Droplets
          size={24}
          style={{ color: "oklch(var(--primary))" }}
          className="animate-pulse-glow"
        />
      </div>
      <div className="text-center">
        <p className="font-display font-semibold text-lg text-foreground">
          AquaSense
        </p>
        <p className="text-sm text-muted-foreground mt-1">{message}</p>
      </div>
      <Loader2
        size={20}
        className="animate-spin"
        style={{ color: "oklch(var(--primary))" }}
      />
    </div>
  );
}

function DashCard({
  children,
  className = "",
}: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-xl shadow-card ${className}`}
      style={{
        background:
          "linear-gradient(145deg, oklch(var(--card)) 0%, oklch(0.17 0.032 222) 100%)",
        border: "1px solid oklch(var(--border))",
      }}
    >
      {children}
    </div>
  );
}

export default function App() {
  const { status: seedStatus } = useSeedData();
  const { data: stations = [], isLoading: stationsLoading } = useGetStations();
  const [selectedStation, setSelectedStation] = useState(0);

  const { data: latestReading, isLoading: readingLoading } =
    useGetLatestReading(seedStatus === "done" ? selectedStation : null);
  const { data: history = [], isLoading: historyLoading } =
    useGetReadingHistory(seedStatus === "done" ? selectedStation : null, 24n);
  const { data: alerts = [], isLoading: alertsLoading } = useGetActiveAlerts(
    seedStatus === "done" ? selectedStation : null,
  );

  const lastUpdated = useMemo(() => {
    if (!latestReading) return "--";
    return new Date(
      Number(latestReading.timestamp) / 1_000_000,
    ).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [latestReading]);

  const qualityScore = latestReading ? Number(latestReading.qualityScore) : 0;
  const isLoading = seedStatus === "checking" || seedStatus === "seeding";
  const isDataLoading = stationsLoading || (readingLoading && !latestReading);

  const currentStation = stations[selectedStation];
  const activeAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  if (seedStatus === "idle") {
    return (
      <LoadingScreen message="Connecting to water monitoring network..." />
    );
  }
  if (isLoading) {
    return (
      <LoadingScreen
        message={
          seedStatus === "checking"
            ? "Verifying monitoring stations..."
            : "Initializing sensor data (this may take a minute)..."
        }
      />
    );
  }
  if (seedStatus === "error") {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center gap-4"
        style={{ background: "oklch(var(--background))" }}
        data-ocid="app.error_state"
      >
        <AlertTriangle size={32} className="text-destructive" />
        <p className="text-foreground font-semibold">
          Failed to initialize AquaSense
        </p>
        <p className="text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.13 0.025 230) 0%, oklch(0.11 0.022 235) 100%)",
      }}
    >
      <Header />
      <Sidebar />

      <main className="pl-14 pt-14 pb-10" style={{ minHeight: "100vh" }}>
        <div className="p-5 max-w-screen-2xl mx-auto">
          {/* Page title row */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3 mb-5 flex-wrap"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Select
                value={selectedStation.toString()}
                onValueChange={(v) => setSelectedStation(Number(v))}
              >
                <SelectTrigger
                  className="w-56 h-8 text-sm font-semibold border-border/50 bg-card/50"
                  data-ocid="station.select"
                >
                  <SelectValue placeholder="Select station" />
                </SelectTrigger>
                <SelectContent>
                  {stations.map((s, i) => (
                    <SelectItem
                      key={s.name}
                      value={i.toString()}
                      data-ocid={`station.item.${i + 1}`}
                    >
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {currentStation && (
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{
                    background: "#2FD06F22",
                    color: "#2FD06F",
                    border: "1px solid #2FD06F44",
                  }}
                >
                  {currentStation.active ? "● ACTIVE" : "● INACTIVE"}
                </span>
              )}

              {currentStation && (
                <span className="text-xs text-muted-foreground hidden md:block">
                  {currentStation.location}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>Last updated:</span>
              <span className="text-foreground font-medium">{lastUpdated}</span>
              {activeAlertsCount > 0 && (
                <span
                  className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    background: "#F3B24A22",
                    color: "#F3B24A",
                    border: "1px solid #F3B24A44",
                  }}
                  data-ocid="dashboard.alerts.badge"
                >
                  {activeAlertsCount} alerts
                </span>
              )}
            </div>
          </motion.div>

          {/* Row 1: KPI cards + gauge + alerts */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-3"
          >
            {isDataLoading ? (
              KPI_SKELETON_IDS.map((id, i) => (
                <Skeleton
                  key={id}
                  className="h-32 rounded-xl"
                  data-ocid={`kpi.loading_state.${i + 1}`}
                />
              ))
            ) : (
              <>
                <KpiCard
                  title="pH Level"
                  value={latestReading ? latestReading.ph.toFixed(2) : "--"}
                  unit="pH"
                  status={
                    latestReading ? pHStatus(latestReading.ph).text : "--"
                  }
                  statusColor={
                    latestReading ? pHStatus(latestReading.ph).color : "#9DB0C4"
                  }
                  readings={history}
                  dataKey="ph"
                  sparklineColor="#2EC4C3"
                />
                <KpiCard
                  title="Turbidity"
                  value={
                    latestReading ? latestReading.turbidity.toFixed(2) : "--"
                  }
                  unit="NTU"
                  status={
                    latestReading
                      ? turbidityStatus(latestReading.turbidity).text
                      : "--"
                  }
                  statusColor={
                    latestReading
                      ? turbidityStatus(latestReading.turbidity).color
                      : "#9DB0C4"
                  }
                  readings={history}
                  dataKey="turbidity"
                  sparklineColor="#F0B44C"
                />
                <KpiCard
                  title="Temperature"
                  value={
                    latestReading ? latestReading.temperature.toFixed(1) : "--"
                  }
                  unit="°C"
                  status={
                    latestReading
                      ? temperatureStatus(latestReading.temperature).text
                      : "--"
                  }
                  statusColor={
                    latestReading
                      ? temperatureStatus(latestReading.temperature).color
                      : "#9DB0C4"
                  }
                  readings={history}
                  dataKey="temperature"
                  sparklineColor="#4FA6FF"
                />
                <KpiCard
                  title="Dissolved O\u2082"
                  value={
                    latestReading
                      ? latestReading.dissolvedOxygen.toFixed(2)
                      : "--"
                  }
                  unit="mg/L"
                  status={
                    latestReading
                      ? dissolvedOxygenStatus(latestReading.dissolvedOxygen)
                          .text
                      : "--"
                  }
                  statusColor={
                    latestReading
                      ? dissolvedOxygenStatus(latestReading.dissolvedOxygen)
                          .color
                      : "#9DB0C4"
                  }
                  readings={history}
                  dataKey="dissolvedOxygen"
                  sparklineColor="#2FD06F"
                />
                <KpiCard
                  title="TDS"
                  value={latestReading ? latestReading.tds.toFixed(0) : "--"}
                  unit="mg/L"
                  status={
                    latestReading ? tdsStatus(latestReading.tds).text : "--"
                  }
                  statusColor={
                    latestReading
                      ? tdsStatus(latestReading.tds).color
                      : "#9DB0C4"
                  }
                  readings={history}
                  dataKey="tds"
                  sparklineColor="#A78BFA"
                />
                <KpiCard
                  title="Conductivity"
                  value={
                    latestReading ? (latestReading.tds * 2).toFixed(0) : "--"
                  }
                  unit="\u00b5S/cm"
                  status={
                    latestReading
                      ? conductivityStatus(latestReading.tds * 2).text
                      : "--"
                  }
                  statusColor={
                    latestReading
                      ? conductivityStatus(latestReading.tds * 2).color
                      : "#9DB0C4"
                  }
                  readings={history}
                  dataKey="tds"
                  sparklineColor="#FB923C"
                />
              </>
            )}

            {/* Quality gauge */}
            <DashCard className="col-span-1 p-4 flex flex-col">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">
                Quality Score
              </p>
              {isDataLoading ? (
                <Skeleton
                  className="flex-1 rounded-lg"
                  data-ocid="gauge.loading_state"
                />
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <QualityGauge score={qualityScore} />
                </div>
              )}
            </DashCard>

            {/* Alerts */}
            <DashCard className="col-span-1 p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  System Alerts
                </p>
                {activeAlertsCount > 0 && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                    style={{ background: "#F3B24A22", color: "#F3B24A" }}
                    data-ocid="alerts.badge"
                  >
                    {activeAlertsCount}
                  </span>
                )}
              </div>
              {alertsLoading ? (
                <div
                  className="flex-1 space-y-2"
                  data-ocid="alerts.loading_state"
                >
                  <Skeleton className="h-12 rounded-lg" />
                  <Skeleton className="h-12 rounded-lg" />
                </div>
              ) : (
                <div className="flex-1 overflow-hidden">
                  <AlertsPanel alerts={alerts} />
                </div>
              )}
            </DashCard>
          </motion.div>

          {/* Row 2: Trend chart + Dissolved O2 chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-3"
          >
            <DashCard
              className="lg:col-span-7 p-4 flex flex-col"
              data-ocid="trend.chart"
            >
              <p className="text-sm font-semibold text-foreground mb-3">
                Water Quality Trend{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (Last 24 Hours)
                </span>
              </p>
              <div className="flex-1" style={{ minHeight: "200px" }}>
                {historyLoading ? (
                  <Skeleton
                    className="w-full h-full rounded-lg"
                    data-ocid="trend.loading_state"
                  />
                ) : (
                  <TrendChart readings={history} />
                )}
              </div>
            </DashCard>

            <DashCard
              className="lg:col-span-5 p-4 flex flex-col"
              data-ocid="do.chart"
            >
              <p className="text-sm font-semibold text-foreground mb-3">
                Daily Dissolved O\u2082{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  Levels
                </span>
              </p>
              <div className="flex-1" style={{ minHeight: "200px" }}>
                {historyLoading ? (
                  <Skeleton
                    className="w-full h-full rounded-lg"
                    data-ocid="do.loading_state"
                  />
                ) : (
                  <DissolvedOxygenChart readings={history} />
                )}
              </div>
            </DashCard>
          </motion.div>

          {/* Row 3: Turbidity vs TDS chart + map */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-3"
          >
            <DashCard
              className="lg:col-span-7 p-4 flex flex-col"
              data-ocid="turbidity-tds.chart"
            >
              <p className="text-sm font-semibold text-foreground mb-3">
                Turbidity vs TDS{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (Last 24 Hours)
                </span>
              </p>
              <div className="flex-1" style={{ minHeight: "200px" }}>
                {historyLoading ? (
                  <Skeleton
                    className="w-full h-full rounded-lg"
                    data-ocid="turbidity-tds.loading_state"
                  />
                ) : (
                  <TurbidityTDSChart readings={history} />
                )}
              </div>
            </DashCard>

            <DashCard
              className="lg:col-span-5 p-4 flex flex-col"
              data-ocid="map.card"
            >
              <p className="text-sm font-semibold text-foreground mb-3">
                Monitoring{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  Stations Map
                </span>
              </p>
              <div
                className="flex-1 rounded-lg overflow-hidden"
                style={{ minHeight: "200px" }}
              >
                {stationsLoading ? (
                  <Skeleton
                    className="w-full h-full rounded-lg"
                    data-ocid="map.loading_state"
                  />
                ) : (
                  <StationsMap
                    stations={stations}
                    selectedIndex={selectedStation}
                  />
                )}
              </div>
            </DashCard>
          </motion.div>

          {/* Row 4: Uranium Checker */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-0"
          >
            <DashCard className="lg:col-span-6 p-4 flex flex-col">
              <p className="text-sm font-semibold text-foreground mb-3">
                Uranium Concentration Checker{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  (% of Safe Limit)
                </span>
              </p>
              <UraniumChecker />
            </DashCard>
          </motion.div>
        </div>

        <footer className="px-5 py-3 flex items-center justify-between text-xs text-muted-foreground border-t border-border/30 mt-4">
          <span>
            &copy; {new Date().getFullYear()} AquaSense. Smart Water Quality
            Monitoring.
          </span>
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Built with \u2665 using caffeine.ai
          </a>
        </footer>
      </main>

      <Toaster />
    </div>
  );
}
