import { CANVAS_H, CANVAS_W, FLOOR_Y, PLATFORMS } from "./constants";
import type { VictoryPortal } from "./victoryPortal";

export type EscapePhase = "rising" | "escape" | "collapse" | "explosion" | "complete";
export type CalamitasEscape = {
  phase: EscapePhase; elapsedMs: number; collapseMs: number; cutsceneMs: number; attempts: number;
  departureX: number; departureY: number;
};
export type EscapePlatform = { id: string; x: number; y: number; w: number; h: number; solid: boolean; cracking: boolean };
export const CALAMITAS_MAIN_PLATFORM = { x: 48, y: FLOOR_Y, w: CANVAS_W - 96, h: 20 };
export const ESCAPE_RISE_MS = 2200;
export const ESCAPE_CUTSCENE_MS = 3300;
export const CALAMITAS_EXIT = { x: 95, feetY: 195 };
const STEPS = [
  { x: 350, y: 390, w: 150, h: 16 },
  { x: 235, y: 325, w: 135, h: 16 },
  { x: 130, y: 260, w: 135, h: 16 },
  { x: 45, y: 195, w: 145, h: 18 },
];
export function createCalamitasEscape(attempts = 0): CalamitasEscape {
  return { phase: "rising", elapsedMs: 0, collapseMs: 0, cutsceneMs: 0, attempts, departureX: 0, departureY: 0 };
}
export function advanceCalamitasEscape(state: CalamitasEscape, elapsedMs: number, playerX: number, playerFeet: number) {
  const delta = Math.max(0, Math.min(100, elapsedMs));
  if (state.phase === "complete") return;
  if (state.phase === "explosion") {
    state.collapseMs += delta;
    state.cutsceneMs = Math.min(ESCAPE_CUTSCENE_MS, state.cutsceneMs + delta);
    if (state.cutsceneMs >= ESCAPE_CUTSCENE_MS) state.phase = "complete";
    return;
  }
  state.elapsedMs += delta;
  if (state.phase === "rising" && state.elapsedMs >= ESCAPE_RISE_MS) state.phase = "escape";
  if (state.phase === "escape" && playerX < 260 && playerFeet < 315) state.phase = "collapse";
  if (state.phase === "collapse") state.collapseMs += delta;
}
export function beginCalamitasExplosion(state: CalamitasEscape, x: number, y: number): boolean {
  if (state.phase !== "escape" && state.phase !== "collapse") return false;
  state.phase = "explosion"; state.cutsceneMs = 0; state.departureX = x; state.departureY = y;
  return true;
}
export function calamitasExitPortal(destination: VictoryPortal["destination"]): VictoryPortal {
  return { ...CALAMITAS_EXIT, theme: "standard", destination };
}
export function calamitasInstability(state: CalamitasEscape | null): number {
  if (!state) return 0;
  if (state.phase === "rising") return 0.85;
  if (state.phase === "escape") return 1.1;
  if (state.phase === "collapse") return 2.1;
  return 2.8;
}
export function calamitasPlatforms(state: CalamitasEscape | null): EscapePlatform[] {
  if (!state) return [CALAMITAS_MAIN_PLATFORM, ...PLATFORMS].map((p, i) => ({ ...p, id: `combat-${i}`, solid: true, cracking: false }));
  const collapseMs = state.collapseMs;
  const falling = (p: { x: number; y: number; w: number; h: number }, id: string, fallAt: number): EscapePlatform => {
    const active = state.phase === "collapse" || state.phase === "explosion" || state.phase === "complete";
    const fallTime = active ? Math.max(0, (collapseMs - fallAt) / 1000) : 0;
    const fallingNow = active && collapseMs >= fallAt;
    return { ...p, id, y: p.y + 140 * fallTime + 280 * fallTime * fallTime,
      solid: !fallingNow, cracking: active && collapseMs >= fallAt - 500 && !fallingNow };
  };
  const main = falling(CALAMITAS_MAIN_PLATFORM, "main", 800);
  const steps = STEPS.map((p, i) => {
    // The far-left exit landing rises first; the lower approach appears last.
    const delay = (STEPS.length - 1 - i) * 400;
    const t = Math.min(1, Math.max(0, (state.elapsedMs - delay) / 800));
    const rise = 1 - Math.pow(1 - t, 3);
    const result = falling(p, `step-${i}`, [1800, 3200, 5000, Infinity][i]);
    return { ...result, y: result.y + (CANVAS_H + 75 - p.y) * (1 - rise), solid: result.solid && t >= 1 };
  });
  return [main, ...steps];
}
export function drawCalamitasPlatforms(ctx: CanvasRenderingContext2D, state: CalamitasEscape | null, frame: number) {
  ctx.save();
  for (const p of calamitasPlatforms(state)) {
    if (p.y > CANVAS_H + 80) continue;
    const main = p.id === "main" || p.id === "combat-0";
    const depth = main ? 46 : 22;
    const grad = ctx.createLinearGradient(0, p.y, 0, p.y + depth);
    grad.addColorStop(0, "#39283d"); grad.addColorStop(1, "#100c20");
    ctx.fillStyle = grad; ctx.strokeStyle = p.cracking ? "#fff1a8" : "#9f426a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.w, p.y);
    ctx.lineTo(p.x + p.w - 14, p.y + depth / 2); ctx.lineTo(p.x + p.w * 0.68, p.y + depth);
    ctx.lineTo(p.x + p.w * 0.42, p.y + depth - 8); ctx.lineTo(p.x + 12, p.y + depth / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowColor = p.cracking ? "#fb7185" : "#a855f7"; ctx.shadowBlur = p.cracking ? 18 : 7;
    ctx.fillStyle = p.cracking ? "#fda4af" : "#ce80e9"; ctx.fillRect(p.x + 2, p.y, p.w - 4, 3); ctx.shadowBlur = 0;
    for (let i = 0; i < (main ? 12 : 3); i++) {
      const x = p.x + 12 + i * (p.w - 24) / (main ? 12 : 3);
      ctx.strokeStyle = p.cracking ? "#fb7185" : "#692a68";
      ctx.beginPath(); ctx.moveTo(x, p.y + 4); ctx.lineTo(x + 8, p.y + 11); ctx.lineTo(x + 4, p.y + 19); ctx.stroke();
    }
    if (p.cracking) {
      ctx.fillStyle = "#fbbf24";
      for (let i = 0; i < 6; i++) ctx.fillRect(p.x + (i * 37 + frame) % p.w, p.y - 4 - (frame + i * 11) % 14, 2, 2);
    }
  }
  ctx.restore();
}
export function calamitasWhiteout(state: CalamitasEscape): number {
  return state.phase === "explosion" || state.phase === "complete" ? Math.min(1, Math.max(0, (state.cutsceneMs - 1650) / 1200)) : 0;
}
export function drawCalamitasEscapeOverlay(ctx: CanvasRenderingContext2D, state: CalamitasEscape, frame: number, jumpLabel: string) {
  ctx.save();
  if (state.phase !== "explosion" && state.phase !== "complete") {
    ctx.textAlign = "center"; ctx.font = "bold 17px monospace";
    ctx.fillStyle = "rgba(5,0,12,.85)"; ctx.fillRect(170, 75, CANVAS_W - 340, 58);
    ctx.fillStyle = state.phase === "collapse" ? "#fda4af" : "#fde68a";
    ctx.fillText(state.phase === "rising" ? "THE CORE IS UNSTABLE — A PATH IS RISING!" : state.phase === "collapse" ? "THE PLATFORMS ARE FALLING — KEEP GOING!" : "ESCAPE UP THE LEFT SIDE!", CANVAS_W / 2, 98);
    ctx.font = "12px monospace"; ctx.fillStyle = "#f8fafc";
    ctx.fillText(state.attempts > 0 && state.phase === "rising" ? "The path reforms. Your victory is safe — try again." : `${jumpLabel}: Jump between platforms · Jump beside the exit to escape`, CANVAS_W / 2, 119);
    ctx.restore(); return;
  }
  const time = state.cutsceneMs;
  const cx = CANVAS_W / 2, cy = CANVAS_H / 2 - 20;
  // First, the player disappears into the exit; the core then detonates.
  if (time >= 750) {
    const progress = Math.min(1, (time - 750) / 1400);
    const radius = 25 + progress * 950;
    const blast = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    blast.addColorStop(0, "rgba(255,255,255,1)"); blast.addColorStop(0.3, "rgba(255,225,245,.95)");
    blast.addColorStop(0.65, "rgba(251,70,120,.55)"); blast.addColorStop(1, "rgba(160,30,255,0)");
    ctx.fillStyle = blast; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, radius * 0.75, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,210,240,.8)"; ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI / 12 + frame * 0.004;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(angle) * 20, cy + Math.sin(angle) * 20);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius); ctx.stroke();
    }
  }
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, CANVAS_W, 54); ctx.fillRect(0, CANVAS_H - 54, CANVAS_W, 54);
  ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 17px monospace";
  ctx.fillText(time < 750 ? "THE CORE CAN NO LONGER CONTAIN ITS POWER…" : "THE CHAOS CORE SHATTERS", CANVAS_W / 2, CANVAS_H - 23);
  // Smooth white-out, followed by a short white hold before results/progression.
  const white = calamitasWhiteout(state);
  ctx.fillStyle = `rgba(255,255,255,${white})`; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.restore();
}
