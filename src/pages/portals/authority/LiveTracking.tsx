import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, LiveDot } from "@/components/common";
import { useOpenSkyBLR } from "@/lib/liveFeeds";
import { Plane } from "lucide-react";

export default function LiveTracking() {
  const { states, error } = useOpenSkyBLR(20_000);
  return (
    <DashboardShell title="Live Aircraft Tracking" subtitle="OpenSky public feed · bounding box around VOBL"
      roleLabel="AUTHORITY" role="authority" rightSlot={<LiveDot label={error ? "DEGRADED" : "LIVE"} color={error ? "warning" : "success"} />}>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <GlassCard className="p-0">
          <div className="relative h-[560px] overflow-hidden rounded-xl bg-[oklch(0.18_0.04_250)]">
            <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full">
              {/* Radar rings */}
              {[25, 50, 75, 95].map((r) => (
                <circle key={r} cx="0" cy="0" r={r} fill="none" stroke="oklch(0.72 0.14 220 / 0.25)" strokeWidth="0.4" />
              ))}
              <line x1="-95" y1="0" x2="95" y2="0" stroke="oklch(0.72 0.14 220 / 0.25)" strokeWidth="0.3" />
              <line x1="0" y1="-95" x2="0" y2="95" stroke="oklch(0.72 0.14 220 / 0.25)" strokeWidth="0.3" />
              {/* Sweep */}
              <g className="animate-radar-sweep" style={{ transformOrigin: "0 0" }}>
                <defs>
                  <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="oklch(0.72 0.14 220 / 0.5)" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                <path d="M 0,0 L 95,0 A 95,95 0 0 1 67,67 Z" fill="url(#sweep)" />
              </g>
              {/* Airport center */}
              <circle cx="0" cy="0" r="2" fill="oklch(0.72 0.14 220)" />
              <text x="3" y="-3" fontSize="4" fill="#cfe6ff" fontFamily="monospace">VOBL</text>
              {/* Aircraft */}
              {states.map((a) => {
                const dx = (a.lon - 77.7066) * 600;
                const dy = (a.lat - 13.1986) * -600;
                if (Math.abs(dx) > 100 || Math.abs(dy) > 100) return null;
                return (
                  <g key={a.icao24} transform={`translate(${dx}, ${dy}) rotate(${a.heading})`}>
                    <polygon points="0,-2 1.5,1.8 0,1 -1.5,1.8" fill="#7dd3fc" />
                  </g>
                );
              })}
            </svg>
            <div className="pointer-events-none absolute left-4 top-4 font-mono text-[10px] uppercase text-accent">
              {states.length} contacts · BLR sector
            </div>
          </div>
        </GlassCard>
        <GlassCard className="overflow-hidden p-0">
          <div className="border-b bg-secondary/50 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Contacts ({states.length})
          </div>
          <div className="max-h-[560px] overflow-y-auto">
            {states.length === 0 && <div className="p-4 text-sm text-muted-foreground">Listening to OpenSky…</div>}
            {states.map((a) => (
              <div key={a.icao24} className="flex items-center gap-3 border-b px-4 py-2 font-mono text-xs hover:bg-accent/5">
                <Plane className="h-3 w-3 text-accent" />
                <span className="w-20 truncate text-accent">{a.callsign}</span>
                <span className="text-muted-foreground">{(a.altitude / 0.3048 / 100).toFixed(0)}FL</span>
                <span className="text-muted-foreground">{(a.velocity * 1.944).toFixed(0)}kt</span>
                <span className={"ml-auto " + (a.onGround ? "text-warning" : "text-success")}>
                  {a.onGround ? "GND" : "AIR"}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
