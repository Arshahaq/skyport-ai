import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card } from "@/components/ui/card";
import { DEMO_PASSENGER_FLIGHT } from "@/lib/blrData";
import { Plane } from "lucide-react";

export default function BoardingPass() {
  const f = DEMO_PASSENGER_FLIGHT;
  return (
    <DashboardShell title="Boarding pass" subtitle="Present at gate · valid government ID required"
      roleLabel="PASSENGER" role="passenger">
      <div className="mx-auto max-w-2xl">
        <Card className="overflow-hidden shadow-elevated">
          <div className="bg-hero p-6 text-primary-foreground">
            <div className="flex items-center justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">AeroSync · BoardingPass</div>
              <div className="font-mono text-[10px] opacity-70">{f.airline}</div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <div className="font-mono text-xs opacity-70">FROM</div>
                <div className="text-3xl font-semibold">{f.origin}</div>
              </div>
              <Plane className="h-8 w-8 -rotate-12 opacity-80" />
              <div className="text-right">
                <div className="font-mono text-xs opacity-70">TO</div>
                <div className="text-3xl font-semibold">{f.destination}</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 p-6 font-mono text-sm md:grid-cols-4">
            <Field label="PASSENGER" value="DEMO / GUEST" />
            <Field label="FLIGHT" value={f.flightNo} />
            <Field label="GATE" value={f.gate} highlight />
            <Field label="SEAT" value="14A" highlight />
            <Field label="ZONE" value="2" />
            <Field label="BOARDING" value="06:30" />
            <Field label="DEPARTS" value={f.estimated} />
            <Field label="TERMINAL" value={f.terminal} />
          </div>
          {/* Barcode */}
          <div className="border-t bg-secondary/50 px-6 py-4">
            <div className="flex h-16 items-end gap-[2px]">
              {Array.from({ length: 80 }, (_, i) => (
                <div key={i} className="bg-primary" style={{ width: 2, height: `${30 + ((i * 37) % 70)}%` }} />
              ))}
            </div>
            <div className="mt-2 text-center font-mono text-[11px] tracking-[0.3em] text-muted-foreground">
              {f.flightNo.replace(" ", "")}·{f.gate}·14A·202505180630
            </div>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}

function Field({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={"mt-0.5 text-base " + (highlight ? "text-accent font-semibold" : "")}>{value}</div>
    </div>
  );
}
