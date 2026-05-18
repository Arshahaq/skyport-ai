import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard } from "@/components/common";
import { AlertTriangle, Plane, Luggage, Megaphone, CloudRain } from "lucide-react";

const ITEMS = [
  { icon: Megaphone, color: "text-accent", title: "Boarding starts at 06:30", body: "Please proceed to Gate 22, Terminal 2 for EK 565.", time: "2m ago", unread: true },
  { icon: AlertTriangle, color: "text-warning", title: "Gate change for AI 803", body: "Your connecting flight Air India AI 803 moved from gate 06 to gate 08.", time: "14m ago", unread: true },
  { icon: Luggage, color: "text-primary", title: "Bag BLR4421X loaded", body: "Your checked bag has been loaded onto aircraft A6-EOC.", time: "22m ago", unread: true },
  { icon: CloudRain, color: "text-accent", title: "Weather advisory", body: "Light rain expected over BLR after 12:00 IST. Departures unaffected.", time: "1h ago", unread: false },
  { icon: Plane, color: "text-success", title: "On-time confirmation", body: "EK 565 is currently on schedule. Estimated departure 07:00 IST.", time: "1h ago", unread: false },
];

export default function Notifications() {
  return (
    <DashboardShell title="Notifications" subtitle="Operational alerts and personalised travel updates"
      roleLabel="PASSENGER" role="passenger">
      <div className="mx-auto max-w-2xl space-y-3">
        {ITEMS.map((n, i) => {
          const Icon = n.icon;
          return (
            <GlassCard key={i} className={n.unread ? "border-accent/50" : ""}>
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Icon className={"h-4 w-4 " + n.color} />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between">
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{n.time}</div>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{n.body}</div>
                </div>
                {n.unread && <span className="h-2 w-2 shrink-0 self-center rounded-full bg-accent" />}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </DashboardShell>
  );
}
