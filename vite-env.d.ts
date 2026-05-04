// Synthetic data generation + privacy/insights utilities (simulated)

export type Row = Record<string, string | number>;

export const SAMPLE_HEADERS = [
  "patient_id", "age", "gender", "smoker", "alcohol",
  "bmi", "systolic_bp", "cholesterol", "glucose", "tumor_marker", "diagnosis"
];

const DIAGNOSES = ["Healthy", "Hypertension", "Diabetes", "Cardiac", "Tumor-Benign", "Tumor-Malignant"];

function rand(min: number, max: number) { return Math.random() * (max - min) + min; }
function randInt(min: number, max: number) { return Math.floor(rand(min, max + 1)); }
function pick<T>(arr: T[]): T { return arr[randInt(0, arr.length - 1)]; }

export function generateSampleDataset(n = 80): Row[] {
  return Array.from({ length: n }, (_, i) => {
    const age = randInt(18, 82);
    const smoker = Math.random() < 0.32 ? "yes" : "no";
    const alcohol = Math.random() < 0.45 ? "yes" : "no";
    const bmi = +rand(17, 36).toFixed(1);
    const tumorRisk = (smoker === "yes" ? 0.35 : 0.08) + (age > 55 ? 0.18 : 0) + (alcohol === "yes" ? 0.06 : 0);
    const diag = Math.random() < tumorRisk ? pick(["Tumor-Benign", "Tumor-Malignant"]) : pick(DIAGNOSES);
    return {
      patient_id: `P${1000 + i}`,
      age,
      gender: pick(["M", "F"]),
      smoker,
      alcohol,
      bmi,
      systolic_bp: randInt(105, 165),
      cholesterol: randInt(150, 260),
      glucose: randInt(75, 180),
      tumor_marker: +rand(0.1, 9.5).toFixed(2),
      diagnosis: diag,
    };
  });
}

// Add Laplace-style noise for differential privacy simulation
function laplaceNoise(scale: number) {
  const u = Math.random() - 0.5;
  return -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
}

export interface SynthOptions { privacy: number; rows: number; indiaMode?: boolean; }

export function generateSynthetic(source: Row[], opts: SynthOptions): Row[] {
  const noiseScale = opts.privacy / 12; // 0..~8
  const numericKeys = Object.keys(source[0] || {}).filter(k => typeof source[0][k] === "number");
  const indiaShift = opts.indiaMode ? { age: -4, bmi: -2, glucose: 12, systolic_bp: 4 } as Record<string, number> : {};

  return Array.from({ length: opts.rows }, (_, i) => {
    const base = { ...source[randInt(0, source.length - 1)] };
    const out: Row = { patient_id: `S${2000 + i}` };
    for (const k of Object.keys(base)) {
      if (k === "patient_id") continue;
      const v = base[k];
      if (typeof v === "number") {
        const shift = indiaShift[k] ?? 0;
        const noisy = v + laplaceNoise(Math.max(1, Math.abs(v) * noiseScale * 0.05)) + shift;
        out[k] = +noisy.toFixed(k === "bmi" || k === "tumor_marker" ? 2 : 0);
      } else {
        // categorical: small flip probability based on privacy
        if (Math.random() < opts.privacy / 400) {
          if (k === "smoker" || k === "alcohol") out[k] = v === "yes" ? "no" : "yes";
          else if (k === "gender") out[k] = v === "M" ? "F" : "M";
          else out[k] = v;
        } else out[k] = v;
      }
    }
    if (!numericKeys.length) {/* noop */}
    return out;
  });
}

export function trustMetrics(privacy: number, indiaMode: boolean) {
  const similarity = Math.max(55, 99 - privacy * 0.42 - (indiaMode ? 3 : 0));
  const accuracy = Math.max(58, 96 - privacy * 0.36);
  const privacyScore = Math.min(99, 50 + privacy * 0.5);
  const reidRisk = Math.max(0.1, 12 - privacy * 0.11);
  return {
    similarity: +similarity.toFixed(1),
    accuracy: +accuracy.toFixed(1),
    privacyScore: +privacyScore.toFixed(1),
    reidRisk: +reidRisk.toFixed(2),
    epsilon: +(10 / Math.max(0.1, privacy / 10)).toFixed(2),
  };
}

export function smokerInsights(rows: Row[]) {
  const smokers = rows.filter(r => r.smoker === "yes");
  const non = rows.filter(r => r.smoker === "no");
  const tumorRate = (g: Row[]) => g.length ? +(g.filter(r => String(r.diagnosis).startsWith("Tumor")).length / g.length * 100).toFixed(1) : 0;
  const cardiacRate = (g: Row[]) => g.length ? +(g.filter(r => r.diagnosis === "Cardiac" || r.diagnosis === "Hypertension").length / g.length * 100).toFixed(1) : 0;
  return [
    { category: "Tumor risk", smoker: tumorRate(smokers), nonSmoker: tumorRate(non) },
    { category: "Cardiac/HTN", smoker: cardiacRate(smokers), nonSmoker: cardiacRate(non) },
    { category: "Diabetes", smoker: +(smokers.filter(r => r.diagnosis === "Diabetes").length / Math.max(1, smokers.length) * 100).toFixed(1), nonSmoker: +(non.filter(r => r.diagnosis === "Diabetes").length / Math.max(1, non.length) * 100).toFixed(1) },
  ];
}

export function diagnosisDistribution(rows: Row[]) {
  const map = new Map<string, number>();
  rows.forEach(r => map.set(String(r.diagnosis), (map.get(String(r.diagnosis)) || 0) + 1));
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

export function ageRiskCurve(rows: Row[]) {
  const buckets = [[18,29],[30,39],[40,49],[50,59],[60,69],[70,85]];
  return buckets.map(([lo, hi]) => {
    const g = rows.filter(r => +r.age >= lo && +r.age <= hi);
    const tumor = g.length ? g.filter(r => String(r.diagnosis).startsWith("Tumor")).length / g.length * 100 : 0;
    return { age: `${lo}-${hi}`, tumorRisk: +tumor.toFixed(1), patients: g.length };
  });
}

export function indiaVsGlobal() {
  return [
    { metric: "Diabetes prevalence", India: 11.4, Global: 8.5 },
    { metric: "Hypertension", India: 28.5, Global: 22.0 },
    { metric: "Tobacco use", India: 27.0, Global: 18.7 },
    { metric: "Oral cancer", India: 9.8, Global: 3.2 },
    { metric: "Lung cancer", India: 6.9, Global: 11.4 },
    { metric: "Cervical cancer", India: 18.0, Global: 13.3 },
  ];
}

export function indiaTumorTrends() {
  return [
    { year: "2018", Oral: 110, Breast: 162, Cervical: 96, Lung: 68 },
    { year: "2019", Oral: 118, Breast: 170, Cervical: 99, Lung: 71 },
    { year: "2020", Oral: 121, Breast: 178, Cervical: 102, Lung: 74 },
    { year: "2021", Oral: 128, Breast: 188, Cervical: 105, Lung: 78 },
    { year: "2022", Oral: 134, Breast: 197, Cervical: 108, Lung: 82 },
    { year: "2023", Oral: 141, Breast: 208, Cervical: 110, Lung: 85 },
    { year: "2024", Oral: 148, Breast: 219, Cervical: 113, Lung: 88 },
  ];
}

export function tumorRisk(age: number, smoker: boolean, alcohol: boolean, family: boolean) {
  let p = 0.04;
  p += Math.max(0, (age - 30)) * 0.0085;
  if (smoker) p += 0.18;
  if (alcohol) p += 0.06;
  if (family) p += 0.09;
  p = Math.min(0.97, p);
  return +(p * 100).toFixed(1);
}

export function toCSV(rows: Row[]): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(","), ...rows.map(r => headers.map(h => escape(r[h])).join(","))].join("\n");
}

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
