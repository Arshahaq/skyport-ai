import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, SectionTitle, StatTile, LiveDot } from "@/components/common";
import { KPIS, DELAY_CAUSES, AIRLINE_OTP, PASSENGER_FLOW } from "@/lib/blrData";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";

const COLORS = ["#0ea5e9", "#22d3ee", "#f59e0b", "#ef4444", "#8b5cf6", "#84cc16"];

export default function Kpis() {
  return (
    <DashboardShell title="Operational KPIs" subtitle="Performance analytics · last 12h"
      roleLabel="AUTHORITY" role="authority" rightSlot={<LiveDot />}>
      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <StatTile label="OTP" value={`${KPIS.onTimePerformance}%`} accent="green" />
        <StatTile label="Pax throughput" value={KPIS.paxThroughput.toLocaleString()} accent="cyan" />
        <StatTile label="Avg taxi" value={`${KPIS.avgTaxiTime} min`} />
        <StatTile label="Bags on time" value={`${KPIS.baggageOnTime}%`} accent="green" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <SectionTitle eyebrow="Delays" title="Cause breakdown" />
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={DELAY_CAUSES} dataKey="value" nameKey="cause" innerRadius={50} outerRadius={90} paddingAngle={2}>
                {DELAY_CAUSES.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
        <GlassCard>
          <SectionTitle eyebrow="Airlines" title="On-time performance" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={AIRLINE_OTP}>
              <CartesianGrid strokeDasharray="2 4" opacity={0.3} />
              <XAxis dataKey="airline" fontSize={10} />
              <YAxis domain={[60, 100]} fontSize={11} />
              <Tooltip />
              <Bar dataKey="otp" fill="oklch(0.55 0.18 220)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
      <div className="mt-4">
        <GlassCard>
          <SectionTitle eyebrow="Pax flow" title="Security & immigration throughput" />
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={PASSENGER_FLOW}>
              <CartesianGrid strokeDasharray="2 4" opacity={0.3} />
              <XAxis dataKey="hour" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Line type="monotone" dataKey="security" stroke="oklch(0.55 0.18 220)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="immigration" stroke="oklch(0.32 0.08 250)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
