import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/card";

export default function AuthorityDashboard() {
  return (
    <DashboardShell
      title="Operations Console"
      subtitle="Live tracking, FIDS, runway and gate state, KPIs."
      roleLabel="AUTHORITY"
    >
      <div className="grid gap-4 md:grid-cols-3">
        {["Live Tracking", "FIDS Board", "Runway State", "Gate State", "KPIs", "Incidents"].map((t) => (
          <Card key={t} className="p-6">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Module</div>
            <div className="mt-1 text-lg font-medium">{t}</div>
            <p className="mt-2 text-sm text-muted-foreground">Coming in the next build stage.</p>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
