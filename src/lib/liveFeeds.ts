import { useEffect, useState, useRef } from "react";

/** Open-Meteo current weather for BLR */
export interface BLRWeather {
  temperature: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  visibility?: number;
  updatedAt: number;
}

const WX_DEFAULT: BLRWeather = {
  temperature: 27, windSpeed: 12, windDirection: 270, weatherCode: 2, visibility: 9000, updatedAt: Date.now(),
};

export function useBLRWeather(refreshMs = 60_000) {
  const [data, setData] = useState<BLRWeather>(WX_DEFAULT);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const fetchIt = async () => {
      try {
        const r = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=13.1986&longitude=77.7066&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code&hourly=visibility&forecast_days=1",
        );
        if (!r.ok) throw new Error(`weather ${r.status}`);
        const j = await r.json();
        if (!alive) return;
        setData({
          temperature: j.current?.temperature_2m ?? 27,
          windSpeed: j.current?.wind_speed_10m ?? 12,
          windDirection: j.current?.wind_direction_10m ?? 270,
          weatherCode: j.current?.weather_code ?? 2,
          visibility: j.hourly?.visibility?.[new Date().getHours()] ?? 9000,
          updatedAt: Date.now(),
        });
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "weather error");
      }
    };
    fetchIt();
    const t = setInterval(fetchIt, refreshMs);
    return () => { alive = false; clearInterval(t); };
  }, [refreshMs]);
  return { data, error };
}

export function weatherDescription(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly cloudy";
  if (code <= 3) return "Overcast";
  if (code <= 48) return "Fog";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  return "Thunderstorm";
}

/** OpenSky public API — aircraft around BLR */
export interface AircraftState {
  icao24: string;
  callsign: string;
  lat: number;
  lon: number;
  altitude: number; // m
  velocity: number; // m/s
  heading: number;
  onGround: boolean;
}

export function useOpenSkyBLR(refreshMs = 15_000) {
  const [states, setStates] = useState<AircraftState[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const fetchIt = async () => {
      try {
        const r = await fetch(
          "https://opensky-network.org/api/states/all?lamin=12.9&lomin=77.5&lamax=13.4&lomax=77.9",
        );
        if (!r.ok) throw new Error(`opensky ${r.status}`);
        const j = await r.json();
        if (!alive) return;
        const list: AircraftState[] = (j.states ?? []).slice(0, 40).map((s: unknown[]) => ({
          icao24: s[0] as string,
          callsign: ((s[1] as string) ?? "").trim() || "—",
          lon: s[5] as number,
          lat: s[6] as number,
          altitude: (s[7] as number) ?? 0,
          velocity: (s[9] as number) ?? 0,
          heading: (s[10] as number) ?? 0,
          onGround: (s[8] as boolean) ?? false,
        })).filter((a: AircraftState) => a.lat != null && a.lon != null);
        setStates(list);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "opensky error");
      }
    };
    fetchIt();
    const t = setInterval(fetchIt, refreshMs);
    return () => { alive = false; clearInterval(t); };
  }, [refreshMs]);
  return { states, error };
}

/** Heartbeat ticker — components subscribe to re-render every N ms */
export function useTicker(ms = 1000) {
  const [tick, setTick] = useState(0);
  const ref = useRef(0);
  useEffect(() => {
    const t = setInterval(() => { ref.current++; setTick(ref.current); }, ms);
    return () => clearInterval(t);
  }, [ms]);
  return tick;
}

/** Client wrapper for AI chat Netlify functions */
export async function callAIChat(
  role: "passenger" | "authority" | "captain",
  messages: { role: "user" | "assistant"; content: string }[],
): Promise<{ reply: string; provider: string }> {
  const r = await fetch(`/api/chat-${role}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  if (!r.ok) {
    const txt = await r.text().catch(() => "");
    throw new Error(`AI ${r.status}: ${txt}`);
  }
  return r.json();
}
