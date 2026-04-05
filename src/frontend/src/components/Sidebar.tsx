import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BarChart2,
  Clock,
  HelpCircle,
  LogOut,
  Mail,
  MapPin,
  Settings,
} from "lucide-react";

const sidebarItems = [
  { icon: BarChart2, label: "Analytics" },
  { icon: Mail, label: "Messages" },
  { icon: Clock, label: "History" },
  { icon: MapPin, label: "Stations" },
  { icon: Settings, label: "Settings" },
  { icon: HelpCircle, label: "Help" },
];

export function Sidebar() {
  return (
    <aside
      className="fixed left-0 top-14 bottom-0 w-14 flex flex-col items-center py-4 gap-1 z-10"
      style={{
        background: "oklch(var(--sidebar))",
        borderRight: "1px solid oklch(var(--sidebar-border))",
      }}
    >
      <TooltipProvider delayDuration={300}>
        <div className="flex flex-col items-center gap-1 flex-1">
          {sidebarItems.map(({ icon: Icon, label }) => (
            <Tooltip key={label}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors"
                  data-ocid={`sidebar.${label.toLowerCase()}.button`}
                >
                  <Icon size={17} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{label}</TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex flex-col items-center gap-1 mt-auto">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                data-ocid="sidebar.logout.button"
              >
                <LogOut size={17} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Logout</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </aside>
  );
}
