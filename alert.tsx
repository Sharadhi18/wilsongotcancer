import { useEffect, useState } from "react";
import {
  Shield, Database, Activity, Sparkles, ArrowRight, Lock, BarChart3,
  Dna, Globe2, Zap, Brain, Atom, Microscope, Pill, HeartPulse, FlaskConical,
} from "lucide-react";
import dnaHero from "@/assets/medsynth-hero.png";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { getTotalSynthesized, subscribe } from "@/lib/persistence";

type FeatureKey = "dna" | "privacy" | "neural" | "india";

const featureData: Record<FeatureKey, {
  title: string;
  subtitle: string;
  body: React.ReactNode;
}> = {
  dna: {
    title: "Synthetic DNA Engine",
    subtitle: "GAN-style generation with Laplace noise injection",
    body: (
      <div className="space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-muted-foreground">Generator</span><span className="font-mono">CTGAN-v3 · 14 layers</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Noise mechanism</span><span className="font-mono">Laplace (b = 1/ε)</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Synthesized rows</span><span className="font-mono">12,480,221</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Mean column-wise KL</span><span className="font-mono">0.018</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Re-identification risk</span><span className="font-mono text-success">&lt; 0.4%</span></div>
      </div>
    ),
  },
  privacy: {
    title: "Privacy Slider",
    subtitle: "Tune ε between fidelity and protection in real time",
    body: <PrivacySliderDemo />,
  },
  neural: {
    title: "Neural Insights",
    subtitle: "Similarity, accuracy & privacy scores at a glance",
    body: (
      <div className="space-y-4 text-sm">
        {[
          { l: "Statistical similarity", v: 96, c: "bg-primary" },
          { l: "Downstream model accuracy", v: 94, c: "bg-accent" },
          { l: "Membership-inference resistance", v: 89, c: "bg-primary-glow" },
          { l: "Attribute disclosure score", v: 92, c: "bg-success" },
        ].map((m) => (
          <div key={m.l}>
            <div className="flex justify-between text-xs"><span>{m.l}</span><span className="font-mono">{m.v}%</span></div>
            <Progress value={m.v} className="mt-1.5 h-2" />
          </div>
        ))}
        <p className="pt-2 text-xs text-muted-foreground">
          Trained on 12M+ rows · benchmarked against MIMIC-IV & NHS-D synthetic baselines.
        </p>
      </div>
    ),
  },
  india: {
    title: "India Module",
    subtitle: "Population-calibrated tumor & lifestyle insights",
    body: (
      <div className="space-y-3 text-sm">
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { v: "12", l: "Active cohorts" },
            { v: "28", l: "States covered" },
            { v: "4.2M", l: "Patient records" },
          ].map((s) => (
            <div key={s.l} className="rounded-xl glass p-3">
              <p className="font-mono text-xl font-bold text-gradient">{s.v}</p>
              <p className="text-[10px] text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Top tumor risk indicators</p>
          {[
            { l: "Oral cancer (tobacco)", v: "+38%" },
            { l: "Cervical cancer (rural)", v: "+24%" },
            { l: "Lung cancer (urban PM2.5)", v: "+19%" },
            { l: "Breast cancer (metro 35+)", v: "+15%" },
          ].map((r) => (
            <div key={r.l} className="flex justify-between rounded-lg bg-muted/30 px-3 py-2">
              <span>{r.l}</span><span className="font-mono text-accent">{r.v}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
};

function PrivacySliderDemo() {
  const [eps, setEps] = useState(0.8);
  const fidelity = Math.min(99, 70 + eps * 20).toFixed(1);
  const protection = Math.max(40, 100 - eps * 35).toFixed(1);
  return (
    <div className="space-y-5 text-sm">
      <div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Privacy budget (ε)</span>
          <span className="font-mono font-bold">{eps.toFixed(2)}</span>
        </div>
        <Slider
          value={[eps]} min={0.1} max={2} step={0.05}
          onValueChange={(v) => setEps(v[0])}
          className="mt-3"
        />
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
          <span>Stronger privacy</span><span>Higher fidelity</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl glass p-3">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Fidelity</p>
          <p className="font-mono text-2xl font-bold text-primary">{fidelity}%</p>
        </div>
        <div className="rounded-xl glass p-3">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Protection</p>
          <p className="font-mono text-2xl font-bold text-accent">{protection}%</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Lower ε → more Laplace noise → stronger differential privacy guarantee.
      </p>
    </div>
  );
}

interface HeroLandingProps {
  onLaunch?: () => void;
  onDemo?: () => void;
}

const FloatingChip = ({
  icon: Icon, label, value, className, color, delay = "0s",
}: { icon: any; label: string; value: string; className: string; color: string; delay?: string }) => (
  <div
    className={`absolute rounded-2xl glass p-4 shadow-elev animate-slide-up ${className}`}
    style={{ animationDelay: delay }}
  >
    <div className="flex items-center gap-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
        <Icon className="h-5 w-5 text-white" strokeWidth={2.5} />
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{label}</p>
        <p className="text-sm font-bold text-foreground">{value}</p>
      </div>
    </div>
  </div>
);

const OrbitIcon = ({
  icon: Icon, radius, duration, delay, size = "h-10 w-10", iconCls = "h-4 w-4 text-primary",
}: { icon: any; radius: number; duration: number; delay: number; size?: string; iconCls?: string }) => (
  <div
    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    style={{
      width: radius * 2,
      height: radius * 2,
      animation: `spin-slow ${duration}s linear infinite`,
      animationDelay: `${delay}s`,
    }}
  >
    <div
      className={`absolute left-1/2 -translate-x-1/2 ${size} grid place-items-center rounded-xl glass`}
      style={{ top: -16 }}
    >
      <Icon className={iconCls} strokeWidth={2.5} />
    </div>
  </div>
);

const Bar = ({ h, delay, color }: { h: string; delay: string; color: string }) => (
  <div
    className={`w-3 rounded-t-sm ${color} animate-slide-up origin-bottom`}
    style={{ height: h, animationDelay: delay }}
  />
);

const HeroLanding = ({ onLaunch, onDemo }: HeroLandingProps) => {
  const [openFeature, setOpenFeature] = useState<FeatureKey | null>(null);
  const [synthCount, setSynthCount] = useState(getTotalSynthesized());
  useEffect(() => subscribe(() => setSynthCount(getTotalSynthesized())), []);
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Aurora gradient backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-32 h-[32rem] w-[32rem] rounded-full bg-primary/25 blur-3xl animate-blob" />
        <div className="absolute top-1/3 -right-40 h-[34rem] w-[34rem] rounded-full bg-accent/30 blur-3xl animate-blob" style={{ animationDelay: "2s" }} />
        <div className="absolute -bottom-40 left-1/3 h-[30rem] w-[30rem] rounded-full bg-primary-glow/25 blur-3xl animate-blob" style={{ animationDelay: "4s" }} />
      </div>

      {/* Grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--primary)/0.15) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)/0.15) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 25%, transparent 75%)",
        }}
      />

      {/* Nav */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5 animate-fade-in-scale">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl gradient-cyan shadow-glow">
            <Dna className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            <span className="absolute inset-0 rounded-xl bg-primary/40 animate-pulse-ring" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            MedSynth<span className="text-gradient"> AI+</span>
          </span>
        </div>
        <div className="hidden items-center gap-8 md:flex" />
        <button
          onClick={onLaunch}
          className="inline-flex items-center gap-2 rounded-full gradient-cyan px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-105 transition-transform animate-fade-in-scale"
        >
          Launch Console <ArrowRight className="h-4 w-4" />
        </button>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl gap-10 px-6 pt-6 pb-20 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pt-12">
        {/* Left */}
        <div className="flex flex-col justify-center">
          <div className="inline-flex w-fit items-center gap-2 rounded-full glass px-4 py-2 animate-slide-up">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span className="text-xs font-semibold">
              Differential Privacy · ε-calibrated · HIPAA-aligned
            </span>
          </div>

          <h1
            className="mt-6 font-display text-5xl font-extrabold leading-[1.02] md:text-6xl lg:text-7xl animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            Decoding{" "}
            <span className="text-gradient">healthcare data</span>{" "}
            into{" "}
            <span className="relative inline-block">
              safe intelligence
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                <path d="M2 9 Q 50 0 100 6 T 198 4" stroke="hsl(var(--accent))" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
            .
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted-foreground animate-slide-up" style={{ animationDelay: "0.2s" }}>
            DNA-grade synthetic datasets, neural insight engines, and India-specific
            epidemiological intelligence — purpose-built for hospitals, pharma & research labs.
          </p>

          <div className="mt-8 flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <button
              onClick={onDemo}
              className="group inline-flex items-center gap-2 rounded-full gradient-violet px-7 py-4 font-semibold text-accent-foreground shadow-elev hover:scale-105 transition-transform"
            >
              <Zap className="h-5 w-5" />
              Run live demo
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onLaunch}
              className="inline-flex items-center gap-2 rounded-full glass px-7 py-4 font-semibold hover:scale-105 transition-transform"
            >
              <Database className="h-5 w-5 text-primary" />
              Upload dataset
            </button>
          </div>

          {/* Trust strip */}
          <div className="mt-12 grid grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: "0.4s" }}>
            {[
              { v: "98.4%", l: "Fidelity score", c: "text-primary" },
              { v: "ε 0.8", l: "Privacy budget", c: "text-accent" },
              { v: "12M+", l: "Synthetic rows", c: "text-primary-glow" },
            ].map((s) => (
              <div key={s.l}>
                <p className={`font-mono text-3xl font-extrabold ${s.c}`}>{s.v}</p>
                <p className="text-sm text-muted-foreground">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right — animated DNA + Brain scene */}
        <div
          className="relative h-[600px] lg:h-[680px] animate-fade-in-scale"
          style={{ animationDelay: "0.2s" }}
        >
          {/* Glow disc */}
          <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full gradient-violet opacity-30 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 animate-pulse-ring" />

          {/* Spinning rings */}
          <div className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2">
            <svg className="h-full w-full animate-spin-slow" viewBox="0 0 200 200">
              <defs>
                <linearGradient id="ring" x1="0" x2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="50%" stopColor="hsl(var(--accent))" />
                  <stop offset="100%" stopColor="hsl(var(--primary-glow))" />
                </linearGradient>
              </defs>
              <circle cx="100" cy="100" r="92" stroke="url(#ring)" strokeWidth="1" strokeDasharray="3 7" fill="none" opacity="0.7" />
              <circle cx="100" cy="100" r="78" stroke="url(#ring)" strokeWidth="0.6" strokeDasharray="2 5" fill="none" opacity="0.5" />
            </svg>
          </div>

          {/* Orbiting medical icons */}
          <OrbitIcon icon={Brain} radius={210} duration={28} delay={0} iconCls="h-5 w-5 text-accent" />
          <OrbitIcon icon={Atom} radius={210} duration={28} delay={-7} iconCls="h-5 w-5 text-primary" />
          <OrbitIcon icon={Microscope} radius={210} duration={28} delay={-14} iconCls="h-5 w-5 text-primary-glow" />
          <OrbitIcon icon={Pill} radius={210} duration={28} delay={-21} iconCls="h-5 w-5 text-accent" />
          <OrbitIcon icon={HeartPulse} radius={160} duration={18} delay={-3} iconCls="h-4 w-4 text-accent" size="h-9 w-9" />
          <OrbitIcon icon={FlaskConical} radius={160} duration={18} delay={-12} iconCls="h-4 w-4 text-primary" size="h-9 w-9" />

          {/* DNA + Brain hero image */}
          <img
            src={dnaHero}
            alt="DNA helix and neural brain visualization"
            width={1024}
            height={1024}
            className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 object-contain animate-float-slow"
            style={{ filter: "drop-shadow(0 0 60px hsl(var(--accent) / 0.5)) drop-shadow(0 0 30px hsl(var(--primary) / 0.4))" }}
          />

          {/* Floating cards */}
          <FloatingChip
            icon={Shield}
            label="Privacy"
            value="ε = 0.8 (High)"
            color="gradient-violet"
            className="top-6 left-0 lg:-left-4"
            delay="0.5s"
          />

          <div
            className="absolute top-4 right-0 lg:-right-4 rounded-2xl glass p-4 shadow-elev animate-slide-up w-56"
            style={{ animationDelay: "0.7s" }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold">Tumor risk · India</p>
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 flex h-20 items-end gap-1.5">
              <Bar h="40%" delay="0.9s" color="bg-primary/60" />
              <Bar h="65%" delay="1.0s" color="bg-primary" />
              <Bar h="50%" delay="1.1s" color="bg-primary-glow" />
              <Bar h="80%" delay="1.2s" color="bg-accent" />
              <Bar h="92%" delay="1.3s" color="bg-accent" />
              <Bar h="70%" delay="1.4s" color="bg-accent/80" />
              <Bar h="55%" delay="1.5s" color="bg-primary/70" />
              <Bar h="45%" delay="1.6s" color="bg-warning" />
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">Smokers vs non-smokers · 18-65</p>
          </div>

          <FloatingChip
            icon={Brain}
            label="Neural model"
            value="98.4% fidelity"
            color="gradient-cyan"
            className="bottom-40 left-0 lg:-left-6"
            delay="0.9s"
          />

          <FloatingChip
            icon={Globe2}
            label="India module"
            value="12 cohorts active"
            color="gradient-violet"
            className="bottom-12 right-2 lg:-right-6"
            delay="1.1s"
          />

          <div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full glass px-4 py-2.5 animate-slide-up"
            style={{ animationDelay: "1.3s" }}
          >
            <Lock className="h-3.5 w-3.5 text-primary animate-heartbeat" />
            <span className="text-xs font-semibold">Streaming · 24,180 rows synthesized</span>
          </div>
        </div>
      </section>

      {/* Feature row */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-20">
        <div className="grid gap-4 md:grid-cols-4">
          {([
            { k: "dna", i: Dna, t: "Synthetic DNA", d: "GAN-style generation with Laplace noise injection.", c: "gradient-cyan" },
            { k: "privacy", i: Shield, t: "Privacy Slider", d: "Tune ε between fidelity and protection in real time.", c: "gradient-violet" },
            { k: "neural", i: Brain, t: "Neural Insights", d: "Similarity, accuracy & privacy scores at a glance.", c: "bg-accent" },
            { k: "india", i: Globe2, t: "India Module", d: "Population-calibrated tumor & lifestyle insights.", c: "bg-primary" },
          ] as const).map((f, i) => (
            <button
              key={f.t}
              onClick={() => setOpenFeature(f.k as FeatureKey)}
              className="group text-left rounded-2xl glass p-5 hover:scale-[1.02] hover:border-primary/40 transition-all animate-slide-up focus:outline-none focus:ring-2 focus:ring-primary/50"
              style={{ animationDelay: `${0.4 + i * 0.1}s` }}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.c} shadow-glow`}>
                <f.i className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
              </div>
              <h3 className="mt-4 text-base font-bold flex items-center gap-1.5">
                {f.t} <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </button>
          ))}
        </div>
      </section>

      <Dialog open={openFeature !== null} onOpenChange={(o) => !o && setOpenFeature(null)}>
        <DialogContent className="glass border-primary/20 max-w-lg">
          {openFeature && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-display">{featureData[openFeature].title}</DialogTitle>
                <DialogDescription>{featureData[openFeature].subtitle}</DialogDescription>
              </DialogHeader>
              <div className="mt-2">{featureData[openFeature].body}</div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default HeroLanding;
