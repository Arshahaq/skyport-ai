import { Link } from "react-router-dom";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/card";
import { PORTAL_MODULES } from "@/lib/portalRoutes";

export default function CaptainDashboard() {
  return (
    <DashboardShell
      title="Captain Portal"
      subtitle="Pre-flight intelligence, bird hazard radar, in-air safety."
      roleLabel="CAPTAIN"
      role="captain"
    >
      <div className="grid gap-4 md:grid-cols-3">
        {PORTAL_MODULES.captain.map((module) => (
          <Card key={module.path} className="p-6 transition-colors hover:border-primary/40 hover:bg-accent/30">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Module</div>
            <Link to={module.path} className="mt-1 block text-lg font-medium hover:text-primary">{module.label}</Link>
            <p className="mt-2 text-sm text-muted-foreground">{module.description}</p>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
