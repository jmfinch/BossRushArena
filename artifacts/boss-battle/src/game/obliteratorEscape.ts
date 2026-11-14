import { CANVAS_W, CANVAS_H, FLOOR_Y } from './constants';
import { TEMPLE_HORDE, templeMinionPosition } from "./templeHorde";
export const PURSUIT_MS = 20000;
export const PURSUER_INTRO_MS = 12500;
export const PURSUER_OUTRO_MS = 8500;
export type TempleEscape = { phase: 'intro' | 'chase' | 'exit' | 'outro' | 'complete'; timer: number; startX: number; exitX: number; pursuerX: number; cameraX: number; attempts: number };
export function createTempleEscape(startX: number): TempleEscape {
  return { phase: 'intro', timer: 0, startX, exitX: startX - 4200, pursuerX: startX + 440, cameraX: 0, attempts: 0 };
}
export function advanceTempleEscape(s: TempleEscape, ms: number, playerX: number, playerY = FLOOR_Y - 40, playerHeight = 40, frame = 0): boolean {
  const dt = Math.max(0, Math.min(100, ms));
  if (s.phase === 'complete') return false;
  s.timer += dt;
  if (s.phase === 'intro' && s.timer >= PURSUER_INTRO_MS) { s.phase = 'chase'; s.timer = 0; }
  else if (s.phase === 'outro' && s.timer >= PURSUER_OUTRO_MS) s.phase = 'complete';
  else if (s.phase === 'chase') {
    if (s.timer >= PURSUIT_MS) { s.phase = 'exit'; s.timer = 0; return false; }
    // A ward at the sealed exit protects fast players until the full chase ends.
    const ward = playerX <= s.exitX + 130;
    s.pursuerX -= (235 + Math.max(0, s.pursuerX - playerX - 500) * .5) * dt / 1000;
    if (ward) s.pursuerX = Math.max(s.pursuerX, s.exitX + 235);
    const touchedMinion = dt > 0 && !ward && TEMPLE_HORDE.some((minion, index) => {
      const p = templeMinionPosition(minion, index, s.pursuerX, frame);
      const height = minion.kind === "eye" ? 28 : minion.kind === "drifter" ? 30 : 103;
      return Math.abs(p.x - playerX) < 28 && playerY < p.y + 8 && playerY + playerHeight > p.y - height;
    });
    if (!ward && dt > 0 && (s.pursuerX - playerX < 62 || touchedMinion)) {
      s.timer = 0; s.pursuerX = s.startX + 440; s.attempts++; return true;
    }
  }
  return false;
}
export function enterTempleExit(s: TempleEscape, playerX: number, feetY: number, jump: boolean, held: boolean): boolean {
  if (s.phase !== 'exit' || !jump || held || Math.abs(playerX - s.exitX) > 75 || Math.abs(feetY - FLOOR_Y) > 100) return false;
  s.phase = 'outro'; s.timer = 0; return true;
}
export function templeDialogue(s: TempleEscape): string {
  if (s.phase === 'intro') return s.timer < 1800 ? 'A signal echoes through the temple...' : s.timer < 3800 ? '' : s.timer < 5800 ? 'Master...?' : s.timer < 9000 ? 'You... You killed him...' : 'Master... I will avenge you...';
  if (s.phase === 'outro') return s.timer < 1800 ? 'NOO!' : s.timer < 4000 ? 'I failed...' : 'CURSE YOU PLAYER!!!';
  return '';
}
export function templeBlackout(s: TempleEscape): number { return s.phase === 'complete' ? 1 : s.phase === 'outro' ? Math.min(1, Math.max(0, (s.timer - 6500) / 1500)) : 0; }
export function drawPursuer(ctx: CanvasRenderingContext2D, x: number, feet: number, frame: number, running: boolean, despair = false) {
  ctx.save(); ctx.translate(x, feet); ctx.scale(1.15, 1.15);
  const stride = running ? Math.sin(frame * .23) * 17 : 0;
  ctx.lineWidth = 15; ctx.strokeStyle = '#172d26';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 13, -42); ctx.lineTo(side * 18 + stride * side, -7); ctx.stroke(); ctx.fillStyle = '#59735a'; ctx.fillRect(side * 18 + stride * side - 12, -12, 26, 12); }
  ctx.fillStyle = '#263d31'; ctx.strokeStyle = '#a49b66'; ctx.lineWidth = 5; ctx.fillRect(-28, -94, 56, 56); ctx.strokeRect(-28, -94, 56, 56);
  ctx.fillStyle = '#7c8960'; ctx.fillRect(-39, -100, 28, 23); ctx.fillRect(12, -100, 28, 23);
  ctx.save(); ctx.translate(0, despair ? 8 : 0); ctx.rotate(despair ? -.22 : 0);
  ctx.fillStyle = '#090f10'; ctx.beginPath(); ctx.moveTo(-25, -105); ctx.lineTo(-28, -140); ctx.lineTo(0, -159); ctx.lineTo(25, -140); ctx.lineTo(20, -105); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#536c47'; ctx.lineWidth = 8;
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 17, -140); ctx.lineTo(side * 32, -164); ctx.lineTo(side * 22, -176); ctx.stroke(); }
  ctx.shadowColor = '#a3ff82'; ctx.shadowBlur = 14; ctx.fillStyle = '#b5ff8c'; ctx.fillRect(-18, -129, 10, 5); ctx.fillRect(4, -129, 10, 5); ctx.restore();
  ctx.fillStyle = '#324e3d'; ctx.fillRect(-48, -79, 19, 55); ctx.strokeStyle = '#9caa74'; ctx.lineWidth = 4; ctx.strokeRect(-48, -58, 19, 28);
  ctx.save(); ctx.translate(35, -56); ctx.rotate(-.12 + (running ? Math.sin(frame * .23) * .05 : 0));
  for (const [size, color] of [[75, '#162c27'], [63, '#a5a06b'], [49, '#426451'], [34, '#c2ba80'], [23, '#163b30']] as const) { ctx.fillStyle = color; ctx.fillRect(-size/2, -size/2, size, size); }
  ctx.fillStyle = '#96f5a3'; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); ctx.restore();
}
export function drawTempleCorridor(ctx: CanvasRenderingContext2D, s: TempleEscape, frame: number) {
  ctx.fillStyle = '#071410'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const cinematic = s.phase === 'intro' || s.phase === 'outro' || s.phase === 'complete';
  const camera = cinematic ? 0 : s.cameraX;
  const pulse = .4 + Math.sin(frame * .09) * .2;
  for (let i = -1; i < 7; i++) {
    const x = i * 200 - ((camera * .6) % 200);
    ctx.fillStyle = '#152a22'; ctx.fillRect(x, 65, 170, 390);
    ctx.strokeStyle = '#304335'; ctx.lineWidth = 12; ctx.strokeRect(x + 22, 100, 126, 340);
    ctx.strokeStyle = `rgba(128,255,158,${pulse})`; ctx.lineWidth = 3; ctx.strokeRect(x + 53, 140, 64, 190);
    ctx.fillStyle = '#73dca0'; ctx.fillRect(x + 79, 193, 12, 30);
  }
  ctx.strokeStyle = '#72efac'; ctx.shadowColor = '#72efac'; ctx.shadowBlur = 18; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 80); ctx.lineTo(CANVAS_W, 80); ctx.stroke();
  if (s.phase === 'intro' && s.timer < 3800) {
    const x = (s.timer / 1800 * CANVAS_W) % CANVAS_W;
    ctx.fillStyle = '#c4ffd5'; ctx.fillRect(x, 70, 55, 20);
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(480, 260, (s.timer * .2 + i * 110) % 650, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.shadowBlur = 0; ctx.fillStyle = '#405444'; ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.fillStyle = '#99b78a'; ctx.fillRect(0, FLOOR_Y, CANVAS_W, 5);
  ctx.strokeStyle = '#223a2c'; ctx.lineWidth = 2;
  for (let x = -100 - (camera % 100); x < CANVAS_W; x += 100) ctx.strokeRect(x, FLOOR_Y + 8, 100, 65);
}
export function drawTempleOverlay(ctx: CanvasRenderingContext2D, s: TempleEscape, jumpLabel: string) {
  ctx.save(); ctx.textAlign = 'center';
  const cinematic = s.phase === 'intro' || s.phase === 'outro' || s.phase === 'complete';
  ctx.fillStyle = 'rgba(0,0,0,.88)'; ctx.fillRect(0, 0, CANVAS_W, cinematic ? 38 : 76);
  if (cinematic) {
    ctx.fillRect(0, CANVAS_H - 83, CANVAS_W, 83);
    ctx.font = 'bold 16px monospace'; ctx.fillStyle = '#a7e8b1'; ctx.fillText('ANNIHILATION PURSUER', CANVAS_W/2, CANVAS_H - 56);
    ctx.font = 'bold 22px monospace'; ctx.fillStyle = '#fff3ce'; ctx.fillText(templeDialogue(s), CANVAS_W/2, CANVAS_H - 24, CANVAS_W - 40);
  } else {
    ctx.fillStyle = '#b9ffd0'; ctx.font = 'bold 21px monospace';
    ctx.fillText(s.phase === 'chase' ? `ESCAPE LEFT — ${Math.ceil((PURSUIT_MS - s.timer)/1000)}s` : 'THE EXIT IS OPEN!', CANVAS_W/2, 30);
    ctx.font = '15px monospace'; ctx.fillText(s.phase === 'exit' ? `Reach the portal and press ${jumpLabel}` : 'Keep running! The temple ward opens after 20 seconds.', CANVAS_W/2, 56);
    if (s.attempts && s.timer < 2000) { ctx.fillStyle = '#fff'; ctx.fillText('Caught! Retrying the escape — boss clear preserved.', CANVAS_W/2, 105); }
  }
  ctx.fillStyle = `rgba(0,0,0,${templeBlackout(s)})`; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H); ctx.restore();
}
