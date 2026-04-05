import { Input } from "@/components/ui/input";
import { Bell, ChevronDown, Droplets, Search } from "lucide-react";

export function Header() {
  return (
    <header
      className="fixed top-0 left-0 right-0 h-14 flex items-center justify-between px-4 z-20"
      style={{
        background: "oklch(var(--header))",
        borderBottom: "1px solid oklch(var(--border))",
        boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
      }}
    >
      {/* Brand */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              background: "oklch(var(--primary) / 0.2)",
              border: "1px solid oklch(var(--primary) / 0.4)",
            }}
          >
            <Droplets size={15} style={{ color: "oklch(var(--primary))" }} />
          </div>
          <span className="font-display font-semibold text-base text-foreground tracking-tight">
            AquaSense
          </span>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {["Dashboard", "Analytics", "Alerts", "Stations", "Settings"].map(
            (item) => (
              <button
                key={item}
                type="button"
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  item === "Dashboard"
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid={`nav.${item.toLowerCase()}.link`}
                style={
                  item === "Dashboard"
                    ? {
                        borderBottom: "2px solid oklch(var(--primary))",
                        borderRadius: "0",
                      }
                    : undefined
                }
              >
                {item}
              </button>
            ),
          )}
        </nav>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search stations..."
            className="pl-8 h-8 w-48 text-sm bg-muted/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            data-ocid="header.search_input"
          />
        </div>

        <button
          type="button"
          className="relative w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          data-ocid="header.notifications.button"
        >
          <Bell size={16} />
          <span
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
            style={{ background: "oklch(var(--warning))" }}
          />
        </button>

        <div className="flex items-center gap-2 cursor-pointer">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
            style={{
              background: "oklch(var(--primary) / 0.2)",
              color: "oklch(var(--primary))",
            }}
          >
            AQ
          </div>
          <span className="hidden sm:block text-sm text-foreground">Admin</span>
          <ChevronDown size={13} className="text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
