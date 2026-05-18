import DashboardShell from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Role } from "@/context/AuthContext";
import { getPortalModuleById } from "@/lib/portalRoutes";

interface Props {
  role: Role;
  moduleId: string;
  roleLabel: string;
}

export default function PortalModulePage({ role, moduleId, roleLabel }: Props) {
  const module = getPortalModuleById(role, moduleId);

  if (!module) {
    return null;
  }

  return (
    <DashboardShell title={module.label} subtitle={module.description} roleLabel={roleLabel} role={role}>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Operational Workspace</div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{module.label}</h2>
            </div>
            <Badge variant="outline">{module.status}</Badge>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["System health", "Route status", "Last sync"].map((label, index) => (
              <div key={label} className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className="mt-2 text-lg font-semibold">{index === 0 ? "Nominal" : index === 1 ? "Active" : "Now"}</div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm leading-6 text-muted-foreground">
            This protected route is wired into the {roleLabel.toLowerCase()} portal navigation and is ready for the next aviation operations build stage.
          </p>
        </Card>

        <Card className="p-6">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Route Integrity</div>
          <div className="mt-3 space-y-3 text-sm">
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Role</span><span className="font-medium">{roleLabel}</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Path</span><span className="font-mono text-xs">{module.path}</span></div>
            <div className="flex justify-between gap-3"><span className="text-muted-foreground">Guard</span><span className="font-medium">Protected</span></div>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}