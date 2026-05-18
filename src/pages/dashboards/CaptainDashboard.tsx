import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/card";

export default function CaptainDashboard() {
  return (
    <DashboardShell
      title="Captain Portal"
      subtitle="Pre-flight intelligence, bird hazard radar, in-air safety."
      roleLabel="CAPTAIN"
    >
      <div className="grid gap-4 md:grid-cols-3">
        {["Pre-flight Brief", "Weather", "Bird Hazard Radar", "NOTAMs", "Route Plan", "AI Copilot"].map((t) => (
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
