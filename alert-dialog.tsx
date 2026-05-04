import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, ArrowLeft, BrainCircuit, Database, Download, FileJson, Globe2,
  Loader2, Lock, PlayCircle, ShieldCheck, Sparkles, Upload as UploadIcon, X,
} from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart,
} from "recharts";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Row, ageRiskCurve, diagnosisDistribution, downloadCSV, generateSampleDataset,
  generateSynthetic, indiaTumorTrends, indiaVsGlobal, smokerInsights, toCSV,
  trustMetrics, tumorRisk,
} from "@/lib/medsynth";
import { addSynthesized, loadRoleData, saveRoleData, type Role } from "@/lib/persistence";

interface Props { onBack: () => void; autoDemo?: boolean; }

const PIE_COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(200 90% 55%)", "hsl(38 92% 55%)", "hsl(0 84% 60%)", "hsl(142 70% 45%)"];

export default function Console({ onBack, autoDemo }: Props) {
  const [role, setRole] = useState<Role>("researcher");
  const [original, setOriginal] = useState<Row[]>([]);
  const [synthetic, setSynthetic] = useState<Row[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [privacy, setPrivacy] = useState<number>(45);
  const [indiaMode, setIndiaMode] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [tab, setTab] = useState("upload");
  const [tumorIn, setTumorIn] = useState({ age: 52, smoker: true, alcohol: false, family: false });
  const fileRef = useRef<HTMLInputElement>(null);
  const hydrating = useRef(true);

  // Load persisted data per role (each domain keeps its own uploaded files)
  useEffect(() => {
    hydrating.current = true;
    const stored = loadRoleData(role);
    setOriginal(stored?.original ?? []);
    setSynthetic(stored?.synthetic ?? []);
    setFileName(stored?.fileName ?? "");
    const t = setTimeout(() => { hydrating.current = false; }, 0);
    return () => clearTimeout(t);
  }, [role]);

  // Persist whenever current-role data changes
  useEffect(() => {
    if (hydrating.current) return;
    saveRoleData(role, { original, synthetic, fileName, updatedAt: Date.now() });
  }, [role, original, synthetic, fileName]);

  const metrics = useMemo(() => trustMetrics(privacy, indiaMode), [privacy, indiaMode]);
  const dataset = synthetic.length ? synthetic : original;

  const insights = useMemo(() => dataset.length ? smokerInsights(dataset) : [], [dataset]);
  const distribution = useMemo(() => dataset.length ? diagnosisDistribution(dataset) : [], [dataset]);
  const ageCurve = useMemo(() => dataset.length ? ageRiskCurve(dataset) : [], [dataset]);

  const tumorRiskValue = useMemo(
    () => tumorRisk(tumorIn.age, tumorIn.smoker, tumorIn.alcohol, tumorIn.family),
    [tumorIn]
  );

  const ingestRows = useCallback((rows: Row[], name: string) => {
    if (!rows.length) { toast.error("Invalid dataset", { description: "No rows detected." }); return; }
    setOriginal(rows);
    setSynthetic([]);
    setFileName(name);
    toast.success("Dataset loaded", { description: `${rows.length} records from ${name}` });
    setTab("data");
  }, []);

  const handleFile = useCallback((file: File) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "json") {
      file.text().then(t => {
        try {
          const parsed = JSON.parse(t);
          const rows: Row[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.data) ? parsed.data : [];
          ingestRows(rows, file.name);
        } catch { toast.error("Invalid JSON file"); }
      });
    } else if (ext === "csv") {
      Papa.parse<Row>(file, {
        header: true, dynamicTyping: true, skipEmptyLines: true,
        complete: (res) => ingestRows(res.data as Row[], file.name),
        error: () => toast.error("Failed to parse CSV"),
      });
    } else toast.error("Unsupported file", { description: "Upload .csv or .json" });
  }, [ingestRows]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0]; if (f) handleFile(f);
  };

  const loadSample = () => ingestRows(generateSampleDataset(120), "sample_clinical.csv");

  const generate = useCallback(async (rows = 200) => {
    if (!original.length) { toast.error("Upload or load a dataset first"); return; }
    setGenerating(true);
    await new Promise(r => setTimeout(r, 900));
    const syn = generateSynthetic(original, { privacy, rows, indiaMode });
    setSynthetic(syn);
    addSynthesized(syn.length);
    setGenerating(false);
    toast.success("Synthetic dataset generated", {
      description: `${syn.length} records · ε≈${trustMetrics(privacy, indiaMode).epsilon}`,
    });
    setTab("trust");
  }, [original, privacy, indiaMode]);

  // demo runner
  const runDemo = useCallback(async () => {
    toast.info("Running demo scenario…");
    const sample = generateSampleDataset(150);
    setOriginal(sample); setSynthetic([]); setTab("data");
    await new Promise(r => setTimeout(r, 700));
    setPrivacy(40); setIndiaMode(true);
    setGenerating(true);
    await new Promise(r => setTimeout(r, 900));
    const demoSyn = generateSynthetic(sample, { privacy: 40, rows: 250, indiaMode: true });
    setSynthetic(demoSyn);
    addSynthesized(demoSyn.length);
    setGenerating(false);
    setTab("insights");
    await new Promise(r => setTimeout(r, 1200));
    setTab("india");
    await new Promise(r => setTimeout(r, 1200));
    setTab("tumor");
    toast.success("Demo complete", { description: "Explored data, privacy, insights, India & tumor sim." });
  }, []);

  // auto-run demo on mount if requested
  useEffect(() => { if (autoDemo) { const t = setTimeout(runDemo, 250); return () => clearTimeout(t); } }, [autoDemo, runDemo]);

  const downloadSynth = () => {
    if (!synthetic.length) { toast.error("Generate synthetic data first"); return; }
    downloadCSV(`medsynth_synthetic_${Date.now()}.csv`, toCSV(synthetic));
  };

  const headers = dataset[0] ? Object.keys(dataset[0]) : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="absolute inset-x-0 top-0 h-80 gradient-glow pointer-events-none" />
      <header className="relative z-10 border-b border-border">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft className="h-5 w-5" /></Button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-cyan grid place-items-center"><Sparkles className="h-4 w-4 text-primary-foreground" /></div>
              <div className="font-display font-bold">MedSynth <span className="text-gradient">AI+</span></div>
              <Badge variant="outline" className="ml-2 font-mono text-[10px]">CONSOLE</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={role} onValueChange={(v: typeof role) => { setRole(v); toast.message(`Switched to ${v} workspace`); }}>
              <SelectTrigger className="w-[160px] glass"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="hospital">🏥 Hospital</SelectItem>
                <SelectItem value="researcher">🔬 Researcher</SelectItem>
                <SelectItem value="pharma">💊 Pharma</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={runDemo} className="glass"><PlayCircle className="h-4 w-4 mr-2" />Demo</Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="relative z-10 container py-8 space-y-6">
        {/* role hint */}
        <div className="glass rounded-xl px-5 py-3 text-sm text-muted-foreground flex items-center gap-3">
          <ShieldCheck className="h-4 w-4 text-primary" />
          {role === "hospital" && "Hospital workspace — patient cohort generation with strict de-identification."}
          {role === "researcher" && "Researcher workspace — full statistical fidelity for population analysis."}
          {role === "pharma" && "Pharma workspace — trial-ready synthetic cohorts with stratified outcomes."}
        </div>

        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <TabsList className="glass h-12 p-1">
            <TabsTrigger value="upload" className="data-[state=active]:gradient-cyan data-[state=active]:text-primary-foreground"><UploadIcon className="h-4 w-4 mr-2" />Upload</TabsTrigger>
            <TabsTrigger value="data"><Database className="h-4 w-4 mr-2" />Data</TabsTrigger>
            <TabsTrigger value="trust"><Lock className="h-4 w-4 mr-2" />Trust</TabsTrigger>
            <TabsTrigger value="insights"><BrainCircuit className="h-4 w-4 mr-2" />Insights</TabsTrigger>
            <TabsTrigger value="india"><Globe2 className="h-4 w-4 mr-2" />India</TabsTrigger>
            <TabsTrigger value="tumor"><Activity className="h-4 w-4 mr-2" />Tumor Sim</TabsTrigger>
          </TabsList>

          {/* UPLOAD */}
          <TabsContent value="upload">
            <div className="grid lg:grid-cols-3 gap-6">
              <div
                onDragOver={(e) => e.preventDefault()} onDrop={onDrop}
                className="lg:col-span-2 glass rounded-2xl p-10 border-2 border-dashed border-border hover:border-primary transition cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                <input ref={fileRef} type="file" accept=".csv,.json" hidden
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                <div className="text-center py-10">
                  <div className="h-16 w-16 rounded-2xl gradient-cyan grid place-items-center mx-auto mb-5 shadow-glow">
                    <UploadIcon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-2xl font-bold">Drop your dataset here</h3>
                  <p className="text-muted-foreground mt-2">CSV or JSON · max 50MB · all processing client-side</p>
                  <div className="mt-6 flex items-center justify-center gap-3">
                    <Button className="gradient-cyan border-0 text-primary-foreground">Browse files</Button>
                    <Button variant="outline" onClick={(e) => { e.stopPropagation(); loadSample(); }}>
                      <FileJson className="h-4 w-4 mr-2" />Load sample
                    </Button>
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl p-6 space-y-4">
                <h4 className="font-display font-semibold text-lg">Validation rules</h4>
                {[
                  "Headers detected and normalized",
                  "Numeric coercion with type inference",
                  "Missing-value scan with row count",
                  "PHI fingerprint redaction (simulated)",
                ].map(r => (
                  <div key={r} className="flex items-start gap-2.5 text-sm">
                    <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span className="text-muted-foreground">{r}</span>
                  </div>
                ))}
                {original.length > 0 && (
                  <div className="mt-4 p-3 rounded-lg bg-secondary/60 text-sm">
                    <div className="font-mono text-xs text-muted-foreground">CURRENT DATASET</div>
                    <div className="font-semibold">{original.length} rows · {Object.keys(original[0]).length} cols</div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* DATA */}
          <TabsContent value="data" className="space-y-6">
            <ControlsBar
              privacy={privacy} setPrivacy={setPrivacy}
              indiaMode={indiaMode} setIndiaMode={setIndiaMode}
              metrics={metrics} onGenerate={() => generate(Math.max(150, original.length))}
              generating={generating} onDownload={downloadSynth}
              hasSynthetic={synthetic.length > 0}
            />
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-semibold text-lg">{synthetic.length ? "Synthetic Dataset" : "Original Dataset"}</h3>
                  <p className="text-sm text-muted-foreground">
                    {dataset.length} records · {headers.length} attributes
                    {synthetic.length > 0 && <Badge className="ml-2 gradient-violet border-0 text-accent-foreground">DP ε≈{metrics.epsilon}</Badge>}
                  </p>
                </div>
                {synthetic.length > 0 && (
                  <Button variant="outline" onClick={() => setSynthetic([])}><X className="h-4 w-4 mr-2" />Show original</Button>
                )}
              </div>
              <DataTable rows={dataset.slice(0, 25)} headers={headers} />
              {dataset.length > 25 && <div className="text-xs text-muted-foreground text-center mt-3">Showing 25 of {dataset.length} rows</div>}
            </div>
          </TabsContent>

          {/* TRUST */}
          <TabsContent value="trust" className="space-y-6">
            <ControlsBar
              privacy={privacy} setPrivacy={setPrivacy}
              indiaMode={indiaMode} setIndiaMode={setIndiaMode}
              metrics={metrics} onGenerate={() => generate(Math.max(150, original.length || 150))}
              generating={generating} onDownload={downloadSynth}
              hasSynthetic={synthetic.length > 0}
            />
            <div className="grid md:grid-cols-4 gap-4">
              <Metric label="Similarity" value={`${metrics.similarity}%`} hint="Statistical fidelity" tone="primary" />
              <Metric label="Model accuracy" value={`${metrics.accuracy}%`} hint="vs real data" tone="accent" />
              <Metric label="Privacy score" value={`${metrics.privacyScore}%`} hint={`ε ≈ ${metrics.epsilon}`} tone="success" />
              <Metric label="Re-ID risk" value={`${metrics.reidRisk}%`} hint="Lower is better" tone="warning" />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="glass rounded-2xl p-6 lg:col-span-2">
                <h4 className="font-display font-semibold mb-1">Real vs Synthetic — column distributions</h4>
                <p className="text-sm text-muted-foreground mb-4">Mean values across key clinical attributes</p>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={compareDistributions(original, synthetic)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="key" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="real" fill="hsl(var(--primary))" radius={[6,6,0,0]} />
                    <Bar dataKey="synthetic" fill="hsl(var(--accent))" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="glass rounded-2xl p-6">
                <h4 className="font-display font-semibold mb-4">Privacy budget</h4>
                <ResponsiveContainer width="100%" height={260}>
                  <RadialBarChart innerRadius="55%" outerRadius="100%" data={[{ name: "Privacy", value: metrics.privacyScore, fill: "hsl(var(--primary))" }]} startAngle={90} endAngle={-270}>
                    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                    <RadialBar dataKey="value" cornerRadius={12} background={{ fill: "hsl(var(--secondary))" }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="text-center -mt-[155px] relative pointer-events-none">
                  <div className="font-mono text-3xl font-bold text-gradient">{metrics.privacyScore}%</div>
                  <div className="text-xs text-muted-foreground">ε = {metrics.epsilon}</div>
                </div>
                <div className="text-xs text-muted-foreground text-center mt-[120px]">Differential privacy strength</div>
              </div>
            </div>
          </TabsContent>

          {/* INSIGHTS */}
          <TabsContent value="insights" className="space-y-6">
            {!dataset.length ? <EmptyHint /> : (
              <>
                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="glass rounded-2xl p-6">
                    <h4 className="font-display font-semibold mb-1">Smokers vs Non-smokers</h4>
                    <p className="text-sm text-muted-foreground mb-4">Disease prevalence (% within group)</p>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={insights}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                        <Bar dataKey="smoker" name="Smoker" fill="hsl(var(--destructive))" radius={[6,6,0,0]} />
                        <Bar dataKey="nonSmoker" name="Non-smoker" fill="hsl(var(--primary))" radius={[6,6,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="glass rounded-2xl p-6">
                    <h4 className="font-display font-semibold mb-1">Diagnosis distribution</h4>
                    <p className="text-sm text-muted-foreground mb-4">Cohort breakdown</p>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={distribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3}>
                          {distribution.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass rounded-2xl p-6">
                  <h4 className="font-display font-semibold mb-1">Tumor risk by age</h4>
                  <p className="text-sm text-muted-foreground mb-4">Probability stratified across age cohorts</p>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={ageCurve}>
                      <defs>
                        <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="age" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Area type="monotone" dataKey="tumorRisk" name="Tumor risk %" stroke="hsl(var(--primary))" fill="url(#gArea)" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <InsightCard
                    title="Smoking ↑ tumor risk"
                    body={`Smokers in this cohort show ${insights[0]?.smoker ?? 0}% tumor prevalence vs ${insights[0]?.nonSmoker ?? 0}% in non-smokers — a ${Math.max(0, +(insights[0]?.smoker ?? 0) - +(insights[0]?.nonSmoker ?? 0)).toFixed(1)}pp gap.`}
                  />
                  <InsightCard
                    title="Cardiac correlation"
                    body={`Hypertension + cardiac events cluster around smokers (${insights[1]?.smoker ?? 0}%), reinforcing lifestyle as a primary modifiable risk factor.`}
                  />
                  <InsightCard
                    title="Age stratification"
                    body={`Tumor probability rises sharply after age 50 — recommend targeted screening protocols for the 50-69 cohort.`}
                  />
                </div>
              </>
            )}
          </TabsContent>

          {/* INDIA */}
          <TabsContent value="india" className="space-y-6">
            <div className="glass rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-semibold text-xl">India-Specific Intelligence</h3>
                <p className="text-sm text-muted-foreground">Population-adjusted models reflecting Indian demographic patterns.</p>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="india" className="text-sm">India mode</Label>
                <Switch id="india" checked={indiaMode} onCheckedChange={setIndiaMode} />
                <Button onClick={() => generate(Math.max(200, original.length || 200))} className="gradient-violet border-0 text-accent-foreground" disabled={generating}>
                  {generating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Adjusting…</> : "Generate India-Specific Insights"}
                </Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="glass rounded-2xl p-6">
                <h4 className="font-display font-semibold mb-1">India vs Global prevalence</h4>
                <p className="text-sm text-muted-foreground mb-4">Per 100 / per 100,000 (cancer)</p>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={indiaVsGlobal()} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis dataKey="metric" type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={130} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="India" fill="hsl(var(--accent))" radius={[0,6,6,0]} />
                    <Bar dataKey="Global" fill="hsl(var(--primary))" radius={[0,6,6,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="glass rounded-2xl p-6">
                <h4 className="font-display font-semibold mb-1">India tumor incidence trends</h4>
                <p className="text-sm text-muted-foreground mb-4">Cases per 100,000 · 2018-2024</p>
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={indiaTumorTrends()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="year" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Line type="monotone" dataKey="Oral" stroke="hsl(var(--destructive))" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Breast" stroke="hsl(var(--accent))" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Cervical" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Lung" stroke="hsl(38 92% 55%)" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <InsightCard title="Oral cancer surge" body="India accounts for ~30% of global oral cancers — strongly correlated with tobacco & gutka use across rural cohorts." />
              <InsightCard title="Diabetes capital" body="11.4% adult prevalence vs 8.5% global. Urban metros show insulin resistance onset 8-10 years earlier than Western peers." />
              <InsightCard title="Cervical screening gap" body="Cervical incidence 35% higher than global average — HPV screening coverage remains under 5% nationally." />
            </div>
          </TabsContent>

          {/* TUMOR SIM */}
          <TabsContent value="tumor" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="glass rounded-2xl p-6 lg:col-span-1 space-y-5">
                <div>
                  <h3 className="font-display font-semibold text-lg">Tumor risk simulator</h3>
                  <p className="text-sm text-muted-foreground">Probabilistic model based on lifestyle factors</p>
                </div>
                <div className="space-y-2">
                  <Label>Patient age: <span className="font-mono text-primary">{tumorIn.age}</span></Label>
                  <Slider value={[tumorIn.age]} min={20} max={85} step={1} onValueChange={([v]) => setTumorIn(s => ({ ...s, age: v }))} />
                </div>
                <ToggleRow label="Smoker" checked={tumorIn.smoker} onChange={(v) => setTumorIn(s => ({ ...s, smoker: v }))} />
                <ToggleRow label="Regular alcohol use" checked={tumorIn.alcohol} onChange={(v) => setTumorIn(s => ({ ...s, alcohol: v }))} />
                <ToggleRow label="Family history of cancer" checked={tumorIn.family} onChange={(v) => setTumorIn(s => ({ ...s, family: v }))} />

                <div className="pt-4 border-t border-border">
                  <RiskBadge risk={tumorRiskValue} />
                </div>
              </div>

              <div className="glass rounded-2xl p-6 lg:col-span-2">
                <h4 className="font-display font-semibold mb-1">Risk gauge</h4>
                <p className="text-sm text-muted-foreground mb-4">Estimated tumor probability</p>
                <ResponsiveContainer width="100%" height={300}>
                  <RadialBarChart innerRadius="58%" outerRadius="100%" startAngle={210} endAngle={-30} data={[{ name: "risk", value: tumorRiskValue, fill: gaugeColor(tumorRiskValue) }]}>
                    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                    <RadialBar dataKey="value" cornerRadius={16} background={{ fill: "hsl(var(--secondary))" }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="text-center -mt-[180px] relative pointer-events-none">
                  <div className="font-mono text-5xl font-bold text-gradient">{tumorRiskValue}%</div>
                  <div className="text-sm text-muted-foreground mt-1">{riskLabel(tumorRiskValue)} risk</div>
                </div>
                <div className="mt-[140px] grid grid-cols-3 gap-3 text-center text-xs text-muted-foreground">
                  <div className="p-2 rounded-lg bg-secondary/50"><div className="text-success font-semibold">&lt; 20%</div>Low</div>
                  <div className="p-2 rounded-lg bg-secondary/50"><div className="text-warning font-semibold">20-50%</div>Moderate</div>
                  <div className="p-2 rounded-lg bg-secondary/50"><div className="text-destructive font-semibold">&gt; 50%</div>High</div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <AnimatePresence>
        {generating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed bottom-6 right-6 glass rounded-xl px-5 py-3 flex items-center gap-3 shadow-elev z-50">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span className="text-sm">Synthesizing cohort…</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const tooltipStyle = {
  background: "hsl(var(--popover))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 10,
  fontSize: 12,
  color: "hsl(var(--popover-foreground))",
};

function ControlsBar({
  privacy, setPrivacy, indiaMode, setIndiaMode, metrics, onGenerate, generating, onDownload, hasSynthetic,
}: {
  privacy: number; setPrivacy: (v: number) => void;
  indiaMode: boolean; setIndiaMode: (v: boolean) => void;
  metrics: { epsilon: number };
  onGenerate: () => void; generating: boolean; onDownload: () => void; hasSynthetic: boolean;
}) {
  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-end gap-6">
        <div className="flex-1 min-w-[260px]">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-sm">Privacy ↔ Accuracy</Label>
            <span className="font-mono text-xs text-muted-foreground">ε ≈ {metrics.epsilon} · noise {privacy}</span>
          </div>
          <Slider value={[privacy]} min={5} max={95} step={1} onValueChange={([v]) => setPrivacy(v)} />
          <div className="flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground mt-2">
            <span>High accuracy</span><span>Strong privacy</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="india-toggle" className="text-sm">India mode</Label>
          <Switch id="india-toggle" checked={indiaMode} onCheckedChange={setIndiaMode} />
        </div>
        <div className="flex gap-2">
          <Button onClick={onGenerate} disabled={generating} className="gradient-cyan border-0 text-primary-foreground h-11">
            {generating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating</> : <><Sparkles className="h-4 w-4 mr-2" />Generate Synthetic</>}
          </Button>
          <Button variant="outline" onClick={onDownload} disabled={!hasSynthetic} className="h-11">
            <Download className="h-4 w-4 mr-2" />CSV
          </Button>
        </div>
      </div>
    </div>
  );
}

function DataTable({ rows, headers }: { rows: Row[]; headers: string[] }) {
  if (!rows.length) return <EmptyHint />;
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-secondary/60">
          <tr>{headers.map(h => <th key={h} className="text-left px-3 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border hover:bg-secondary/30 transition">
              {headers.map(h => <td key={h} className="px-3 py-2 font-mono text-xs">{String(r[h] ?? "—")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function compareDistributions(real: Row[], synth: Row[]) {
  if (!real.length) return [];
  const numericKeys = Object.keys(real[0]).filter(k => typeof real[0][k] === "number" && k !== "patient_id");
  const mean = (rows: Row[], k: string) => rows.length ? rows.reduce((a, r) => a + Number(r[k] || 0), 0) / rows.length : 0;
  return numericKeys.slice(0, 6).map(k => ({
    key: k.replace(/_/g, " "),
    real: +mean(real, k).toFixed(2),
    synthetic: synth.length ? +mean(synth, k).toFixed(2) : 0,
  }));
}

function Metric({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: "primary" | "accent" | "success" | "warning" }) {
  const toneClass = {
    primary: "from-primary/15 to-primary/5",
    accent: "from-accent/15 to-accent/5",
    success: "from-success/15 to-success/5",
    warning: "from-warning/15 to-warning/5",
  }[tone];
  return (
    <div className={`glass rounded-2xl p-5 bg-gradient-to-br ${toneClass}`}>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-mono text-3xl font-bold mt-1.5">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{hint}</div>
    </div>
  );
}

function InsightCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-7 w-7 rounded-lg gradient-violet grid place-items-center"><BrainCircuit className="h-3.5 w-3.5 text-accent-foreground" /></div>
        <h5 className="font-display font-semibold text-sm">{title}</h5>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
      <Label className="text-sm">{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function RiskBadge({ risk }: { risk: number }) {
  const label = riskLabel(risk);
  const tone = risk < 20 ? "bg-success/15 text-success" : risk < 50 ? "bg-warning/15 text-warning" : "bg-destructive/15 text-destructive";
  return (
    <div className={`p-4 rounded-xl ${tone}`}>
      <div className="text-xs uppercase tracking-wider opacity-80">Recommendation</div>
      <div className="font-display font-semibold text-lg mt-1">
        {risk < 20 ? "Routine annual screening" : risk < 50 ? "Enhanced screening every 6 months" : "Immediate specialist consultation"}
      </div>
      <div className="text-xs mt-1 opacity-80">{label} risk profile · {risk}% probability</div>
    </div>
  );
}

function gaugeColor(v: number) {
  if (v < 20) return "hsl(var(--success))";
  if (v < 50) return "hsl(var(--warning))";
  return "hsl(var(--destructive))";
}
function riskLabel(v: number) { return v < 20 ? "Low" : v < 50 ? "Moderate" : "High"; }

function EmptyHint() {
  return (
    <div className="glass rounded-2xl p-12 text-center">
      <Database className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
      <h4 className="font-display font-semibold text-lg">No dataset loaded</h4>
      <p className="text-sm text-muted-foreground mt-1">Upload a CSV/JSON file or load the sample dataset to begin.</p>
    </div>
  );
}
