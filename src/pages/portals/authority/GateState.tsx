import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, LiveDot, SectionTitle } from "@/components/common";
import { GATES } from "@/lib/blrData";
import { cn } from "@/lib/utils";

const COLOR: Record<string, string> = {
  OCCUPIED: "bg-destructive/15 border-destructive/40 text-destructive",
  TURNAROUND: "bg-warning/20 border-warning/40 text-foreground",
  AVAILABLE: "bg-success/15 border-success/40 text-success",
  CLEANING: "bg-secondary border-border text-muted-foreground",
};

export default function GateState() {
  return (
    <DashboardShell title="Gate State" subtitle="Real-time gate occupancy across T1 and T2"
      roleLabel="AUTHORITY" role="authority" rightSlot={<LiveDot />}>
      {(["T1", "T2"] as const).map((term) => (
        <div key={term} className="mb-6">
          <SectionTitle eyebrow="Terminal" title={`${term} gates`} />
          <GlassCard>
            <div className="grid grid-cols-4 gap-3 md:grid-cols-8">
              {GATES.filter((g) => g.terminal === term).map((g) => (
                <div key={g.id} className={cn("rounded-lg border p-3 text-center font-mono shadow-soft", COLOR[g.status])}>
                  <div className="text-lg font-bold">G{g.num}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-wider">{g.status}</div>
                  <div className="mt-1 text-[10px] opacity-80">{g.flight ?? "—"}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      ))}
    </DashboardShell>
  );
}
