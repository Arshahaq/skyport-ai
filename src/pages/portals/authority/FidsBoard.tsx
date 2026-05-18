import { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { FLIGHTS } from "@/lib/blrData";
import { StatusPill, LiveDot } from "@/components/common";
import { cn } from "@/lib/utils";

export default function FidsBoard() {
  const [tab, setTab] = useState<"DEP" | "ARR">("DEP");
  const rows = FLIGHTS.filter((f) => f.direction === (tab === "DEP" ? "departure" : "arrival"));
  return (
    <DashboardShell title="FIDS — Flight Information Display"
      subtitle="Public operational board · Kempegowda Intl"
      roleLabel="AUTHORITY" role="authority" rightSlot={<LiveDot />}>
      <div className="rounded-2xl bg-[oklch(0.16_0.025_250)] p-6 text-white shadow-elevated">
        <div className="mb-3 flex items-center justify-between">
          <div className="font-mono text-xs uppercase tracking-[0.3em] text-accent">VOBL — KEMPEGOWDA INTL</div>
          <div className="flex gap-1">
            {(["DEP", "ARR"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={cn("rounded-md px-3 py-1 font-mono text-xs",
                  tab === t ? "bg-accent text-accent-foreground" : "bg-white/10")}>
                {t === "DEP" ? "Departures" : "Arrivals"}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-white/10">
          <table className="w-full fids-row text-sm">
            <thead className="bg-white/5 text-[10px] uppercase tracking-wider text-white/60">
              <tr>
                <th className="px-3 py-2 text-left">Flight</th>
                <th className="px-3 py-2 text-left">{tab === "DEP" ? "Destination" : "Origin"}</th>
                <th className="px-3 py-2 text-left">Sched</th>
                <th className="px-3 py-2 text-left">Est</th>
                <th className="px-3 py-2 text-left">Gate</th>
                <th className="px-3 py-2 text-left">Term</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f, i) => (
                <tr key={f.id} className={cn("border-t border-white/5", i % 2 && "bg-white/[0.02]")}>
                  <td className="px-3 py-2.5 text-accent">{f.flightNo}</td>
                  <td className="px-3 py-2.5">{(tab === "DEP" ? f.destination : f.origin)} <span className="text-white/40">· {f.airline}</span></td>
                  <td className="px-3 py-2.5 tabular-nums">{f.scheduled}</td>
                  <td className={cn("px-3 py-2.5 tabular-nums", f.scheduled !== f.estimated && "text-amber-400")}>{f.estimated}</td>
                  <td className="px-3 py-2.5">{f.gate}</td>
                  <td className="px-3 py-2.5">{f.terminal}</td>
                  <td className="px-3 py-2.5"><StatusPill status={f.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
