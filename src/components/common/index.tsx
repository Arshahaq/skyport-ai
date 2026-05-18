import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GlassCard({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cn("glass rounded-xl p-5 shadow-soft", className)}>{children}</div>
  );
}

export function StatTile({
  label, value, delta, icon, accent = "navy",
}: { label: string; value: ReactNode; delta?: string; icon?: ReactNode; accent?: "navy" | "cyan" | "amber" | "green" | "red" }) {
  const ring = {
    navy: "from-primary/10 to-primary/0",
    cyan: "from-accent/15 to-accent/0",
    amber: "from-warning/20 to-warning/0",
    green: "from-success/20 to-success/0",
    red: "from-destructive/15 to-destructive/0",
  }[accent];
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-border bg-card p-4 shadow-soft")}>
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-80 pointer-events-none", ring)} />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
          {delta && <div className="mt-0.5 text-xs text-muted-foreground">{delta}</div>}
        </div>
        {icon && <div className="text-primary/70">{icon}</div>}
      </div>
    </div>
  );
}

export function LiveDot({ label = "LIVE", color = "success" }: { label?: string; color?: "success" | "warning" | "destructive" }) {
  const c = { success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" }[color];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider">
      <span className={cn("h-1.5 w-1.5 rounded-full animate-blink-soft", c)} />
      {label}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  const cls =
    s.includes("DELAY") || s.includes("CANCEL") ? "bg-destructive/15 text-destructive" :
    s.includes("BOARD") || s.includes("FINAL") || s.includes("TAXI") ? "bg-warning/20 text-warning-foreground" :
    s.includes("LAND") || s.includes("ON TIME") || s.includes("DEPART") ? "bg-success/15 text-success" :
    "bg-secondary text-secondary-foreground";
  return (
    <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider", cls)}>
      {s}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-accent">{eyebrow}</div>}
        <h2 className="mt-1 text-lg font-semibold">{title}</h2>
      </div>
      {children}
    </div>
  );
}
