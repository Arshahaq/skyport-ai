import DashboardShell from "@/components/dashboard/DashboardShell";
import { GlassCard, LiveDot } from "@/components/common";
import { useBLRWeather, weatherDescription } from "@/lib/liveFeeds";

export default function Weather() {
  const { data: wx } = useBLRWeather(30_000);
  const metar = `VOBL ${String(new Date().getUTCHours()).padStart(2, "0")}30Z ${String(Math.round(wx.windDirection)).padStart(3, "0")}${String(Math.round(wx.windSpeed)).padStart(2, "0")}KT 9999 FEW020 ${Math.round(wx.temperature)}/${Math.round(wx.temperature - 6)} Q1013 NOSIG`;
  const taf = `TAF VOBL 1805Z 1806/1906 ${String(Math.round(wx.windDirection)).padStart(3, "0")}10KT 9999 FEW025 BECMG 1812/1814 27015KT SCT020 PROB30 TEMPO 1815/1819 4000 TSRA BKN012CB`;
  return (
    <DashboardShell title="Weather" subtitle="METAR / TAF · live Open-Meteo for VOBL"
      roleLabel="CAPTAIN" role="captain" rightSlot={<LiveDot />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard>
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">METAR</div>
          <div className="mt-2 rounded-md bg-secondary/60 p-3 font-mono text-sm">{metar}</div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mt-4">TAF</div>
          <div className="mt-2 rounded-md bg-secondary/60 p-3 font-mono text-sm leading-relaxed">{taf}</div>
        </GlassCard>
        <GlassCard>
          <div className="grid grid-cols-2 gap-3">
            <Cell label="Wind dir" value={`${Math.round(wx.windDirection)}°`} />
            <Cell label="Wind spd" value={`${wx.windSpeed.toFixed(0)} km/h`} />
            <Cell label="Temp" value={`${wx.temperature.toFixed(0)}°C`} />
            <Cell label="Visibility" value={`${((wx.visibility ?? 9000) / 1000).toFixed(1)} km`} />
            <Cell label="Conditions" value={weatherDescription(wx.weatherCode)} />
            <Cell label="Crosswind 09L" value="04 kt L" />
            <Cell label="Headwind 09L" value="11 kt" />
            <Cell label="Pressure" value="1013 hPa" />
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border p-3">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-base">{value}</div>
    </div>
  );
}
