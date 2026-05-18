import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, SectionTitle } from "@/components/common";

const WPTS = [
  { name: "VOBL", x: 88, y: 78 },
  { name: "PEXAR", x: 80, y: 70 },
  { name: "TULNA", x: 68, y: 60 },
  { name: "BBB", x: 55, y: 45 },
  { name: "PARAR", x: 35, y: 28 },
  { name: "OMDB", x: 14, y: 14 },
];

export default function RoutePlan() {
  const d = WPTS.map((p, i) => `${i ? "L" : "M"} ${p.x},${p.y}`).join(" ");
  return (
    <DashboardShell title="Route Plan" subtitle="BLR (VOBL) → DXB (OMDB) · A6-EOC · EK 565"
      roleLabel="CAPTAIN" role="captain">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <GlassCard className="p-0 overflow-hidden">
          <div className="relative h-[480px] bg-[oklch(0.96_0.02_240)]">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
              <defs>
                <pattern id="ll" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#bcd3ef" strokeWidth="0.2" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#ll)" />
              {/* Land masses (stylised) */}
              <path d="M 0,100 L 0,40 L 20,30 L 40,40 L 50,55 L 70,55 L 100,60 L 100,100 Z" fill="#dbeafe" stroke="#93c5fd" strokeWidth="0.2" />
              {/* Route */}
              <path d={d} fill="none" stroke="oklch(0.55 0.18 220)" strokeWidth="0.6" strokeDasharray="1.5 1" />
              {WPTS.map((p) => (
                <g key={p.name} transform={`translate(${p.x}, ${p.y})`}>
                  <circle r="0.9" fill="oklch(0.32 0.08 250)" />
                  <text x="1.5" y="0.5" fontSize="2" fill="oklch(0.22 0.04 250)" fontFamily="monospace">{p.name}</text>
                </g>
              ))}
              {/* Aircraft halfway */}
              <g transform={`translate(${WPTS[2].x}, ${WPTS[2].y}) rotate(-30)`}>
                <polygon points="0,-2 1.6,1.8 0,1 -1.6,1.8" fill="oklch(0.55 0.18 220)" stroke="#0c4a6e" strokeWidth="0.2" />
              </g>
            </svg>
          </div>
        </GlassCard>
        <GlassCard>
          <SectionTitle eyebrow="Plan" title="Waypoints" />
          <ol className="space-y-2 font-mono text-sm">
            {WPTS.map((w, i) => (
              <li key={w.name} className="flex justify-between rounded border border-border bg-card/60 p-2">
                <span><span className="text-muted-foreground mr-2">{(i + 1).toString().padStart(2, "0")}</span>{w.name}</span>
                <span className="text-muted-foreground">{[ "FL000", "FL220", "FL360", "FL380", "FL380", "FL000"][i]}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-md bg-secondary/50 p-3 font-mono text-xs">
            <div className="text-muted-foreground">SID</div><div>PEXAR1B · RWY 09L</div>
            <div className="mt-2 text-muted-foreground">STAR</div><div>IVURA1A · RWY 12L</div>
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
