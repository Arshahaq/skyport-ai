import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plane,
  Radar,
  Shield,
  Cloud,
  Brain,
  Activity,
  Users,
  Radio,
  ArrowRight,
  CheckCircle2,
  TowerControl,
  Bird,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import HeroVisual from "@/components/landing/HeroVisual";
import LiveStats from "@/components/landing/LiveStats";
import SectionHeading from "@/components/landing/SectionHeading";

const features = [
  { icon: Radar, title: "AI Bird-Hazard Detection", desc: "Computer-vision + radar fusion classifies airborne threats and triggers sonic deterrents in under 800ms." },
  { icon: TowerControl, title: "Airport Digital Twin", desc: "Real-time top-down view of runways, taxiways, gates and ground vehicles with predictive conflict alerts." },
  { icon: Brain, title: "Ops AI Copilot", desc: "Server-side LLM assistants for passengers, operations and pilots — production-grade fallback chain." },
  { icon: Cloud, title: "Weather Intelligence", desc: "Open-Meteo + METAR fusion gives runway-specific visibility, crosswind and gust forecasts." },
  { icon: Activity, title: "Live Flight Tracking", desc: "OpenSky network ingestion with delay prediction and gate-occupancy forecasting." },
  { icon: Shield, title: "Emergency Simulation", desc: "Drill engine for runway incursions, medical diversions and weather contingencies." },
];

const portals = [
  {
    icon: Users,
    title: "Passenger",
    tagline: "Effortless journey, end-to-end.",
    bullets: ["AI travel assistant", "Live boarding & gate updates", "Indoor terminal navigation", "Baggage tracking"],
    cta: "Passenger Login",
    href: "/login/passenger",
    accent: "from-sky-500/15 to-cyan-400/10",
  },
  {
    icon: TowerControl,
    title: "Authority",
    tagline: "Command the airfield.",
    bullets: ["Operations dashboard & KPIs", "Live flight & gate occupancy", "Delay prediction", "Emergency simulator"],
    cta: "Authority Login",
    href: "/login/authority",
    accent: "from-indigo-500/15 to-blue-400/10",
  },
  {
    icon: Plane,
    title: "Captain",
    tagline: "Cleared for safer skies.",
    bullets: ["Pre-flight briefing", "Runway visibility & METAR", "Bird-hazard AI alerts", "Pilot AI copilot"],
    cta: "Captain Login",
    href: "/login/captain",
    accent: "from-cyan-500/15 to-teal-400/10",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* NAV */}
      <header className="sticky top-0 z-40 glass border-b border-border/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
              <Plane className="h-5 w-5 -rotate-45" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">AeroSync AI</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Airport Operations</div>
            </div>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground transition-colors">Platform</a>
            <a href="#portals" className="hover:text-foreground transition-colors">Portals</a>
            <a href="#bird-hazard" className="hover:text-foreground transition-colors">Bird Hazard AI</a>
            <a href="#stats" className="hover:text-foreground transition-colors">Operations</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link to="/login/authority">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="gap-1">
              <Link to="/login/passenger">Launch Platform <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="container relative mx-auto grid gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="outline" className="mb-6 gap-2 border-accent/40 bg-accent/5 text-accent-foreground">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-blink-soft" />
                Live · Airfield Intelligence v2.4
              </Badge>
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">
                The operating system for{" "}
                <span className="text-gradient">next-generation airports</span>.
              </h1>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">
                AeroSync AI unifies passenger experience, operations control and pilot safety
                into a single aviation-grade platform — powered by real-time digital twin,
                predictive intelligence and an AI bird-hazard system.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="gap-2 shadow-soft">
                  <Link to="/login/passenger"><Users className="h-4 w-4" /> Passenger Login</Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="gap-2">
                  <Link to="/login/authority"><TowerControl className="h-4 w-4" /> Authority Login</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="gap-2">
                  <Link to="/login/captain"><Plane className="h-4 w-4 -rotate-45" /> Captain Login</Link>
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <span className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> ICAO-aligned</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> Sub-second telemetry</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> SOC-2 ready</span>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <HeroVisual />
          </motion.div>
        </div>
      </section>

      {/* LIVE STATS */}
      <section id="stats" className="border-y border-border bg-card/50 backdrop-blur">
        <div className="container mx-auto px-6 py-10">
          <LiveStats />
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="container mx-auto px-6 py-24">
        <SectionHeading
          eyebrow="Platform"
          title="One platform. Every surface of the airport."
          subtitle="From the apron to the jet bridge to seat 14C — AeroSync gives every stakeholder the same source of truth."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-elevated"
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 text-primary ring-1 ring-primary/10 transition-colors group-hover:bg-accent/10 group-hover:text-accent">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PORTALS */}
      <section id="portals" className="bg-gradient-to-b from-transparent to-secondary/40">
        <div className="container mx-auto px-6 py-24">
          <SectionHeading
            eyebrow="Three portals. One source of truth."
            title="Built for every role on the airfield."
            subtitle="Tailored experiences for passengers, authorities and flight crew — wired into the same live operational graph."
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {portals.map((p) => (
              <div
                key={p.title}
                className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${p.accent} p-7 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elevated`}
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/10 blur-3xl" />
                <div className="relative">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-card text-primary shadow-soft">
                    <p.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {p.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-foreground/80">
                        <CheckCircle2 className="h-4 w-4 text-accent" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="mt-7 w-full gap-2">
                    <Link to={p.href}>{p.cta} <ArrowRight className="h-4 w-4" /></Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BIRD HAZARD AI */}
      <section id="bird-hazard" className="container mx-auto px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <Badge variant="outline" className="mb-5 gap-2 border-accent/40 bg-accent/5">
              <Bird className="h-3.5 w-3.5" /> Flagship safety system
            </Badge>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Bird-strike prevention, automated.
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              AeroSync fuses thermal cameras, perimeter radar and CV classifiers to detect
              flocks approaching active runways. Risk is scored in real time and sonic
              deterrents are triggered automatically — with simultaneous alerts to the
              tower and inbound captains.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { icon: Radar, label: "Radar + CV fusion" },
                { icon: Gauge, label: "Risk score in <800ms" },
                { icon: Radio, label: "Sonic deterrent trigger" },
                { icon: Shield, label: "Tower & captain alerts" },
              ].map((it) => (
                <div key={it.label} className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-soft">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <it.icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">{it.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Radar mock */}
          <div className="relative aspect-square w-full max-w-md justify-self-center rounded-3xl border border-border bg-hero p-8 shadow-elevated">
            <div className="absolute inset-8 rounded-full border border-accent/30" />
            <div className="absolute inset-16 rounded-full border border-accent/30" />
            <div className="absolute inset-24 rounded-full border border-accent/30" />
            <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-glow" />
            <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/60 animate-radar-pulse" />
            {/* Threat markers */}
            <div className="absolute left-[28%] top-[35%] h-2 w-2 rounded-full bg-warning animate-blink-soft" />
            <div className="absolute left-[68%] top-[58%] h-2 w-2 rounded-full bg-destructive animate-blink-soft" />
            <div className="absolute left-[42%] top-[72%] h-2 w-2 rounded-full bg-success animate-blink-soft" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-primary-foreground/70">
              <span>RWY 09L · Perimeter Scan</span>
              <span className="text-accent">ACTIVE</span>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border bg-card/50">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-6 py-10 md:flex-row">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Plane className="h-4 w-4 -rotate-45" />
            <span>© {new Date().getFullYear()} AeroSync AI · Smart Airport Operations Platform</span>
          </div>
          <div className="flex items-center gap-6 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <span>ICAO Annex 14 aligned</span>
            <span>·</span>
            <span>v0.1 — Demo build</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
