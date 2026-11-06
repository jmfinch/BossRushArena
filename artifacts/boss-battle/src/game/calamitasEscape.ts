import { drawCalamitasSpectators } from "./calamitasSpectators";
import { CANVAS_H, CANVAS_W, FLOOR_Y, PLATFORMS } from "./constants";
import type { VictoryPortal } from "./victoryPortal";

export type EscapePhase = "rising" | "escape" | "collapse" | "explosion" | "complete";
export type CalamitasEscape = {
  phase: EscapePhase; elapsedMs: number; collapseMs: number; cutsceneMs: number; attempts: number;
  departureX: number; departureY: number; cameraX: number;
};
export type EscapePlatform = { id: string; x: number; y: number; w: number; h: number; solid: boolean; cracking: boolean };
export const CALAMITAS_MAIN_PLATFORM = { x: 48, y: FLOOR_Y, w: CANVAS_W - 96, h: 20 };
export const ESCAPE_RISE_MS = 2200;
export const ESCAPE_CUTSCENE_MS = 3300;
export const CALAMITAS_EXIT = { x: -1072, feetY: FLOOR_Y };
export const CALAMITAS_WORLD_LEFT = -1200;
// A flat bridge extending LEFT from the large combat island. Order is from
// the main platform toward the exit, matching both the rise and collapse wave.
const STEPS = Array.from({ length: 6 }, (_, i) => ({ x: -152 - i * 200, y: FLOOR_Y, w: 160, h: 18 }));
export function calamitasCameraTarget(playerX: number): number {
  return Math.max(CALAMITAS_WORLD_LEFT, Math.min(0, playerX - CANVAS_W / 2));
}
export function calamitasOrbCenter(state: Pick<CalamitasEscape, "cameraX"> | null) {
  // Tiny background parallax keeps the distant orb separate from the moving bridge.
  return { x: CANVAS_W * 0.52 - (state?.cameraX ?? 0) * 0.025, y: CANVAS_H * 0.4 };
}

export function createCalamitasEscape(attempts = 0): CalamitasEscape {
  return { phase: "rising", elapsedMs: 0, collapseMs: 0, cutsceneMs: 0, attempts, departureX: 0, departureY: 0, cameraX: 0 };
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
  const cameraTarget = calamitasCameraTarget(playerX);
  state.cameraX += (cameraTarget - state.cameraX) * (1 - Math.exp(-delta / 160));
  state.elapsedMs += delta;
  if (state.phase === "rising" && state.elapsedMs >= ESCAPE_RISE_MS) state.phase = "escape";
  if (state.phase === "escape" && playerX < -650 && playerFeet < FLOOR_Y + 45) state.phase = "collapse";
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
  const main = falling(CALAMITAS_MAIN_PLATFORM, "main", 600);
  const steps = STEPS.map((p, i) => {
    // The far-left exit landing rises first, then the level bridge fills in toward the island.
    const delay = (STEPS.length - 1 - i) * 250;
    const t = Math.min(1, Math.max(0, (state.elapsedMs - delay) / 800));
    const rise = 1 - Math.pow(1 - t, 3);
    const result = falling(p, `step-${i}`, [1200, 1900, 2600, 3300, 4000, Infinity][i]);
    return { ...result, y: result.y + (CANVAS_H + 75 - p.y) * (1 - rise), solid: result.solid && t >= 1 };
  });
  return [main, ...steps];
}
export function drawCalamitasHorizon(ctx: CanvasRenderingContext2D, state: CalamitasEscape | null, frame: number) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#080414"); sky.addColorStop(0.55, "#250611"); sky.addColorStop(1, "#07020e");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const intensity = calamitasInstability(state);
  const cameraX = state?.cameraX ?? 0;
  const center = calamitasOrbCenter(state);
  const cx = center.x + Math.sin(frame * 0.71) * intensity * 4;
  const cy = center.y + Math.cos(frame * 0.59) * intensity * 3;
  const radius = (124 + intensity * 3) * (1 + Math.sin(frame * 0.095) * 0.025);
  const haze = ctx.createRadialGradient(cx, cy, 70, cx, cy, 400);
  haze.addColorStop(0, "rgba(255,70,100,.4)"); haze.addColorStop(0.5, "rgba(150,15,80,.17)"); haze.addColorStop(1, "rgba(60,0,30,0)");
  ctx.fillStyle = haze; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173 - cameraX * 0.015) % CANVAS_W + CANVAS_W) % CANVAS_W;
    const y = i * 97 % CANVAS_H;
    ctx.fillStyle = i % 3 ? "rgba(244,114,182,.2)" : "rgba(216,180,254,.3)";
    ctx.fillRect(x, y, i % 5 ? 1 : 2, 2);
  }
  drawCalamitasSpectators(ctx, frame, cameraX);
  // A huge, sharply defined red rim and white-hot core, far behind the walkway.
  ctx.shadowColor = "#fb3255"; ctx.shadowBlur = 28 + intensity * 14;
  ctx.fillStyle = "#ef243c"; ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 5; ctx.strokeStyle = "#650b27"; ctx.stroke();
  const core = ctx.createRadialGradient(cx - 14, cy - 18, 4, cx, cy, radius * 0.87);
  core.addColorStop(0, "#fff"); core.addColorStop(0.68, "#fff5f5"); core.addColorStop(1, "#ffabb6");
  ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, radius * 0.83, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#ff899b"; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const angle = i * Math.PI * 2 / 9 + frame * 0.004;
    const reach = radius + 16 + intensity * (8 + Math.sin(frame * 0.1 + i) * 5);
    ctx.strokeStyle = `rgba(255,100,160,${0.18 + intensity * 0.15})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.lineTo(cx + Math.cos(angle + 0.04) * reach, cy + Math.sin(angle + 0.04) * reach); ctx.stroke();
  }
  // Remote rock silhouettes reinforce the horizon without adding collision.
  ctx.fillStyle = "rgba(30,10,40,.65)";
  for (let i = 0; i < 7; i++) {
    const x = i * 170 - (cameraX * 0.06 % 170), y = CANVAS_H - 48 + i % 3 * 15;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 80, y - 9); ctx.lineTo(x + 58, y + 17); ctx.lineTo(x + 23, y + 26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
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
    ctx.fillStyle = "rgba(5,0,12,.85)"; ctx.fillRect(170, 18, CANVAS_W - 340, 58);
    ctx.fillStyle = state.phase === "collapse" ? "#fda4af" : "#fde68a";
    ctx.fillText(state.phase === "rising" ? "THE CORE IS UNSTABLE — A PATH IS RISING!" : state.phase === "collapse" ? "THE PLATFORMS ARE FALLING — KEEP GOING!" : "RUN LEFT ACROSS THE BRIDGE!", CANVAS_W / 2, 41);
    ctx.font = "12px monospace"; ctx.fillStyle = "#f8fafc";
    ctx.fillText(state.attempts > 0 && state.phase === "rising" ? "The path reforms. Your victory is safe — try again." : `${jumpLabel}: Jump between platforms · Jump beside the exit to escape`, CANVAS_W / 2, 62);
    ctx.restore(); return;
  }
  const time = state.cutsceneMs;
  const { x: cx, y: cy } = calamitasOrbCenter(state);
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
