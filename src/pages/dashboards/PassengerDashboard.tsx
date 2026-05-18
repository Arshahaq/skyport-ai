import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/card";

export default function PassengerDashboard() {
  return (
    <DashboardShell
      title="Passenger Portal"
      subtitle="Boarding, flights, terminal navigation and AI concierge."
      roleLabel="PASSENGER"
    >
      <div className="grid gap-4 md:grid-cols-3">
        {["Boarding Pass", "Flight Status", "Terminal Map", "Baggage", "AI Concierge", "Notifications"].map((t) => (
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
