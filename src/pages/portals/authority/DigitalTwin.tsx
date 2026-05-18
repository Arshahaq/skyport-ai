import DashboardShell from "@/components/dashboard/DashboardShell";
import AirportTwin from "@/components/twin/AirportTwin";
import { LiveDot } from "@/components/common";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertOctagon } from "lucide-react";

export default function DigitalTwin() {
  const [em, setEm] = useState(false);
  return (
    <DashboardShell title="Airport Digital Twin" subtitle="Top-down airside simulation · pan & wheel-zoom"
      roleLabel="AUTHORITY" role="authority"
      rightSlot={
        <div className="flex items-center gap-2">
          <LiveDot />
          <Button size="sm" variant={em ? "destructive" : "outline"} onClick={() => setEm(!em)}>
            <AlertOctagon className="mr-1.5 h-3.5 w-3.5" />
            {em ? "Disarm emergency" : "Emergency mode"}
          </Button>
        </div>
      }>
      <AirportTwin emergencyMode={em} />
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Aircraft</div>
          <div className="text-sm">4 active movements (2 outbound · 1 inbound · 1 landing roll)</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Service vehicles</div>
          <div className="text-sm">5 deployed across apron (fuel, pushback, catering, baggage)</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Mode</div>
          <div className={"text-sm " + (em ? "text-destructive font-semibold" : "")}>{em ? "EMERGENCY · perimeter alert" : "Nominal operations"}</div>
        </div>
      </div>
    </DashboardShell>
  );
}
