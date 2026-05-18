import { useEffect, useRef, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, SectionTitle, LiveDot } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Upload, Radar, Flame, Eye, AlertTriangle, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTicker } from "@/lib/liveFeeds";

type Mode = "camera" | "upload" | "thermal" | "radar";

interface Detection { x: number; y: number; w: number; h: number; conf: number; id: number; }
interface EventLog { t: string; msg: string; severity: "info" | "warn" | "crit"; }

// deterministic pseudo-random based on time for realistic motion
function genDetections(seed: number): Detection[] {
  const n = 1 + Math.floor((Math.sin(seed * 0.3) + 1) * 3);
  const dets: Detection[] = [];
  for (let i = 0; i < n; i++) {
    const s = seed + i * 17;
    const x = (Math.sin(s * 0.21) + 1) * 0.4 + 0.05;
    const y = (Math.cos(s * 0.17) + 1) * 0.35 + 0.1;
    const w = 0.04 + ((s % 7) / 100);
    const h = 0.04 + ((s % 5) / 100);
    const conf = 0.62 + ((Math.abs(Math.sin(s)) * 0.36));
    dets.push({ x, y, w, h, conf, id: i });
  }
  return dets;
}

function threatLevel(n: number, avgConf: number): { level: string; color: string; score: number } {
  const score = Math.min(100, Math.round(n * 12 + avgConf * 40));
  if (score > 75) return { level: "CRITICAL", color: "text-destructive", score };
  if (score > 50) return { level: "HIGH", color: "text-destructive", score };
  if (score > 25) return { level: "MEDIUM", color: "text-warning", score };
  return { level: "LOW", color: "text-success", score };
}

export default function BirdHazard() {
  const [mode, setMode] = useState<Mode>("camera");
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [events, setEvents] = useState<EventLog[]>([
    { t: time(), msg: "BHCT system armed · scanning runway 09L threshold", severity: "info" },
  ]);
  const tick = useTicker(220);
  const dets = genDetections(tick);
  const avgConf = dets.reduce((s, d) => s + d.conf, 0) / Math.max(1, dets.length);
  const threat = threatLevel(dets.length, avgConf);

  // Draw detection overlay
  useEffect(() => {
    const c = canvasRef.current;
    const v = videoRef.current;
    if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    const w = c.width = c.clientWidth;
    const h = c.height = c.clientHeight;
    ctx.clearRect(0, 0, w, h);
    if (mode === "radar") return;
    dets.forEach((d) => {
      const x = d.x * w, y = d.y * h, bw = d.w * w, bh = d.h * h;
      ctx.strokeStyle = d.conf > 0.85 ? "#ef4444" : "#22d3ee";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, bw, bh);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.font = "11px monospace";
      ctx.fillText(`BIRD ${(d.conf * 100).toFixed(0)}%`, x, y - 4);
    });
    // scan line
    const sy = ((tick * 4) % h);
    ctx.strokeStyle = "rgba(34,211,238,0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(w, sy); ctx.stroke();
    void v;
  }, [tick, mode, dets]);

  useEffect(() => {
    if (threat.level === "CRITICAL" && events[0]?.msg.indexOf("CRITICAL") === -1) {
      setEvents((e) => [{ t: time(), msg: `CRITICAL · ${dets.length} birds detected near runway threshold`, severity: "crit" as const }, ...e].slice(0, 30));
    } else if (threat.level === "HIGH" && events[0]?.msg.indexOf("HIGH") === -1) {
      setEvents((e) => [{ t: time(), msg: `HIGH · flock activity, advisory issued`, severity: "warn" as const }, ...e].slice(0, 30));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threat.level]);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setVideoSrc(URL.createObjectURL(f));
    setMode("upload");
    setEvents((ev) => [{ t: time(), msg: `Video ingested: ${f.name}`, severity: "info" }, ...ev]);
  };

  const triggerDeterrent = () => {
    toast.success("Sonic deterrent triggered · 12kHz pulse, 8s");
    setEvents((ev) => [{ t: time(), msg: "Sonic deterrent activated — runway 09L threshold", severity: "warn" }, ...ev]);
  };

  return (
    <DashboardShell title="Bird Hazard AI" subtitle="AI-driven avian detection & deterrent · RWY 09L approach"
      roleLabel="CAPTAIN" role="captain" rightSlot={<LiveDot label="ARMED" color="warning" />}>

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { m: "camera", l: "Live Cam Sim", I: Eye },
          { m: "upload", l: "Upload Video", I: Upload },
          { m: "thermal", l: "Thermal", I: Flame },
          { m: "radar", l: "Radar", I: Radar },
        ].map(({ m, l, I }) => (
          <button key={m} onClick={() => setMode(m as Mode)}
            className={cn("inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-mono uppercase tracking-wider",
              mode === m ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:bg-accent/10")}>
            <I className="h-3.5 w-3.5" /> {l}
          </button>
        ))}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-xs hover:bg-accent/10">
          <Upload className="h-3.5 w-3.5" /> Upload runway/takeoff video
          <input type="file" accept="video/*" className="hidden" onChange={onUpload} />
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <GlassCard className="p-0">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-black scanline">
            {mode === "radar" ? (
              <RadarView dets={dets} tick={tick} />
            ) : (
              <>
                {videoSrc || mode === "camera" ? (
                  <video
                    ref={videoRef}
                    src={videoSrc ?? undefined}
                    autoPlay muted loop playsInline
                    className={cn("h-full w-full object-cover",
                      mode === "thermal" && "[filter:hue-rotate(200deg)_saturate(3)_contrast(1.4)_brightness(0.8)]")}
                    poster="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'><rect width='16' height='9' fill='%23071021'/></svg>"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/40">
                    <div className="text-center font-mono text-xs uppercase tracking-wider">
                      <Upload className="mx-auto mb-2 h-8 w-8" />
                      Upload a runway / takeoff / landing video to begin analysis
                    </div>
                  </div>
                )}
                <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
                {/* HUD */}
                <div className="pointer-events-none absolute inset-0 z-10 text-white">
                  <div className="absolute left-3 top-3 space-y-1 font-mono text-[10px] uppercase tracking-wider">
                    <div className="text-accent">BHCT // BLR · RWY 09L</div>
                    <div className="text-white/70">{time()} · mode {mode.toUpperCase()}</div>
                  </div>
                  <div className="absolute right-3 top-3 rounded-md bg-black/60 px-2 py-1 font-mono text-[10px]">
                    DETECTIONS: <span className="text-accent">{dets.length}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 rounded-md bg-black/60 px-2 py-1 font-mono text-[10px]">
                    AVG CONF: <span className="text-accent">{(avgConf * 100).toFixed(0)}%</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <SectionTitle eyebrow="Threat" title={`AI Hazard score`} />
            <div className="flex items-end gap-3">
              <div className={"text-5xl font-mono font-bold " + threat.color}>{threat.score}</div>
              <div className={"mb-1 text-sm font-mono " + threat.color}>{threat.level}</div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
              <div className={cn("h-full transition-all", threat.score > 50 ? "bg-destructive" : threat.score > 25 ? "bg-warning" : "bg-success")}
                style={{ width: `${threat.score}%` }} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <Stat label="Birds detected" value={dets.length} />
              <Stat label="Avg confidence" value={`${(avgConf * 100).toFixed(0)}%`} />
              <Stat label="Sector" value="09L THR" />
              <Stat label="Mode" value={mode.toUpperCase()} />
            </div>
            <Button onClick={triggerDeterrent} className="mt-4 w-full" variant={threat.score > 50 ? "destructive" : "default"}>
              <Volume2 className="mr-1.5 h-3.5 w-3.5" /> Trigger sonic deterrent
            </Button>
          </GlassCard>

          <GlassCard>
            <SectionTitle eyebrow="AI" title="Pilot recommendations" />
            <ul className="space-y-2 text-sm">
              {threat.score > 50 ? (
                <>
                  <Rec text="HOLD before lineup · advise tower of bird activity" warn />
                  <Rec text="Request delayed clearance until BHCT confirms clear" warn />
                  <Rec text="Brief crew on potential bird-strike, ENG fail procedure" />
                </>
              ) : threat.score > 25 ? (
                <>
                  <Rec text="Monitor approach lights · be ready for go-around" />
                  <Rec text="Increase rotation speed margin by 5 kt" />
                </>
              ) : (
                <>
                  <Rec text="Continue normal operations" />
                  <Rec text="Maintain BHCT vigilance during rotation" />
                </>
              )}
            </ul>
          </GlassCard>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="Timeline" title="Event log" />
          <div className="max-h-[260px] space-y-1.5 overflow-y-auto font-mono text-xs">
            {events.map((e, i) => (
              <div key={i} className={cn("flex gap-3 rounded border-l-2 bg-card/60 px-3 py-1.5",
                e.severity === "crit" ? "border-destructive" :
                e.severity === "warn" ? "border-warning" : "border-accent")}>
                <span className="text-muted-foreground">{e.t}</span>
                <span>{e.msg}</span>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard>
          <SectionTitle eyebrow="System" title="AI model & system status" />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="Model" value="YOLOv8-Bird-v3" />
            <Stat label="Inference" value="14 ms" />
            <Stat label="Camera" value="EO/IR + Radar" />
            <Stat label="Range" value="2.4 km" />
            <Stat label="False positive" value="0.6%" />
            <Stat label="Uptime" value="99.97%" />
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-md bg-warning/15 px-3 py-2 text-xs">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" />
            Simulated inference for demo purposes
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}

function RadarView({ dets, tick }: { dets: Detection[]; tick: number }) {
  return (
    <div className="relative h-full w-full bg-[oklch(0.12_0.03_240)]">
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full">
        {[25, 50, 75, 95].map((r) => (
          <circle key={r} cx="0" cy="0" r={r} fill="none" stroke="oklch(0.72 0.14 220 / 0.3)" strokeWidth="0.4" />
        ))}
        <line x1="-95" y1="0" x2="95" y2="0" stroke="oklch(0.72 0.14 220 / 0.2)" strokeWidth="0.3" />
        <line x1="0" y1="-95" x2="0" y2="95" stroke="oklch(0.72 0.14 220 / 0.2)" strokeWidth="0.3" />
        <g className="animate-radar-sweep" style={{ transformOrigin: "0 0" }}>
          <defs>
            <linearGradient id="rsweep" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="oklch(0.72 0.14 220 / 0.55)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path d="M 0,0 L 95,0 A 95,95 0 0 1 67,67 Z" fill="url(#rsweep)" />
        </g>
        {dets.map((d) => {
          const x = (d.x - 0.5) * 160;
          const y = (d.y - 0.5) * 160;
          return (
            <g key={d.id}>
              <circle cx={x} cy={y} r="2" fill="#22d3ee" />
              <circle cx={x} cy={y} r={3 + (tick % 8)} fill="none" stroke="#22d3ee" strokeWidth="0.4" opacity={0.5} />
              <text x={x + 3} y={y - 2} fontSize="3" fill="#7dd3fc" fontFamily="monospace">{(d.conf * 100).toFixed(0)}%</text>
            </g>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] uppercase text-accent">
        BHCT RADAR · 2.4km range · 09L
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded border border-border bg-card/60 p-2">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className="font-mono">{value}</div>
    </div>
  );
}

function Rec({ text, warn }: { text: string; warn?: boolean }) {
  return (
    <li className={cn("rounded-md border-l-2 bg-card/60 px-3 py-2",
      warn ? "border-destructive text-destructive" : "border-accent")}>
      {text}
    </li>
  );
}

function time() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
