import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, LiveDot, SectionTitle } from "@/components/common";
import { RUNWAYS, FLIGHTS } from "@/lib/blrData";

export default function RunwayState() {
  const queue = FLIGHTS.filter((f) => ["BOARDING", "TAXIING", "ON TIME"].includes(f.status)).slice(0, 6);
  return (
    <DashboardShell title="Runway State" subtitle="Occupancy, mode and approach queue"
      roleLabel="AUTHORITY" role="authority" rightSlot={<LiveDot />}>
      <div className="grid gap-4 lg:grid-cols-2">
        {RUNWAYS.map((r) => (
          <GlassCard key={r.id}>
            <SectionTitle eyebrow={`Runway ${r.id}`} title={r.mode} />
            <div className="relative h-20 overflow-hidden rounded-lg bg-[oklch(0.18_0.04_250)]">
              <div className="absolute inset-y-1/2 left-2 right-2 -translate-y-1/2 border-y border-dashed border-white/40" />
              <div className="absolute inset-0 grid-bg-dark opacity-40" />
              <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-success/60 to-transparent" />
              <div className="absolute inset-0 animate-runway-sweep bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
              <div className="absolute left-3 top-2 font-mono text-[10px] text-white/80">{r.id.split("/")[0]}</div>
              <div className="absolute right-3 top-2 font-mono text-[10px] text-white/80">{r.id.split("/")[1]}</div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <Cell label="Length" value={`${r.length} m`} />
              <Cell label="Surface" value={r.surface} />
              <Cell label="State" value={r.status} ok />
            </div>
          </GlassCard>
        ))}
      </div>

      <SectionTitle eyebrow="Sequence" title="Departure queue" />
      <GlassCard className="p-0">
        <ol className="divide-y">
          {queue.map((f, i) => (
            <li key={f.id} className="flex items-center gap-4 px-4 py-3 font-mono text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">{i + 1}</span>
              <span className="text-accent">{f.flightNo}</span>
              <span className="text-muted-foreground">{f.aircraft}</span>
              <span className="ml-auto text-muted-foreground">→ {f.destination}</span>
              <span>EOBT {f.estimated}</span>
            </li>
          ))}
        </ol>
      </GlassCard>
    </DashboardShell>
  );
}

function Cell({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <div className="rounded border border-border p-2">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className={"font-mono " + (ok ? "text-success" : "")}>{value}</div>
    </div>
  );
}
