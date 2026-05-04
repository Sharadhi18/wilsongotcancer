import { Row } from "./medsynth";

export type Role = "hospital" | "researcher" | "pharma";

const KEY_DATA = (role: Role) => `medsynth:data:${role}`;
const KEY_TOTAL = "medsynth:total_synthesized";
const EVT = "medsynth:update";

export interface PersistedRoleData {
  original: Row[];
  synthetic: Row[];
  fileName?: string;
  updatedAt: number;
}

export function loadRoleData(role: Role): PersistedRoleData | null {
  try {
    const raw = localStorage.getItem(KEY_DATA(role));
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveRoleData(role: Role, data: PersistedRoleData) {
  try {
    localStorage.setItem(KEY_DATA(role), JSON.stringify(data));
    window.dispatchEvent(new CustomEvent(EVT));
  } catch { /* quota */ }
}

export function getTotalSynthesized(): number {
  const v = Number(localStorage.getItem(KEY_TOTAL) || "0");
  return Number.isFinite(v) ? v : 0;
}

export function addSynthesized(n: number) {
  const total = getTotalSynthesized() + n;
  localStorage.setItem(KEY_TOTAL, String(total));
  window.dispatchEvent(new CustomEvent(EVT));
  return total;
}

export function subscribe(cb: () => void) {
  const handler = () => cb();
  window.addEventListener(EVT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVT, handler);
    window.removeEventListener("storage", handler);
  };
}
