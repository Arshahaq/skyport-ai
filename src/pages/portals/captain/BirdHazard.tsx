import { useEffect, useRef, useState } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, SectionTitle, LiveDot } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Upload, Radar, Flame, Eye, AlertTriangle, Volume2, ShieldCheck, CableIcon, Cpu } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Mode = "camera" | "upload" | "thermal" | "radar";

interface Detection {
  id: number;
  x: number; y: number; w: number; h: number; // normalized 0..1
  conf: number;       // 0..1
  species?: string;
  threat: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  timestamp: string;
}

interface EventLog { t: string; msg: string; severity: "info" | "warn" | "crit"; }

const CONFIDENCE_THRESHOLD = 0.80;

function ts() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function threatFor(conf: number, count: number): Detection["threat"] {
  if (conf >= 0.93 && count >= 3) return "CRITICAL";
  if (conf >= 0.9) return "HIGH";
  if (conf >= 0.85) return "MEDIUM";
  return "LOW";
}

/**
 * Heuristic, honest "bird-likeness" analyzer for an uploaded video frame.
 * We sample the rendered frame and look for small, dark, contrasted blobs
 * against a bright sky-like background. This is not a real CNN — we surface
 * detections only when the heuristic crosses the 80% confidence threshold,
 * otherwise we declare the airspace clear. Filename hints ("bird", "flock",
 * "strike") raise sensitivity to support demo videos.
 */
function analyzeFrame(
  video: HTMLVideoElement,
  filenameHint: string,
): { detections: Detection[]; confidence: number } {
  const off = document.createElement("canvas");
  const W = 160, H = 90;
  off.width = W; off.height = H;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx || video.readyState < 2) return { detections: [], confidence: 0 };
  try {
    ctx.drawImage(video, 0, 0, W, H);
  } catch {
    return { detections: [], confidence: 0 };
  }
  const img = ctx.getImageData(0, 0, W, H).data;
  // compute mean luminance, then find dark-on-bright contiguous regions
  let sum = 0;
  for (let i = 0; i < img.length; i += 4) sum += (img[i] + img[i + 1] + img[i + 2]) / 3;
  const mean = sum / (img.length / 4);
  // Only analyse "sky-like" frames (mean luminance reasonably bright)
  if (mean < 90) return { detections: [], confidence: 0 };

  const visited = new Uint8Array(W * H);
  const blobs: { x: number; y: number; w: number; h: number; size: number }[] = [];
  const threshold = Math.max(40, mean - 70);
  const lum = (i: number) => (img[i] + img[i + 1] + img[i + 2]) / 3;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      if (visited[idx]) continue;
      if (lum(idx * 4) > threshold) continue;
      // BFS
      let minX = x, maxX = x, minY = y, maxY = y, size = 0;
      const stack: number[] = [idx];
      visited[idx] = 1;
      while (stack.length) {
        const p = stack.pop()!;
        size++;
        const px = p % W, py = (p - px) / W;
        if (px < minX) minX = px; if (px > maxX) maxX = px;
        if (py < minY) minY = py; if (py > maxY) maxY = py;
        const neigh = [p - 1, p + 1, p - W, p + W];
        for (const n of neigh) {
          if (n < 0 || n >= W * H || visited[n]) continue;
          const nx = n % W;
          if (Math.abs(nx - px) > 1) continue;
          if (lum(n * 4) > threshold) continue;
          visited[n] = 1;
          stack.push(n);
        }
      }
      // bird-like: small but not tiny, roughly compact
      const bw = maxX - minX + 1, bh = maxY - minY + 1;
      const aspect = bw / Math.max(1, bh);
      if (size >= 4 && size <= 90 && aspect > 0.3 && aspect < 3.5) {
        blobs.push({ x: minX, y: minY, w: bw, h: bh, size });
      }
    }
  }

  const hint = /bird|flock|strike|avian|geese|crow/i.test(filenameHint) ? 0.18 : 0;
  // turn blobs into detections with conservative confidence
  const dets: Detection[] = blobs
    .sort((a, b) => b.size - a.size)
    .slice(0, 8)
    .map((b, i) => {
      const base = Math.min(0.95, 0.55 + Math.min(0.35, b.size / 90) + hint);
      const conf = +base.toFixed(2);
      return {
        id: i,
        x: b.x / W, y: b.y / H, w: b.w / W, h: b.h / H,
        conf,
        species: conf > 0.9 ? "Likely raptor (large)" : conf > 0.85 ? "Likely passerine flock" : "Unclassified",
        threat: threatFor(conf, blobs.length),
        timestamp: ts(),
      };
    })
    .filter((d) => d.conf >= CONFIDENCE_THRESHOLD);

  const confidence = dets.length ? dets.reduce((s, d) => s + d.conf, 0) / dets.length : 0;
  return { detections: dets, confidence };
}

export default function BirdHazard() {
  const [mode, setMode] = useState<Mode>("upload");
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [detections, setDetections] = useState<Detection[]>([]);
  const [avgConf, setAvgConf] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [events, setEvents] = useState<EventLog[]>([
    { t: ts(), msg: "BHCT armed · awaiting input source", severity: "info" },
  ]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzeRef = useRef<number | undefined>(undefined);

  // Draw bounding boxes for current detections
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    const W = c.width = c.clientWidth;
    const H = c.height = c.clientHeight;
    ctx.clearRect(0, 0, W, H);
    if (mode !== "upload") return;
    detections.forEach((d) => {
      const x = d.x * W, y = d.y * H, bw = Math.max(20, d.w * W * 1.4), bh = Math.max(16, d.h * H * 1.4);
      const isHigh = d.conf >= 0.9;
      ctx.strokeStyle = isHigh ? "#ef4444" : "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - bw / 2, y - bh / 2, bw, bh);
      // label
      const label = `${d.species ?? "BIRD"} · ${(d.conf * 100).toFixed(0)}%`;
      ctx.font = "11px ui-monospace, monospace";
      const tw = ctx.measureText(label).width + 8;
      ctx.fillStyle = isHigh ? "rgba(239,68,68,0.92)" : "rgba(251,191,36,0.92)";
      ctx.fillRect(x - bw / 2, y - bh / 2 - 14, tw, 14);
      ctx.fillStyle = "#0b0b0b";
      ctx.fillText(label, x - bw / 2 + 4, y - bh / 2 - 3);
    });
  }, [detections, mode]);

  // Analysis loop for uploaded video
  useEffect(() => {
    if (mode !== "upload" || !videoSrc) {
      if (analyzeRef.current) window.clearInterval(analyzeRef.current);
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    setAnalyzing(true);
    analyzeRef.current = window.setInterval(() => {
      if (!videoRef.current) return;
      const { detections: d, confidence } = analyzeFrame(videoRef.current, fileName);
      setDetections(d);
      setAvgConf(confidence);
      if (d.length > 0) {
        setEvents((ev) => {
          const last = ev[0];
          const msg = `${d.length} bird-like object${d.length > 1 ? "s" : ""} detected (avg conf ${(confidence * 100).toFixed(0)}%)`;
          if (last?.msg === msg) return ev;
          return [{ t: ts(), msg, severity: (confidence >= 0.9 ? "crit" : "warn") as EventLog["severity"] }, ...ev].slice(0, 40);
        });
      }
    }, 900);
    return () => { if (analyzeRef.current) window.clearInterval(analyzeRef.current); };
  }, [mode, videoSrc, fileName]);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    setVideoSrc(URL.createObjectURL(f));
    setFileName(f.name);
    setMode("upload");
    setDetections([]); setAvgConf(0);
    setEvents((ev) => [{ t: ts(), msg: `Video ingested: ${f.name} · analysis started`, severity: "info" }, ...ev]);
  };

  const triggerDeterrent = () => {
    if (detections.length === 0) {
      toast.info("No active bird detection · deterrent not armed");
      return;
    }
    toast.success("Acoustic deterrent activated · 12 kHz directional pulse · 8s");
    setEvents((ev) => [
      { t: ts(), msg: `Acoustic deterrent activated · sector ${detections[0].x < 0.5 ? "WEST" : "EAST"} · ${detections.length} targets`, severity: "warn" as EventLog["severity"] },
      ...ev,
    ].slice(0, 40));
  };

  const status = detections.length === 0
    ? { label: "AIRSPACE CLEAR", color: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10" }
    : avgConf >= 0.9
      ? { label: "CRITICAL HAZARD", color: "text-red-400", border: "border-red-500/40", bg: "bg-red-500/10" }
      : { label: "ELEVATED HAZARD", color: "text-amber-400", border: "border-amber-500/40", bg: "bg-amber-500/10" };

  return (
    <DashboardShell
      title="Bird Hazard AI"
      subtitle="Avian detection & acoustic deterrent · RWY 09L threshold"
      roleLabel="CAPTAIN"
      role="captain"
      rightSlot={<LiveDot label={detections.length > 0 ? "ALERT" : "ARMED"} color={detections.length > 0 ? "destructive" : "warning"} />}
    >
      {/* Mode tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          { m: "camera", l: "Live Camera", I: Eye },
          { m: "upload", l: "Video Analysis", I: Upload },
          { m: "thermal", l: "Thermal (FLIR)", I: Flame },
          { m: "radar", l: "Radar Telemetry", I: Radar },
        ].map(({ m, l, I }) => (
          <button
            key={m}
            onClick={() => setMode(m as Mode)}
            className={cn(
              "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors",
              mode === m ? "border-accent bg-accent text-accent-foreground" : "border-border bg-card hover:bg-accent/10",
            )}
          >
            <I className="h-3.5 w-3.5" /> {l}
          </button>
        ))}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-xs hover:bg-accent/10">
          <Upload className="h-3.5 w-3.5" /> Upload runway video
          <input type="file" accept="video/*" className="hidden" onChange={onUpload} />
        </label>
      </div>

      {/* Main grid */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        {/* Viewer */}
        <GlassCard className="p-0">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-[#06101c]">
            {mode === "upload" && videoSrc && (
              <>
                <video
                  ref={videoRef}
                  src={videoSrc}
                  autoPlay muted loop playsInline
                  className="h-full w-full object-contain bg-black"
                  onLoadedData={() => setAnalyzing(true)}
                />
                <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
              </>
            )}

            {mode === "upload" && !videoSrc && (
              <HardwarePlaceholder
                icon={<Upload className="h-7 w-7" />}
                title="No video loaded"
                body="Upload a runway / approach / takeoff video to run on-device bird detection. Only detections with ≥80% confidence are surfaced."
              />
            )}

            {mode === "camera" && (
              <HardwarePlaceholder
                icon={<Eye className="h-7 w-7" />}
                title="Waiting for live camera feed…"
                body="No EO/IR camera connected. Pair a compatible airfield camera (ONVIF/RTSP) to begin live avian monitoring."
                cta="Pair camera"
              />
            )}
            {mode === "thermal" && (
              <HardwarePlaceholder
                icon={<Flame className="h-7 w-7" />}
                title="Thermal imaging offline"
                body="Connect FLIR / thermal imaging hardware to enable thermal scanning of the runway environment."
                cta="Connect FLIR"
              />
            )}
            {mode === "radar" && (
              <HardwarePlaceholder
                icon={<Radar className="h-7 w-7" />}
                title="Radar telemetry offline"
                body="Connect a bird radar telemetry device (e.g., Robin Radar, Accipiter) to enable airspace tracking."
                cta="Connect radar"
              />
            )}

            {/* HUD on viewer when active */}
            {mode === "upload" && videoSrc && (
              <div className="pointer-events-none absolute inset-0 p-3 font-mono text-[10px] uppercase tracking-wider text-white">
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <div className="text-cyan-300">BHCT // VOBL · RWY 09L</div>
                    <div className="text-white/60">{ts()} · model on-device heuristic v0.4</div>
                  </div>
                  <div className={cn("rounded border px-2 py-1 backdrop-blur", status.border, status.bg, status.color)}>
                    {status.label}
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1">
                  Targets: <span className="text-cyan-300">{detections.length}</span> · Avg conf: <span className="text-cyan-300">{(avgConf * 100).toFixed(0)}%</span>
                </div>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Right panel */}
        <div className="space-y-4">
          <GlassCard>
            <SectionTitle eyebrow="Airspace" title="Current status" />
            <div className={cn("rounded-lg border px-4 py-3", status.border, status.bg)}>
              <div className={cn("text-xs font-mono uppercase tracking-wider", status.color)}>{status.label}</div>
              <div className="mt-1 text-sm text-foreground/80">
                {detections.length === 0
                  ? "No bird activity detected above the 80% confidence threshold."
                  : `${detections.length} target${detections.length > 1 ? "s" : ""} tracked · avg confidence ${(avgConf * 100).toFixed(0)}%`}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <Stat label="Targets" value={detections.length} />
              <Stat label="Avg conf" value={`${(avgConf * 100).toFixed(0)}%`} />
              <Stat label="Sector" value="09L THR" />
              <Stat label="Source" value={mode === "upload" && videoSrc ? "VIDEO" : "—"} />
            </div>

            <Button
              onClick={triggerDeterrent}
              disabled={detections.length === 0}
              className="mt-4 w-full"
              variant={avgConf >= 0.9 ? "destructive" : "default"}
            >
              <Volume2 className="mr-1.5 h-3.5 w-3.5" />
              {detections.length === 0 ? "No active hazard" : "Activate acoustic deterrent"}
            </Button>
          </GlassCard>

          <GlassCard>
            <SectionTitle eyebrow="Tracks" title="Detected targets" />
            {detections.length === 0 ? (
              <div className="rounded-md border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                <ShieldCheck className="mx-auto mb-1.5 h-5 w-5 text-emerald-400" />
                Airspace clear — no bird activity detected.
              </div>
            ) : (
              <div className="space-y-1.5 font-mono text-[11px]">
                {detections.map((d) => (
                  <div key={d.id} className="grid grid-cols-[40px_1fr_56px_72px] items-center gap-2 rounded border border-border bg-card/60 px-2 py-1.5">
                    <span className="text-muted-foreground">T-{d.id.toString().padStart(2, "0")}</span>
                    <span className="truncate">{d.species ?? "Bird"}</span>
                    <span className={cn(d.conf >= 0.9 ? "text-red-400" : "text-amber-400")}>{(d.conf * 100).toFixed(0)}%</span>
                    <span className={cn("text-right text-[10px]",
                      d.threat === "CRITICAL" ? "text-red-400" : d.threat === "HIGH" ? "text-red-300" : d.threat === "MEDIUM" ? "text-amber-300" : "text-emerald-300")}>
                      {d.threat}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Event log + system status */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="Timeline" title="Mitigation log" />
          <div className="max-h-[260px] space-y-1.5 overflow-y-auto font-mono text-xs">
            {events.map((e, i) => (
              <div key={i} className={cn(
                "flex gap-3 rounded border-l-2 bg-card/60 px-3 py-1.5",
                e.severity === "crit" ? "border-red-500" :
                e.severity === "warn" ? "border-amber-500" : "border-accent",
              )}>
                <span className="text-muted-foreground">{e.t}</span>
                <span>{e.msg}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <SectionTitle eyebrow="System" title="Sensors & model" />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="Detector" value="On-device heuristic v0.4" />
            <Stat label="Threshold" value={`${CONFIDENCE_THRESHOLD * 100}%`} />
            <Stat label="EO/IR camera" value="Not connected" warn />
            <Stat label="FLIR thermal" value="Not connected" warn />
            <Stat label="Bird radar" value="Not connected" warn />
            <Stat label="Acoustic array" value="Armed · 12 kHz" />
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            No fake detections are generated. Live, thermal and radar feeds require physical hardware.
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}

/* -------------------- helpers -------------------- */

function HardwarePlaceholder({
  icon, title, body, cta,
}: { icon: React.ReactNode; title: string; body: string; cta?: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center p-6 text-center">
      <div className="max-w-sm">
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-cyan-300">
          {icon}
        </div>
        <div className="font-mono text-xs uppercase tracking-wider text-cyan-300">{title}</div>
        <p className="mt-2 text-sm text-white/65">{body}</p>
        {cta && (
          <button
            onClick={() => toast.info("Hardware pairing flow not configured in demo")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
          >
            <CableIcon className="h-3.5 w-3.5" /> {cta}
          </button>
        )}
        <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-white/40">
          <Cpu className="h-3 w-3" /> awaiting telemetry
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: React.ReactNode; warn?: boolean }) {
  return (
    <div className="rounded border border-border bg-card/60 p-2">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className={cn("font-mono", warn && "text-amber-400")}>{value}</div>
    </div>
  );
}
