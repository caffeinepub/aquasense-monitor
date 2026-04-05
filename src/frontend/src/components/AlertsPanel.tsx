import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import type { Alert } from "../backend.d";
import { AlertSeverity } from "../backend.d";
import { useAcknowledgeAlert } from "../hooks/useQueries";

interface AlertsPanelProps {
  alerts: Alert[];
}

function formatAlertTime(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  const date = new Date(ms);
  const now = Date.now();
  const diff = now - ms;
  if (diff < 3600000) return `${Math.round(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.round(diff / 3600000)}h ago`;
  return date.toLocaleDateString();
}

const PARAM_LABELS: Record<string, string> = {
  ph: "pH Level",
  tds: "TDS",
  turbidity: "Turbidity",
  temperature: "Temperature",
  dissolvedOxygen: "Dissolved Oxygen",
};

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  const acknowledge = useAcknowledgeAlert();

  const active = alerts.filter((a) => !a.acknowledged);
  const pending = alerts.filter((a) => a.acknowledged);

  const handleAcknowledge = async (alertId: number) => {
    try {
      await acknowledge.mutateAsync(alertId);
      toast.success("Alert acknowledged");
    } catch {
      toast.error("Failed to acknowledge alert");
    }
  };

  const AlertItem = ({ alert, index }: { alert: Alert; index: number }) => (
    <div
      className="flex items-start gap-3 p-3 rounded-lg mb-2 last:mb-0"
      style={{
        background: "oklch(var(--muted) / 0.4)",
        border: "1px solid oklch(var(--border))",
      }}
      data-ocid={`alerts.item.${index + 1}`}
    >
      <div className="mt-0.5 shrink-0">
        {alert.acknowledged ? (
          <CheckCircle size={15} style={{ color: "#2FD06F" }} />
        ) : (
          <AlertTriangle
            size={15}
            style={{
              color:
                alert.severity === AlertSeverity.critical
                  ? "#ef4444"
                  : "#F3B24A",
            }}
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">
          {PARAM_LABELS[alert.parameter] ?? alert.parameter}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
          {alert.message}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-muted-foreground">
            Station #{alert.stationId}
          </span>
          <span className="text-xs text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground">
            {formatAlertTime(alert.timestamp)}
          </span>
          {!alert.acknowledged && (
            <button
              type="button"
              onClick={() => handleAcknowledge(alert.id)}
              className="ml-auto text-xs px-2 py-0.5 rounded transition-colors"
              style={{
                color: "oklch(var(--primary))",
                background: "oklch(var(--primary) / 0.1)",
              }}
              data-ocid={`alerts.confirm_button.${index + 1}`}
            >
              Ack
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <Tabs defaultValue="active" className="flex flex-col h-full">
      <TabsList className="grid w-full grid-cols-2 mb-3 bg-muted/50 h-8">
        <TabsTrigger
          value="active"
          className="text-xs h-7"
          data-ocid="alerts.active.tab"
        >
          Active ({active.length})
        </TabsTrigger>
        <TabsTrigger
          value="pending"
          className="text-xs h-7"
          data-ocid="alerts.pending.tab"
        >
          Acknowledged ({pending.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="active" className="flex-1 mt-0 overflow-hidden">
        <ScrollArea className="h-full">
          {active.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-6 text-center"
              data-ocid="alerts.empty_state"
            >
              <CheckCircle
                size={24}
                style={{ color: "#2FD06F", opacity: 0.6 }}
                className="mb-2"
              />
              <p className="text-xs text-muted-foreground">No active alerts</p>
            </div>
          ) : (
            active.map((alert, i) => (
              <AlertItem key={alert.id} alert={alert} index={i} />
            ))
          )}
        </ScrollArea>
      </TabsContent>

      <TabsContent value="pending" className="flex-1 mt-0 overflow-hidden">
        <ScrollArea className="h-full">
          {pending.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-6 text-center"
              data-ocid="alerts.ack.empty_state"
            >
              <p className="text-xs text-muted-foreground">
                No acknowledged alerts
              </p>
            </div>
          ) : (
            pending.map((alert, i) => (
              <AlertItem key={alert.id} alert={alert} index={i} />
            ))
          )}
        </ScrollArea>
      </TabsContent>
    </Tabs>
  );
}
