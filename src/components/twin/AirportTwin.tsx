import { useEffect, useRef, useState } from "react";
import { Plane, Truck, AlertTriangle } from "lucide-react";
import { GATES, SERVICE_VEHICLES } from "@/lib/blrData";
import { useTicker } from "@/lib/liveFeeds";
import { cn } from "@/lib/utils";

interface MovingAircraft {
  id: string;
  callsign: string;
  path: { x: number; y: number }[];
  speed: number; // segs/sec
  progress: number; // 0..1
  status: "TAXI OUT" | "TAXI IN" | "LANDING ROLL";
}

const initialAircraft: MovingAircraft[] = [
  { id: "IGO2134", callsign: "IGO2134", path: [{ x: 30, y: 28 }, { x: 30, y: 18 }, { x: 88, y: 18 }, { x: 88, y: 14 }], speed: 0.04, progress: 0.1, status: "TAXI OUT" },
  { id: "UAE565", callsign: "UAE565", path: [{ x: 60, y: 40 }, { x: 60, y: 46 }, { x: 88, y: 46 }, { x: 88, y: 42 }], speed: 0.035, progress: 0.4, status: "TAXI OUT" },
  { id: "QTR572", callsign: "QTR572", path: [{ x: 8, y: 14 }, { x: 60, y: 14 }, { x: 60, y: 18 }, { x: 58, y: 38 }], speed: 0.05, progress: 0.7, status: "TAXI IN" },
  { id: "IGO732", callsign: "IGO732", path: [{ x: 5, y: 18 }, { x: 50, y: 18 }, { x: 75, y: 18 }, { x: 90, y: 18 }], speed: 0.07, progress: 0.2, status: "LANDING ROLL" },
];

function interpolate(a: { x: number; y: number }, b: { x: number; y: number }, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function positionFor(ac: MovingAircraft) {
  const segs = ac.path.length - 1;
  const t = ac.progress * segs;
  const i = Math.min(Math.floor(t), segs - 1);
  const local = t - i;
  const p = interpolate(ac.path[i], ac.path[i + 1], local);
  const dx = ac.path[i + 1].x - ac.path[i].x;
  const dy = ac.path[i + 1].y - ac.path[i].y;
  const heading = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { ...p, heading };
}

export default function AirportTwin({ emergencyMode = false, compact = false }: { emergencyMode?: boolean; compact?: boolean }) {
  const [aircraft, setAircraft] = useState(initialAircraft);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const tick = useTicker(80);

  useEffect(() => {
    setAircraft((prev) =>
      prev.map((a) => ({ ...a, progress: a.progress + a.speed * 0.08 >= 1 ? 0 : a.progress + a.speed * 0.08 })),
    );
  }, [tick]);

  const onWheel: React.WheelEventHandler = (e) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.6, Math.min(3, z + (e.deltaY > 0 ? -0.1 : 0.1))));
  };

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-border bg-[oklch(0.18_0.04_250)] shadow-elevated",
        compact ? "h-[360px]" : "h-[640px]",
      )}
      onWheel={onWheel}
      onPointerDown={(e) => (dragRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y })}
      onPointerMove={(e) => { if (dragRef.current) setPan({ x: e.clientX - dragRef.current.x, y: e.clientY - dragRef.current.y }); }}
      onPointerUp={() => (dragRef.current = null)}
      onPointerLeave={() => (dragRef.current = null)}
    >
      {/* Overlay HUD */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="absolute left-4 top-4 flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
          <div>VOBL · BLR DIGITAL TWIN</div>
          <div className="text-white/60">13.1986° N · 77.7066° E</div>
          <div className="text-white/60">{aircraft.length} active · zoom {zoom.toFixed(1)}×</div>
        </div>
        <div className="absolute right-4 top-4 flex items-center gap-2 rounded-md bg-black/40 px-2 py-1 font-mono text-[10px] text-white/80">
          <span className="h-1.5 w-1.5 animate-blink-soft rounded-full bg-success" />
          LIVE TWIN
        </div>
        {emergencyMode && (
          <div className="absolute inset-0 animate-blink-soft border-4 border-destructive/60" />
        )}
      </div>

      <svg
        viewBox="0 0 100 60"
        className="absolute inset-0 h-full w-full grid-bg-dark"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "center" }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Runways */}
        <g>
          {/* RWY 09L/27R - upper */}
          <rect x="5" y="13" width="90" height="3" fill="#1a1a1a" stroke="#3b4a6b" strokeWidth="0.1" />
          <text x="6" y="15.4" fontSize="1.3" fill="#9bd4ff" fontFamily="monospace">09L</text>
          <text x="92" y="15.4" fontSize="1.3" fill="#9bd4ff" fontFamily="monospace">27R</text>
          {/* Dashed centerline */}
          <line x1="6" y1="14.5" x2="94" y2="14.5" stroke="#fff" strokeWidth="0.08" strokeDasharray="1 1" />

          {/* RWY 09R/27L - lower */}
          <rect x="5" y="44" width="90" height="3" fill="#1a1a1a" stroke="#3b4a6b" strokeWidth="0.1" />
          <text x="6" y="46.4" fontSize="1.3" fill="#9bd4ff" fontFamily="monospace">09R</text>
          <text x="92" y="46.4" fontSize="1.3" fill="#9bd4ff" fontFamily="monospace">27L</text>
          <line x1="6" y1="45.5" x2="94" y2="45.5" stroke="#fff" strokeWidth="0.08" strokeDasharray="1 1" />
        </g>

        {/* Runway edge lights */}
        {Array.from({ length: 18 }, (_, i) => (
          <g key={i}>
            <circle cx={6 + i * 5} cy="13" r="0.18" fill="#ffe680" className="animate-runway-lights" style={{ animationDelay: `${i * 0.1}s` }} />
            <circle cx={6 + i * 5} cy="16" r="0.18" fill="#ffe680" className="animate-runway-lights" style={{ animationDelay: `${i * 0.1 + 0.3}s` }} />
            <circle cx={6 + i * 5} cy="44" r="0.18" fill="#ffe680" className="animate-runway-lights" style={{ animationDelay: `${i * 0.1 + 0.5}s` }} />
            <circle cx={6 + i * 5} cy="47" r="0.18" fill="#ffe680" className="animate-runway-lights" style={{ animationDelay: `${i * 0.1 + 0.7}s` }} />
          </g>
        ))}

        {/* Taxiways */}
        <g stroke="#2c3850" strokeWidth="0.6" fill="none">
          <path d="M 10,18 L 10,28 L 80,28 L 80,18" />
          <path d="M 10,44 L 10,38 L 80,38 L 80,44" />
          <path d="M 30,28 L 30,18" />
          <path d="M 60,28 L 60,18" />
          <path d="M 30,38 L 30,44" />
          <path d="M 60,38 L 60,44" />
        </g>

        {/* Apron */}
        <rect x="20" y="26" width="60" height="14" fill="#252f44" opacity="0.5" rx="0.5" />

        {/* Terminals */}
        <g>
          <rect x="22" y="30" width="22" height="6" fill="#3b4a6b" rx="0.4" />
          <text x="33" y="33.8" fontSize="1.4" fill="#cfe6ff" fontFamily="monospace" textAnchor="middle">T1</text>
          <rect x="56" y="30" width="22" height="6" fill="#3b4a6b" rx="0.4" />
          <text x="67" y="33.8" fontSize="1.4" fill="#cfe6ff" fontFamily="monospace" textAnchor="middle">T2</text>
        </g>

        {/* Gates (small markers) */}
        {GATES.slice(0, 16).map((g, i) => {
          const x = 23 + (i % 8) * 2.5;
          const y = i < 8 ? 29.5 : 36.5;
          return (
            <circle key={g.id} cx={x} cy={y} r="0.35"
              fill={g.status === "OCCUPIED" ? "#ff5252" : g.status === "TURNAROUND" ? "#ffb74d" : "#69f0ae"} />
          );
        })}
        {GATES.slice(16).map((g, i) => {
          const x = 57 + (i % 6) * 3;
          const y = i < 6 ? 29.5 : 36.5;
          return (
            <circle key={g.id} cx={x} cy={y} r="0.35"
              fill={g.status === "OCCUPIED" ? "#ff5252" : g.status === "TURNAROUND" ? "#ffb74d" : "#69f0ae"} />
          );
        })}

        {/* Service vehicles */}
        {SERVICE_VEHICLES.map((v) => (
          <g key={v.id} transform={`translate(${v.x}, ${v.y})`}>
            <circle r="0.55" fill="#ffd54f" />
            <title>{v.id} · {v.type}</title>
          </g>
        ))}

        {/* Aircraft */}
        {aircraft.map((a) => {
          const p = positionFor(a);
          const isSel = selected === a.id;
          return (
            <g key={a.id} transform={`translate(${p.x}, ${p.y}) rotate(${p.heading})`}
              onClick={() => setSelected(a.id)} style={{ cursor: "pointer" }}>
              <polygon points="0,-0.9 0.7,0.8 0,0.4 -0.7,0.8" fill={isSel ? "#22d3ee" : "#7dd3fc"} stroke="#0ea5e9" strokeWidth="0.08" />
              <title>{a.callsign} — {a.status}</title>
            </g>
          );
        })}
      </svg>

      {/* Selected aircraft popup */}
      {selected && (() => {
        const ac = aircraft.find((a) => a.id === selected);
        if (!ac) return null;
        return (
          <div className="absolute bottom-4 left-4 z-30 rounded-lg bg-black/70 px-4 py-3 font-mono text-[11px] text-white backdrop-blur">
            <div className="flex items-center gap-2 text-accent">
              <Plane className="h-3 w-3" /> {ac.callsign}
            </div>
            <div className="mt-1 text-white/70">{ac.status} · progress {(ac.progress * 100).toFixed(0)}%</div>
            <button onClick={() => setSelected(null)} className="mt-1 text-[10px] text-accent underline">close</button>
          </div>
        );
      })()}

      {/* Legend */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-20 space-y-1 rounded-md bg-black/50 px-3 py-2 font-mono text-[10px] text-white/80">
        <div className="flex items-center gap-2"><Plane className="h-3 w-3 text-accent" /> Aircraft</div>
        <div className="flex items-center gap-2"><Truck className="h-3 w-3 text-warning" /> Service Veh.</div>
        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-success" /> Gate Free</div>
        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-destructive" /> Occupied</div>
        {emergencyMode && <div className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-3 w-3" /> EMERGENCY</div>}
      </div>
    </div>
  );
}
