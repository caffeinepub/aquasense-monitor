import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Atom } from "lucide-react";
import { useState } from "react";

const SAFE_LIMIT_MG_L = 0.03; // mg/L — safe limit

// Safe:     ≤ 0.03 mg/L  (100% or below)
// Elevated: > 0.03 mg/L up to 2×
// Dangerous: > 2× safe limit
type StatusLevel = "safe" | "elevated" | "dangerous" | "empty";

function getStatus(value: number | null): StatusLevel {
  if (value === null) return "empty";
  if (value <= SAFE_LIMIT_MG_L) return "safe";
  if (value <= SAFE_LIMIT_MG_L * 2) return "elevated";
  return "dangerous";
}

const STATUS_CONFIG: Record<
  StatusLevel,
  { label: string; color: string; bg: string; border: string }
> = {
  safe: {
    label: "Safe",
    color: "#2FD06F",
    bg: "#2FD06F22",
    border: "#2FD06F44",
  },
  elevated: {
    label: "Elevated",
    color: "#F3B24A",
    bg: "#F3B24A22",
    border: "#F3B24A44",
  },
  dangerous: {
    label: "Dangerous",
    color: "#ef4444",
    bg: "#ef444422",
    border: "#ef444444",
  },
  empty: {
    label: "Enter a value",
    color: "oklch(var(--muted-foreground))",
    bg: "oklch(var(--muted) / 0.5)",
    border: "oklch(var(--border))",
  },
};

export function UraniumChecker() {
  const [inputValue, setInputValue] = useState("");

  const parsed = Number.parseFloat(inputValue);
  const isValid = !Number.isNaN(parsed) && parsed >= 0;
  const percentage = isValid ? (parsed / SAFE_LIMIT_MG_L) * 100 : null;
  const clampedPct = percentage !== null ? Math.min(percentage, 100) : 0;
  const status = getStatus(isValid ? parsed : null);
  const cfg = STATUS_CONFIG[status];

  const barColor =
    status === "safe"
      ? "#2FD06F"
      : status === "elevated"
        ? "#F3B24A"
        : status === "dangerous"
          ? "#ef4444"
          : "oklch(var(--muted-foreground))";

  return (
    <div className="flex flex-col gap-4 w-full" data-ocid="uranium.panel">
      {/* Icon + subtitle */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{
            background: "oklch(var(--primary) / 0.12)",
            border: "1px solid oklch(var(--primary) / 0.25)",
          }}
        >
          <Atom size={16} style={{ color: "oklch(var(--primary))" }} />
        </div>
        <p className="text-xs text-muted-foreground">
          Enter the measured uranium concentration to instantly see if your
          water sample is safe. Safe limit: 0.03 mg/L.
        </p>
      </div>

      {/* Input row */}
      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="uranium-input"
          className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
        >
          Uranium Concentration
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="uranium-input"
            type="number"
            min="0"
            step="0.001"
            placeholder="e.g. 0.02"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-40 h-9 text-sm bg-card/50 border-border/60 focus:border-primary/60"
            data-ocid="uranium.input"
            aria-label="Uranium concentration in milligrams per liter"
          />
          <span className="text-xs text-muted-foreground font-medium">
            mg/L
          </span>

          {/* Status badge */}
          <span
            className="ml-auto px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase"
            style={{
              background: cfg.bg,
              color: cfg.color,
              border: `1px solid ${cfg.border}`,
            }}
            data-ocid="uranium.status_state"
            aria-live="polite"
            aria-atomic="true"
          >
            {cfg.label}
          </span>
        </div>
      </div>

      {/* Percentage display */}
      <div className="flex items-end justify-between mb-1">
        <p
          className="text-2xl font-bold font-display tracking-tight"
          style={{
            color:
              percentage !== null ? barColor : "oklch(var(--muted-foreground))",
            textShadow:
              percentage !== null ? `0 0 20px ${barColor}55` : undefined,
          }}
          data-ocid="uranium.percentage_display"
          aria-live="polite"
        >
          {percentage !== null ? `${percentage.toFixed(1)}%` : "--"}
        </p>
        <span className="text-xs text-muted-foreground mb-1">
          of safe limit
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="relative w-full rounded-full overflow-hidden"
        style={{
          height: "10px",
          background: "oklch(var(--muted) / 0.5)",
          border: "1px solid oklch(var(--border))",
        }}
        role="progressbar"
        tabIndex={0}
        aria-valuenow={clampedPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Uranium at ${clampedPct.toFixed(1)}% of safe limit`}
        data-ocid="uranium.progress_bar"
      >
        {/* Safe limit marker at 100% */}
        <div
          className="absolute top-0 bottom-0"
          style={{
            left: "100%",
            width: "2px",
            background: "#2FD06F66",
            zIndex: 1,
          }}
        />

        {/* Fill track */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            width: `${clampedPct}%`,
            background:
              status === "safe"
                ? "linear-gradient(90deg, #2FD06F88, #2FD06F)"
                : status === "elevated"
                  ? "linear-gradient(90deg, #F3B24A88, #F3B24A)"
                  : status === "dangerous"
                    ? "linear-gradient(90deg, #ef444488, #ef4444)"
                    : "oklch(var(--muted-foreground) / 0.4)",
            transition: "width 0.4s cubic-bezier(0.4,0,0.2,1), background 0.3s",
            boxShadow:
              percentage !== null ? `0 0 8px ${barColor}66` : undefined,
          }}
        />
      </div>

      {/* Scale labels */}
      <div className="flex justify-between text-xs text-muted-foreground -mt-2">
        <span>0 mg/L</span>
        <span className="font-medium" style={{ color: "#2FD06F" }}>
          0.03 mg/L (safe limit)
        </span>
      </div>

      {/* Actual concentration echo */}
      {isValid && (
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs"
          style={{
            background: `${barColor}11`,
            border: `1px solid ${barColor}33`,
          }}
          data-ocid="uranium.result.card"
        >
          <span style={{ color: barColor }}>●</span>
          <span className="text-muted-foreground">
            Sample:{" "}
            <span className="text-foreground font-semibold">
              {parsed.toFixed(4)} mg/L
            </span>{" "}
            —{" "}
            <span style={{ color: barColor }} className="font-semibold">
              {status === "safe" && "SAFE (at or below 0.03 mg/L)"}
              {status === "elevated" && "ELEVATED (above safe limit)"}
              {status === "dangerous" && "DANGEROUS (far above safe limit)"}
            </span>
          </span>
        </div>
      )}

      {/* Footnote */}
      <p
        className="text-xs text-muted-foreground/60 mt-auto pt-1"
        style={{ borderTop: "1px solid oklch(var(--border) / 0.4)" }}
      >
        Safe limit: ≤ 0.03 mg/L uranium
      </p>
    </div>
  );
}
