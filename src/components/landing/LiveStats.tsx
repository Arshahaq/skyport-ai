import { Activity, Plane, Cloud, Users } from "lucide-react";

const stats = [
  { icon: Plane, label: "Movements / day", value: "1,284", delta: "+3.4%" },
  { icon: Users, label: "Passengers / day", value: "182k", delta: "+1.8%" },
  { icon: Activity, label: "On-time rate", value: "94.2%", delta: "+2.1%" },
  { icon: Cloud, label: "Avg. visibility", value: "9.8 km", delta: "stable" },
];

export default function LiveStats() {
  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <s.icon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{s.label}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-semibold text-foreground">{s.value}</span>
              <span className="text-xs text-success">{s.delta}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
