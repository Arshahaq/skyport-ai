import { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, StatusPill, LiveDot } from "@/components/common";
import { FLIGHTS } from "@/lib/blrData";
import { useTicker } from "@/lib/liveFeeds";
import { cn } from "@/lib/utils";

export default function FlightStatus() {
  const [tab, setTab] = useState<"departures" | "arrivals">("departures");
  useTicker(5000);
  const rows = FLIGHTS.filter((f) => f.direction === (tab === "departures" ? "departure" : "arrival"));

  return (
    <DashboardShell title="Live flight board" subtitle="Auto-refreshing every 5s · Kempegowda Intl"
      roleLabel="PASSENGER" role="passenger" rightSlot={<LiveDot />}>
      <div className="mb-4 inline-flex rounded-lg border border-border bg-card p-1">
        {(["departures", "arrivals"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={cn("px-4 py-1.5 text-xs font-medium uppercase tracking-wider rounded-md",
              tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {t}
          </button>
        ))}
      </div>
      <GlassCard className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-xs font-mono uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Flight</th>
              <th className="px-4 py-3 text-left">Airline</th>
              <th className="px-4 py-3 text-left">{tab === "departures" ? "To" : "From"}</th>
              <th className="px-4 py-3 text-left">Sched</th>
              <th className="px-4 py-3 text-left">Est</th>
              <th className="px-4 py-3 text-left">Gate</th>
              <th className="px-4 py-3 text-left">Term</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {rows.map((f) => (
              <tr key={f.id} className="border-t border-border/60 hover:bg-accent/5">
                <td className="px-4 py-3 font-semibold text-accent">{f.flightNo}</td>
                <td className="px-4 py-3 text-muted-foreground">{f.airline}</td>
                <td className="px-4 py-3">{tab === "departures" ? f.destination : f.origin}</td>
                <td className="px-4 py-3 tabular-nums">{f.scheduled}</td>
                <td className={cn("px-4 py-3 tabular-nums", f.scheduled !== f.estimated && "text-destructive")}>{f.estimated}</td>
                <td className="px-4 py-3">{f.gate}</td>
                <td className="px-4 py-3">{f.terminal}</td>
                <td className="px-4 py-3"><StatusPill status={f.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </DashboardShell>
  );
}
