import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, LiveDot } from "@/components/common";
import { Check, Luggage, Plane, PackageCheck } from "lucide-react";

const STAGES = [
  { icon: Luggage, label: "Checked in", time: "04:38", done: true, location: "T2 · Counter 12" },
  { icon: PackageCheck, label: "Security scan", time: "04:42", done: true, location: "BHS Line A" },
  { icon: Plane, label: "Loaded on aircraft", time: "06:18", done: true, location: "Stand S22" },
  { icon: Plane, label: "In transit", time: "—", done: false, location: "ETA 10:55 DXB" },
  { icon: Check, label: "Belt assignment", time: "—", done: false, location: "DXB Belt 9 (predicted)" },
];

export default function Baggage() {
  return (
    <DashboardShell title="Baggage tracking" subtitle="Bag tag BLR4421X · EK 565"
      roleLabel="PASSENGER" role="passenger" rightSlot={<LiveDot />}>
      <GlassCard className="max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Bag Tag</div>
            <div className="font-mono text-2xl">BLR4421X</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Weight</div>
            <div className="font-mono text-2xl">23.4 kg</div>
          </div>
        </div>

        <ol className="relative space-y-6 pl-8">
          <span className="absolute left-3 top-2 bottom-2 w-px bg-border" />
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={i} className="relative">
                <span className={"absolute -left-8 flex h-6 w-6 items-center justify-center rounded-full " +
                  (s.done ? "bg-success text-success-foreground" : "bg-secondary text-muted-foreground border border-border")}>
                  <Icon className="h-3 w-3" />
                </span>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{s.label}</div>
                    <div className="text-xs text-muted-foreground">{s.location}</div>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">{s.time}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </GlassCard>
    </DashboardShell>
  );
}
