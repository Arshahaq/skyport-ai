import { Plane } from "lucide-react";
import { motion } from "framer-motion";

/**
 * Premium aviation hero visual: a stylized top-down airport
 * with animated runway light sweep and a gliding aircraft trail.
 */
export default function HeroVisual() {
  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-3xl border border-border bg-hero shadow-elevated">
      {/* Grid overlay */}
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Subtle gradient veil */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/40" />

      {/* Runway 1 */}
      <div className="absolute left-[8%] right-[8%] top-[58%] h-14 -rotate-[8deg] rounded-md bg-runway/90 shadow-lg">
        <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-around">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="block h-1 w-6 rounded bg-accent/60" />
          ))}
        </div>
        {/* Sweep */}
        <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent/40 to-transparent animate-runway-sweep" />
        <div className="absolute -bottom-5 left-3 text-[10px] font-mono uppercase tracking-widest text-accent/70">
          RWY 09L · 3,800m
        </div>
      </div>

      {/* Runway 2 (shorter, parallel) */}
      <div className="absolute left-[14%] right-[16%] top-[78%] h-3 -rotate-[8deg] rounded bg-runway/40">
        <div className="absolute -bottom-4 left-3 text-[9px] font-mono uppercase tracking-widest text-primary-foreground/40">
          TWY ALPHA
        </div>
      </div>

      {/* Terminal */}
      <div className="absolute left-[16%] top-[18%] h-24 w-40 rounded-xl bg-card/95 shadow-elevated">
        <div className="flex h-full flex-col justify-between p-3">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-blink-soft" />
            <span className="h-1.5 w-1.5 rounded-full bg-warning" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Terminal 1</div>
            <div className="text-sm font-semibold text-foreground">42 Gates · 87% occ</div>
          </div>
        </div>
      </div>

      {/* KPI tile */}
      <div className="absolute right-[8%] top-[10%] w-44 rounded-xl border border-border bg-card/95 p-3 shadow-elevated">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">On-time performance</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-foreground">94.2%</span>
          <span className="text-xs font-medium text-success">+2.1%</span>
        </div>
        <div className="mt-3 flex h-1.5 overflow-hidden rounded bg-muted">
          <motion.div
            className="h-full bg-gradient-to-r from-accent to-primary"
            initial={{ width: 0 }}
            animate={{ width: "94%" }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Bottom tile */}
      <div className="absolute bottom-5 left-5 w-52 rounded-xl border border-border bg-card/95 p-3 shadow-elevated">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Active movements</span>
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-blink-soft" />
        </div>
        <div className="mt-1 text-2xl font-semibold text-foreground">128 <span className="text-xs font-normal text-muted-foreground">/ hr</span></div>
      </div>

      {/* Aircraft */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-0 top-0 h-full w-full animate-aircraft">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-primary shadow-elevated">
            <Plane className="h-5 w-5 -rotate-45" />
          </div>
        </div>
      </div>

      {/* Bottom edge bar */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-white/10 bg-primary/40 px-4 py-2 backdrop-blur">
        <span className="text-[10px] font-mono uppercase tracking-widest text-primary-foreground/80">
          KSFO · Digital Twin
        </span>
        <span className="text-[10px] font-mono uppercase tracking-widest text-accent">
          LIVE
        </span>
      </div>
    </div>
  );
}
