import { useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard } from "@/components/common";
import { cn } from "@/lib/utils";

const POIS = [
  { id: 1, x: 22, y: 38, label: "Security", kind: "sec" },
  { id: 2, x: 50, y: 36, label: "Lounge", kind: "lounge" },
  { id: 3, x: 70, y: 40, label: "Food Court", kind: "food" },
  { id: 4, x: 35, y: 60, label: "Gate 12", kind: "gate" },
  { id: 5, x: 60, y: 62, label: "Gate 22", kind: "gate" },
  { id: 6, x: 80, y: 58, label: "Shops", kind: "shop" },
];

export default function TerminalMap() {
  const [terminal, setTerminal] = useState<"T1" | "T2">("T2");
  return (
    <DashboardShell title="Terminal map" subtitle="Wayfinding · BLR Terminal 2"
      roleLabel="PASSENGER" role="passenger">
      <div className="mb-4 inline-flex rounded-lg border border-border bg-card p-1">
        {(["T1", "T2"] as const).map((t) => (
          <button key={t} onClick={() => setTerminal(t)}
            className={cn("px-4 py-1.5 text-xs font-medium uppercase tracking-wider rounded-md",
              terminal === t ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            Terminal {t.slice(1)}
          </button>
        ))}
      </div>
      <GlassCard className="p-0">
        <svg viewBox="0 0 100 80" className="h-[560px] w-full">
          <defs>
            <pattern id="floor" width="4" height="4" patternUnits="userSpaceOnUse">
              <path d="M 4 0 L 0 0 0 4" fill="none" stroke="#c7d2fe" strokeWidth="0.15" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="100" height="80" fill="url(#floor)" opacity="0.4" />
          {/* Terminal block */}
          <rect x="8" y="25" width="84" height="40" rx="2" fill="#dbeafe" stroke="#3b82f6" strokeWidth="0.3" />
          <text x="50" y="22" textAnchor="middle" fontSize="2.2" fill="#1e3a8a" fontFamily="monospace">TERMINAL {terminal.slice(1)} — KEMPEGOWDA INTL</text>
          {/* Walkway */}
          <line x1="12" y1="45" x2="88" y2="45" stroke="#3b82f6" strokeWidth="0.4" strokeDasharray="1 1" />
          {/* Gates north */}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <rect x={14 + i * 9} y="28" width="6" height="4" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="0.2" />
              <text x={17 + i * 9} y="31" fontSize="1.4" textAnchor="middle" fill="#1e3a8a" fontFamily="monospace">G{i + 1}</text>
            </g>
          ))}
          {/* Gates south */}
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i}>
              <rect x={14 + i * 9} y="58" width="6" height="4" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="0.2" />
              <text x={17 + i * 9} y="61" fontSize="1.4" textAnchor="middle" fill="#1e3a8a" fontFamily="monospace">G{i + 9}</text>
            </g>
          ))}
          {POIS.map((p) => (
            <g key={p.id} transform={`translate(${p.x}, ${p.y})`}>
              <circle r="1.4" fill="#22d3ee" stroke="#0e7490" strokeWidth="0.2" />
              <text x="2" y="0.6" fontSize="1.4" fill="#0e7490" fontFamily="monospace">{p.label}</text>
            </g>
          ))}
          {/* Your location */}
          <g transform="translate(40, 45)">
            <circle r="2.2" fill="#ef4444" opacity="0.25" className="animate-radar-pulse" />
            <circle r="1.2" fill="#ef4444" />
            <text x="2.5" y="0.6" fontSize="1.5" fill="#991b1b" fontFamily="monospace" fontWeight="bold">YOU</text>
          </g>
        </svg>
      </GlassCard>
    </DashboardShell>
  );
}
