import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard } from "@/components/common";
import { NOTAMS } from "@/lib/blrData";

export default function Notams() {
  return (
    <DashboardShell title="NOTAMs" subtitle="Notices to Airmen · VOBL"
      roleLabel="CAPTAIN" role="captain">
      <div className="space-y-3">
        {NOTAMS.map((n) => (
          <GlassCard key={n.id}>
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-accent">{n.id}</span>
              <span className={n.severity === "HIGH" ? "text-destructive" : n.severity === "MEDIUM" ? "text-warning" : "text-success"}>{n.severity}</span>
            </div>
            <div className="mt-1 font-mono text-sm font-semibold">{n.subject}</div>
            <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>
            <div className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {n.from} → {n.to}
            </div>
          </GlassCard>
        ))}
      </div>
    </DashboardShell>
  );
}
