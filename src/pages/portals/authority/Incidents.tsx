import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, StatusPill } from "@/components/common";
import { INCIDENTS } from "@/lib/blrData";
import { AlertTriangle } from "lucide-react";

export default function Incidents() {
  return (
    <DashboardShell title="Incident Log" subtitle="All operational incidents · priority handling"
      roleLabel="AUTHORITY" role="authority">
      <div className="space-y-3">
        {INCIDENTS.map((i) => (
          <GlassCard key={i.id} className="flex items-center gap-4">
            <div className={"flex h-10 w-10 items-center justify-center rounded-lg " +
              (i.severity === "HIGH" ? "bg-destructive/15 text-destructive" :
               i.severity === "MEDIUM" ? "bg-warning/25" : "bg-secondary text-muted-foreground")}>
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline justify-between">
                <div className="font-mono text-xs text-muted-foreground">{i.id} · {i.time}</div>
                <StatusPill status={i.severity} />
              </div>
              <div className="mt-1 text-sm font-medium">{i.title}</div>
              <div className="text-xs text-muted-foreground">{i.area} · {i.status}</div>
            </div>
          </GlassCard>
        ))}
      </div>
    </DashboardShell>
  );
}
