import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Plane, Truck, AlertTriangle, ZoomIn, ZoomOut, Maximize2, Cloud } from "lucide-react";
import { GATES, SERVICE_VEHICLES } from "@/lib/blrData";
import { useBLRWeather, weatherDescription } from "@/lib/liveFeeds";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Airport topology  (viewBox 0 0 1000 560 — BLR-inspired)            */
/* ------------------------------------------------------------------ */

// Runways: two parallel east-west strips
const RWY = {
  north: { x: 60, y: 90, w: 880, h: 26, id: "09L/27R", mode: "DEPARTURES" },
  south: { x: 60, y: 450, w: 880, h: 26, id: "09R/27L", mode: "ARRIVALS" },
};

// Holding points before runway entry
const HOLD_NORTH = { x: 880, y: 150 };
const HOLD_SOUTH_ARR_EXIT = { x: 120, y: 410 };

// Apron / terminal stand strips
const T1 = { x: 220, y: 230, w: 240, h: 80 };
const T2 = { x: 540, y: 230, w: 240, h: 80 };

type ACState =
  | "PARKED"
  | "BOARDING"
  | "PUSHBACK"
  | "TAXI OUT"
  | "HOLDING"
  | "TAKEOFF ROLL"
  | "LANDING ROLL"
  | "TAXI IN"
  | "ARRIVING GATE";

interface Waypoint { x: number; y: number; state: ACState; pause?: number /* seconds at this node */ }

interface AC {
  id: string;
  callsign: string;
  type: string;
  gate: string;
  route: Waypoint[];
  // runtime
  segIdx: number;
  segT: number;          // 0..1 along current segment
  pauseLeft: number;     // seconds waiting at waypoint
  speed: number;         // world units / second
  state: ACState;
  loop: boolean;
}

// Build a realistic departure route: gate -> pushback -> taxi to threshold -> hold -> takeoff
function departureRoute(gateX: number, gateY: number): Waypoint[] {
  return [
    { x: gateX, y: gateY, state: "BOARDING", pause: 8 },
    { x: gateX, y: gateY + 40, state: "PUSHBACK", pause: 2 },
    { x: gateX, y: 380, state: "TAXI OUT" },          // join south taxiway
    { x: 860, y: 380, state: "TAXI OUT" },            // taxi east
    { x: 860, y: 150, state: "TAXI OUT" },            // turn north
    { x: HOLD_NORTH.x, y: HOLD_NORTH.y, state: "HOLDING", pause: 5 },
    { x: 880, y: 103, state: "TAKEOFF ROLL" },        // line up
    { x: 80, y: 103, state: "TAKEOFF ROLL" },         // roll west
  ];
}

// Arrival: land on south runway -> taxi to gate
function arrivalRoute(gateX: number, gateY: number): Waypoint[] {
  return [
    { x: 920, y: 463, state: "LANDING ROLL" },
    { x: 140, y: 463, state: "LANDING ROLL" },
    { x: HOLD_SOUTH_ARR_EXIT.x, y: HOLD_SOUTH_ARR_EXIT.y, state: "TAXI IN", pause: 1 },
    { x: gateX, y: 380, state: "TAXI IN" },
    { x: gateX, y: gateY + 30, state: "ARRIVING GATE" },
    { x: gateX, y: gateY, state: "PARKED", pause: 12 },
  ];
}

const INITIAL_AC: AC[] = [
  {
    id: "IGO2134", callsign: "IGO2134", type: "A320neo", gate: "T1-G05",
    route: departureRoute(280, 280),
    segIdx: 0, segT: 0, pauseLeft: 8, speed: 24, state: "BOARDING", loop: true,
  },
  {
    id: "UAE565", callsign: "UAE565", type: "B77W", gate: "T2-G22",
    route: departureRoute(640, 280),
    segIdx: 2, segT: 0.3, pauseLeft: 0, speed: 28, state: "TAXI OUT", loop: true,
  },
  {
    id: "QTR572", callsign: "QTR572", type: "B77W", gate: "T2-G24",
    route: arrivalRoute(700, 280),
    segIdx: 0, segT: 0.2, pauseLeft: 0, speed: 60, state: "LANDING ROLL", loop: true,
  },
  {
    id: "AIC505", callsign: "AIC505", type: "A321", gate: "T2-G20",
    route: arrivalRoute(600, 280),
    segIdx: 2, segT: 0.5, pauseLeft: 0, speed: 22, state: "TAXI IN", loop: true,
  },
  {
    id: "IGO5421", callsign: "IGO5421", type: "A320", gate: "T1-G10",
    route: departureRoute(360, 280),
    segIdx: 0, segT: 0, pauseLeft: 8, speed: 22, state: "BOARDING", loop: true,
  },
  {
    id: "VTI861", callsign: "VTI861", type: "A320neo", gate: "T1-G12",
    route: departureRoute(420, 280),
    segIdx: 0, segT: 0, pauseLeft: 6, speed: 22, state: "PARKED", loop: true,
  },
];

const STATE_COLOR: Record<ACState, string> = {
  PARKED: "#94a3b8",
  BOARDING: "#60a5fa",
  PUSHBACK: "#a78bfa",
  "TAXI OUT": "#22d3ee",
  HOLDING: "#fbbf24",
  "TAKEOFF ROLL": "#34d399",
  "LANDING ROLL": "#f97316",
  "TAXI IN": "#22d3ee",
  "ARRIVING GATE": "#60a5fa",
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AirportTwin({
  emergencyMode = false,
  compact = false,
}: { emergencyMode?: boolean; compact?: boolean }) {
  const [aircraft, setAircraft] = useState<AC[]>(INITIAL_AC);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showWeather, setShowWeather] = useState(true);
  const dragRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const { data: wx } = useBLRWeather();

  /* rAF animation loop — smooth, framerate-independent */
  useEffect(() => {
    const step = (ts: number) => {
      const last = lastTsRef.current ?? ts;
      const dtMs = Math.min(64, ts - last); // clamp to avoid jumps on tab focus
      const dt = dtMs / 1000;
      lastTsRef.current = ts;

      setAircraft((prev) =>
        prev.map((ac) => {
          let { segIdx, segT, pauseLeft, state } = ac;
          if (pauseLeft > 0) {
            return { ...ac, pauseLeft: Math.max(0, pauseLeft - dt) };
          }
          const a = ac.route[segIdx];
          const b = ac.route[segIdx + 1];
          if (!b) {
            if (ac.loop) return { ...ac, segIdx: 0, segT: 0, state: ac.route[0].state, pauseLeft: ac.route[0].pause ?? 0 };
            return ac;
          }
          const segLen = Math.hypot(b.x - a.x, b.y - a.y);
          if (segLen === 0) return { ...ac, segIdx: segIdx + 1, segT: 0 };
          const advance = (ac.speed * dt) / segLen;
          let newT = segT + advance;
          let newSeg = segIdx;
          let newState = state;
          let newPause = 0;
          while (newT >= 1) {
            newSeg += 1;
            newT -= 1;
            const next = ac.route[newSeg];
            const after = ac.route[newSeg + 1];
            if (!after) {
              if (ac.loop) { newSeg = 0; newT = 0; newState = ac.route[0].state; newPause = ac.route[0].pause ?? 0; break; }
              newT = 0; break;
            }
            newState = next.state;
            if (next.pause) { newPause = next.pause; newT = 0; break; }
          }
          return { ...ac, segIdx: newSeg, segT: Math.min(1, Math.max(0, newT)), state: newState, pauseLeft: newPause };
        }),
      );
    rafRef.current = requestAnimationFrame(step);
    void step;
    };
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); lastTsRef.current = null; };
  }, []);

  const positions = useMemo(() =>
    aircraft.map((ac) => {
      const a = ac.route[ac.segIdx];
      const b = ac.route[ac.segIdx + 1] ?? a;
      const t = ac.pauseLeft > 0 ? 0 : ac.segT;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      const heading = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      return { ac, x, y, heading };
    }),
  [aircraft]);

  /* Controls */
  const onWheel: React.WheelEventHandler = (e) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.6, Math.min(3, z + (e.deltaY > 0 ? -0.08 : 0.08))));
  };
  const onPointerDown: React.PointerEventHandler = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, startX: pan.x, startY: pan.y };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove: React.PointerEventHandler = (e) => {
    if (!dragRef.current) return;
    setPan({ x: dragRef.current.startX + (e.clientX - dragRef.current.x), y: dragRef.current.startY + (e.clientY - dragRef.current.y) });
  };
  const onPointerUp = () => { dragRef.current = null; };
  const resetView = useCallback(() => { setZoom(1); setPan({ x: 0, y: 0 }); }, []);

  // Runway occupancy: any aircraft currently on a runway state
  const rwyNorthOcc = aircraft.some((a) => a.state === "TAKEOFF ROLL");
  const rwySouthOcc = aircraft.some((a) => a.state === "LANDING ROLL");

  const selected = positions.find((p) => p.ac.id === selectedId) ?? null;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-border bg-[#0b1424] shadow-elevated select-none",
        compact ? "h-[360px]" : "h-[640px]",
      )}
      onWheel={onWheel}
    >
      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 font-mono text-[10px] uppercase tracking-wider">
        <div className="space-y-0.5 text-cyan-300">
          <div className="font-semibold">VOBL · BLR DIGITAL TWIN</div>
          <div className="text-white/55">13.1986° N · 77.7066° E · ELEV 3000 FT</div>
          <div className="text-white/55">{aircraft.length} active movements · zoom {zoom.toFixed(2)}×</div>
        </div>
        <div className="flex items-center gap-2">
          {showWeather && (
            <div className="rounded-md border border-white/10 bg-black/50 px-2.5 py-1 text-white/80 backdrop-blur">
              <div className="flex items-center gap-1.5"><Cloud className="h-3 w-3" /> {weatherDescription(wx.weatherCode)}</div>
              <div className="mt-0.5 text-[9px] text-white/60">{wx.temperature.toFixed(0)}°C · WIND {Math.round(wx.windDirection)}°/{Math.round(wx.windSpeed)}kt</div>
            </div>
          )}
          <div className="flex items-center gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-1 text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE TWIN
          </div>
        </div>
      </div>

      {/* Control buttons */}
      <div className="absolute right-4 top-24 z-20 flex flex-col gap-1 rounded-md border border-white/10 bg-black/50 p-1 backdrop-blur">
        <button onClick={() => setZoom((z) => Math.min(3, z + 0.2))} className="rounded p-1.5 text-white/70 hover:bg-white/10 hover:text-white" title="Zoom in"><ZoomIn className="h-3.5 w-3.5" /></button>
        <button onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} className="rounded p-1.5 text-white/70 hover:bg-white/10 hover:text-white" title="Zoom out"><ZoomOut className="h-3.5 w-3.5" /></button>
        <button onClick={resetView} className="rounded p-1.5 text-white/70 hover:bg-white/10 hover:text-white" title="Reset view"><Maximize2 className="h-3.5 w-3.5" /></button>
        <button onClick={() => setShowWeather((s) => !s)} className={cn("rounded p-1.5 hover:bg-white/10", showWeather ? "text-cyan-300" : "text-white/50")} title="Toggle weather"><Cloud className="h-3.5 w-3.5" /></button>
      </div>

      {emergencyMode && <div className="pointer-events-none absolute inset-0 z-30 animate-pulse border-4 border-red-500/60" />}

      {/* SVG canvas */}
      <svg
        viewBox="0 0 1000 560"
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "center", transition: dragRef.current ? "none" : "transform 120ms ease-out" }}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {/* Grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.06)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="1000" height="560" fill="url(#grid)" />

        {/* Runways */}
        {[RWY.north, RWY.south].map((r) => (
          <g key={r.id}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#1e293b" stroke="#334155" strokeWidth="1" rx="2" />
            {/* centerline */}
            <line x1={r.x + 10} y1={r.y + r.h / 2} x2={r.x + r.w - 10} y2={r.y + r.h / 2}
              stroke="#fafafa" strokeWidth="1.2" strokeDasharray="14 10" opacity="0.75" />
            {/* thresholds */}
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={r.x + 6 + i * 4} y={r.y + 3} width="2" height={r.h - 6} fill="#fafafa" opacity="0.8" />
            ))}
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={r.x + r.w - 14 - i * 4} y={r.y + 3} width="2" height={r.h - 6} fill="#fafafa" opacity="0.8" />
            ))}
            {/* labels */}
            <text x={r.x + 16} y={r.y - 6} fontSize="11" fontFamily="monospace" fill="#7dd3fc" fontWeight="600">{r.id.split("/")[0]}</text>
            <text x={r.x + r.w - 40} y={r.y - 6} fontSize="11" fontFamily="monospace" fill="#7dd3fc" fontWeight="600">{r.id.split("/")[1]}</text>
            <text x={r.x + r.w / 2} y={r.y + r.h + 14} fontSize="9" fontFamily="monospace" fill="#64748b" textAnchor="middle">{r.mode}</text>
          </g>
        ))}

        {/* Taxiways */}
        <g stroke="#334155" strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M 80 150 L 920 150" />
          <path d="M 80 380 L 920 380" />
          <path d="M 100 150 L 100 380" />
          <path d="M 280 150 L 280 230" />
          <path d="M 360 150 L 360 230" />
          <path d="M 420 150 L 420 230" />
          <path d="M 640 150 L 640 230" />
          <path d="M 700 150 L 700 230" />
          <path d="M 280 310 L 280 380" />
          <path d="M 360 310 L 360 380" />
          <path d="M 420 310 L 420 380" />
          <path d="M 640 310 L 640 380" />
          <path d="M 700 310 L 700 380" />
          <path d="M 860 150 L 860 380" />
        </g>
        {/* Taxiway centerlines (yellow) */}
        <g stroke="#facc15" strokeWidth="0.5" fill="none" strokeDasharray="6 4" opacity="0.7">
          <path d="M 80 150 L 920 150" />
          <path d="M 80 380 L 920 380" />
          <path d="M 860 150 L 860 380" />
        </g>

        {/* Holding point markings */}
        <g>
          <rect x={HOLD_NORTH.x - 4} y={HOLD_NORTH.y - 8} width="8" height="16" fill="#facc15" opacity="0.8" />
          <text x={HOLD_NORTH.x + 8} y={HOLD_NORTH.y + 2} fontSize="8" fontFamily="monospace" fill="#facc15">HOLD A1</text>
          <rect x={HOLD_SOUTH_ARR_EXIT.x - 4} y={HOLD_SOUTH_ARR_EXIT.y - 8} width="8" height="16" fill="#facc15" opacity="0.8" />
          <text x={HOLD_SOUTH_ARR_EXIT.x + 8} y={HOLD_SOUTH_ARR_EXIT.y + 2} fontSize="8" fontFamily="monospace" fill="#facc15">EXIT B2</text>
        </g>

        {/* Terminal buildings */}
        {[{ ...T1, label: "TERMINAL 1" }, { ...T2, label: "TERMINAL 2" }].map((t) => (
          <g key={t.label}>
            <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="#1e3a5f" stroke="#3b6fa0" strokeWidth="1.2" rx="3" />
            <rect x={t.x + 6} y={t.y + 6} width={t.w - 12} height={t.h - 12} fill="none" stroke="#3b6fa0" strokeWidth="0.5" opacity="0.5" rx="2" />
            <text x={t.x + t.w / 2} y={t.y + t.h / 2 + 4} fontSize="13" fontFamily="monospace" fill="#cfe6ff" textAnchor="middle" fontWeight="600">{t.label}</text>
          </g>
        ))}

        {/* Gates (small bays under terminals) */}
        {GATES.map((g, i) => {
          const inT1 = g.terminal === "T1";
          const cols = inT1 ? 8 : 8;
          const idx = i % cols;
          const base = inT1 ? T1 : T2;
          const x = base.x + 14 + idx * ((base.w - 28) / (cols - 1));
          const y = base.y + base.h + 6;
          const color = g.status === "OCCUPIED" ? "#ef4444" : g.status === "TURNAROUND" ? "#f59e0b" : "#10b981";
          return (
            <g key={g.id}>
              <rect x={x - 6} y={y} width="12" height="4" fill={color} opacity="0.9" />
              <text x={x} y={y + 14} fontSize="6" fontFamily="monospace" fill="#94a3b8" textAnchor="middle">{g.num}</text>
            </g>
          );
        })}

        {/* Service vehicles */}
        {SERVICE_VEHICLES.map((v, i) => {
          // map normalized coords -> svg
          const x = (v.x / 100) * 1000;
          const y = (v.y / 60) * 560;
          return (
            <g key={v.id} transform={`translate(${x}, ${y})`}>
              <rect x="-3" y="-2" width="6" height="4" fill="#fbbf24" rx="1" />
              <title>{v.id} · {v.type}</title>
            </g>
          );
        })}

        {/* Service road */}
        <path d="M 60 520 L 940 520" stroke="#475569" strokeWidth="2" strokeDasharray="3 3" opacity="0.5" />

        {/* Aircraft */}
        {positions.map(({ ac, x, y, heading }) => {
          const isSel = selectedId === ac.id;
          const isHover = hoverId === ac.id;
          const color = STATE_COLOR[ac.state];
          return (
            <g key={ac.id}
              transform={`translate(${x}, ${y}) rotate(${heading + 90})`}
              onClick={(e) => { e.stopPropagation(); setSelectedId(ac.id); }}
              onMouseEnter={() => setHoverId(ac.id)}
              onMouseLeave={() => setHoverId(null)}
              style={{ cursor: "pointer", transition: "opacity 200ms" }}>
              {(isSel || isHover) && <circle r="14" fill="none" stroke={color} strokeWidth="1" opacity="0.4" />}
              {/* aircraft silhouette */}
              <g>
                <polygon points="0,-7 1.2,-1 7,1.5 7,3 1.2,2 0.8,6 3,7 3,8 -3,8 -3,7 -0.8,6 -1.2,2 -7,3 -7,1.5 -1.2,-1"
                  fill={color} stroke="#0b1424" strokeWidth="0.4" />
              </g>
              {/* callsign label */}
              <g transform={`rotate(${-heading - 90})`}>
                <rect x="10" y="-6" width={ac.callsign.length * 5 + 6} height="11" fill="rgba(0,0,0,0.6)" rx="1.5" />
                <text x="13" y="2" fontSize="7" fontFamily="monospace" fill="#e2e8f0">{ac.callsign}</text>
              </g>
              <title>{ac.callsign} · {ac.type} · {ac.state}</title>
            </g>
          );
        })}

        {/* Runway occupancy indicators */}
        <g fontFamily="monospace" fontSize="9">
          <rect x="60" y="60" width="100" height="14" rx="2" fill={rwyNorthOcc ? "rgba(239,68,68,0.25)" : "rgba(16,185,129,0.2)"} stroke={rwyNorthOcc ? "#ef4444" : "#10b981"} strokeWidth="0.6" />
          <text x="110" y="70" fill={rwyNorthOcc ? "#fca5a5" : "#6ee7b7"} textAnchor="middle">09L/27R · {rwyNorthOcc ? "OCCUPIED" : "CLEAR"}</text>
          <rect x="60" y="490" width="100" height="14" rx="2" fill={rwySouthOcc ? "rgba(239,68,68,0.25)" : "rgba(16,185,129,0.2)"} stroke={rwySouthOcc ? "#ef4444" : "#10b981"} strokeWidth="0.6" />
          <text x="110" y="500" fill={rwySouthOcc ? "#fca5a5" : "#6ee7b7"} textAnchor="middle">09R/27L · {rwySouthOcc ? "OCCUPIED" : "CLEAR"}</text>
        </g>
      </svg>

      {/* Selected info card */}
      {selected && (
        <div className="absolute bottom-4 left-4 z-30 min-w-[240px] rounded-lg border border-white/10 bg-black/75 p-3 font-mono text-[11px] text-white shadow-xl backdrop-blur">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-300">
              <Plane className="h-3.5 w-3.5" /> {selected.ac.callsign}
            </div>
            <button onClick={() => setSelectedId(null)} className="text-[10px] text-white/50 hover:text-white">close</button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
            <div className="text-white/50">TYPE</div><div>{selected.ac.type}</div>
            <div className="text-white/50">GATE</div><div>{selected.ac.gate}</div>
            <div className="text-white/50">STATE</div><div style={{ color: STATE_COLOR[selected.ac.state] }}>{selected.ac.state}</div>
            <div className="text-white/50">SPEED</div><div>{selected.ac.speed} u/s</div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="pointer-events-none absolute bottom-4 right-4 z-20 space-y-1 rounded-md border border-white/10 bg-black/55 px-3 py-2 font-mono text-[10px] text-white/80 backdrop-blur">
        <div className="mb-1 text-[9px] uppercase tracking-wider text-white/50">Aircraft state</div>
        {(["TAXI OUT", "HOLDING", "TAKEOFF ROLL", "LANDING ROLL", "BOARDING"] as ACState[]).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-sm" style={{ background: STATE_COLOR[s] }} />{s}
          </div>
        ))}
        <div className="mt-1.5 flex items-center gap-2"><Truck className="h-3 w-3 text-amber-400" /> Service veh.</div>
        {emergencyMode && <div className="mt-1 flex items-center gap-2 text-red-400"><AlertTriangle className="h-3 w-3" /> EMERGENCY</div>}
      </div>
    </div>
  );
}
