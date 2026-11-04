import type { WeaponType } from "./types";
export type BattleResult = {
  bossId: string; bossName: string; weapon: WeaponType;
  elapsedMs: number; damageTaken: number; won: boolean; assisted: boolean;
};
export type Mastery = { clears: number; clean: boolean; flawless: boolean; bestMs: number | null };
export type Progress = Record<string, Mastery>;
export const PROGRESS_KEY = "boss-rush-mastery-v1";
export function recordClear(progress: Progress, result: BattleResult): Progress {
  if (!result.won || result.assisted) return progress;
  const previous = Object.prototype.hasOwnProperty.call(progress, result.bossId) ? progress[result.bossId] : undefined;
  return { ...progress, [result.bossId]: {
    clears: (previous?.clears ?? 0) + 1,
    clean: true,
    flawless: !!previous?.flawless || result.damageTaken === 0,
    bestMs: previous?.bestMs == null ? result.elapsedMs : Math.min(previous.bestMs, result.elapsedMs),
  }};
}
export function readProgress(raw: string | null): Progress {
  if (!raw) return {};
  try {
    const input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const output: Progress = {};
    for (const [id, entry] of Object.entries(input)) {
      if (!/^[a-z][a-z0-9_]*$/.test(id) || id === "__proto__" || !entry || typeof entry !== "object") continue;
      const value = entry as Partial<Mastery>;
      if (!Number.isSafeInteger(value.clears) || (value.clears ?? 0) < 1) continue;
      output[id] = { clears: value.clears!, clean: value.clean === true, flawless: value.flawless === true,
        bestMs: typeof value.bestMs === "number" && Number.isFinite(value.bestMs) && value.bestMs >= 0 ? value.bestMs : null };
    }
    return output;
  } catch { return {}; }
}
export function formatBattleTime(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
