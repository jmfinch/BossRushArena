import { BossState, Player, Projectile } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y, PLATFORMS } from "./constants";

export function drawBackground(ctx: CanvasRenderingContext2D, gradient: [string, string], frame: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, gradient[0]);
  grad.addColorStop(1, gradient[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle parallax stars/particles
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 60; i++) {
    const sx = ((i * 137 + frame * 0.3) % CANVAS_W);
    const sy = ((i * 93) % (CANVAS_H - 120));
    const r = 1 + (i % 3) * 0.5;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPlatforms(ctx: CanvasRenderingContext2D) {
  // Floor
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floorGrad.addColorStop(0, "#2a1a3a");
  floorGrad.addColorStop(1, "#0d0817");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  ctx.fillStyle = "#7c3aed";
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 4);

  // Platforms
  for (const p of PLATFORMS) {
    const pGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    pGrad.addColorStop(0, "#5b21b6");
    pGrad.addColorStop(1, "#2d1b69");
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 4);
    ctx.fill();
    ctx.strokeStyle = "#7c3aed";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function drawPlayer(ctx: CanvasRenderingContext2D, player: Player, frame: number) {
  const { pos, w, h, iframes, status, facing } = player;

  if (iframes > 0 && Math.floor(iframes / 4) % 2 === 0) return;

  ctx.save();

  // Status glow
  if (status?.type === "burn") {
    ctx.shadowColor = "#f97316";
    ctx.shadowBlur = 14;
  } else if (status?.type === "freeze") {
    ctx.shadowColor = "#93c5fd";
    ctx.shadowBlur = 14;
  } else if (status?.type === "poison") {
    ctx.shadowColor = "#4ade80";
    ctx.shadowBlur = 14;
  } else {
    ctx.shadowColor = "#818cf8";
    ctx.shadowBlur = 10;
  }

  // Body
  const bodyGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x + w, pos.y + h);
  bodyGrad.addColorStop(0, "#6366f1");
  bodyGrad.addColorStop(1, "#818cf8");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x, pos.y, w, h, 5);
  ctx.fill();

  // Visor
  const vx = facing === 1 ? pos.x + w * 0.5 : pos.x + w * 0.05;
  ctx.fillStyle = "#a5f3fc";
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.roundRect(vx, pos.y + 6, w * 0.38, 8, 3);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Legs (animated)
  const legAnim = Math.sin(frame * 0.25) * 4;
  ctx.fillStyle = "#4f46e5";
  if (!player.onGround) {
    ctx.fillRect(pos.x + 3, pos.y + h, 8, 10);
    ctx.fillRect(pos.x + w - 11, pos.y + h, 8, 10);
  } else {
    ctx.fillRect(pos.x + 3, pos.y + h, 8, 10 + legAnim);
    ctx.fillRect(pos.x + w - 11, pos.y + h, 8, 10 - legAnim);
  }

  ctx.restore();
}

export function drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile, frame: number) {
  ctx.save();
  ctx.shadowColor = p.color;
  ctx.shadowBlur = 12;

  if (p.type === "laser") {
    const len = Math.abs(p.vel.x) * 3;
    const grad = ctx.createLinearGradient(p.pos.x - len, p.pos.y, p.pos.x + len, p.pos.y);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.5, p.color);
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(p.pos.x - len / 2, p.pos.y - p.radius, len, p.radius * 2);
  } else if (p.type === "fire") {
    const scale = 0.8 + Math.sin(frame * 0.4) * 0.2;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    // Flame teardrop
    ctx.ellipse(p.pos.x, p.pos.y, p.radius * scale, p.radius * 1.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(p.pos.x, p.pos.y, p.radius * 0.5, p.radius * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.type === "ice") {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + frame * 0.05;
      ctx.beginPath();
      ctx.moveTo(p.pos.x, p.pos.y);
      ctx.lineTo(p.pos.x + Math.cos(angle) * p.radius * 1.4, p.pos.y + Math.sin(angle) * p.radius * 1.4);
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.type === "sand") {
    ctx.fillStyle = p.color;
    for (let i = 0; i < 4; i++) {
      const ox = Math.sin(frame * 0.3 + i) * 3;
      const oy = Math.cos(frame * 0.3 + i) * 3;
      ctx.globalAlpha = 0.7 - i * 0.1;
      ctx.beginPath();
      ctx.arc(p.pos.x + ox, p.pos.y + oy, p.radius - i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    // Core
    ctx.fillStyle = "#fff";
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawHUD(
  ctx: CanvasRenderingContext2D,
  player: Player,
  boss: BossState,
  bossIndex: number,
  totalBosses: number,
  isBossRush: boolean
) {
  ctx.save();

  // ── Boss HP bar (top, wide) ────────────────────────────────────────────────
  const bossBarW = 560;
  const bossBarX = (CANVAS_W - bossBarW) / 2;
  const bossBarY = 12;
  const bossBarH = 26;

  // Shadow backdrop
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.beginPath();
  ctx.roundRect(bossBarX - 4, bossBarY - 4, bossBarW + 8, bossBarH + 22, 8);
  ctx.fill();

  // Empty bar bg
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.roundRect(bossBarX, bossBarY, bossBarW, bossBarH, 6);
  ctx.fill();

  // Filled portion
  const bossFill = Math.max(0, boss.hp / boss.maxHp);
  const bossPhase = boss.def.phases[boss.phase];
  const bossBarGrad = ctx.createLinearGradient(bossBarX, 0, bossBarX + bossBarW, 0);
  bossBarGrad.addColorStop(0, bossPhase?.glowColor ?? "#f87171");
  bossBarGrad.addColorStop(1, bossPhase?.color ?? "#dc2626");
  ctx.fillStyle = bossBarGrad;
  ctx.beginPath();
  ctx.roundRect(bossBarX + 2, bossBarY + 2, (bossBarW - 4) * bossFill, bossBarH - 4, 5);
  ctx.fill();

  // Sheen
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.roundRect(bossBarX + 2, bossBarY + 2, (bossBarW - 4) * bossFill, (bossBarH - 4) * 0.45, 5);
  ctx.fill();

  // Phase separator pips
  for (let i = 1; i < boss.def.phases.length; i++) {
    const px = bossBarX + (bossBarW / boss.def.phases.length) * i;
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(px - 1, bossBarY + 2, 2, bossBarH - 4);
  }

  // Boss name label
  ctx.fillStyle = "#fff";
  ctx.font = "bold 11px monospace";
  ctx.textAlign = "center";
  ctx.shadowColor = bossPhase?.glowColor ?? "#fff";
  ctx.shadowBlur = 8;
  ctx.fillText(boss.def.name.toUpperCase(), CANVAS_W / 2, bossBarY + bossBarH + 14);
  ctx.shadowBlur = 0;

  // Boss Rush progress (top right)
  if (isBossRush) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 12px monospace";
    ctx.fillText(`RUSH ${bossIndex + 1}/${totalBosses}`, CANVAS_W - 14, bossBarY + bossBarH - 4);
  }

  ctx.textAlign = "left";

  // ── Player HP bar (bottom left) ──────────────────────────────────────────────
  const pBarW = 220;
  const pBarH = 22;
  const pBarX = 16;
  const pBarY = CANVAS_H - 56;

  // Label
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "bold 11px monospace";
  ctx.fillText("HERO", pBarX, pBarY - 4);

  // Status icon next to label
  if (player.status) {
    const icons: Record<string, string> = { burn: "🔥", freeze: "❄️", poison: "☠️" };
    ctx.font = "13px sans-serif";
    ctx.fillText(icons[player.status.type] ?? "", pBarX + 38, pBarY - 3);
  }

  // Shadow backdrop
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.beginPath();
  ctx.roundRect(pBarX - 2, pBarY, pBarW + 4, pBarH + 4, 7);
  ctx.fill();

  // Empty bg
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.roundRect(pBarX, pBarY + 2, pBarW, pBarH, 5);
  ctx.fill();

  // Filled bar
  const playerFill = Math.max(0, player.hp / player.maxHp);
  const playerBarColor = playerFill > 0.5 ? "#4ade80" : playerFill > 0.25 ? "#facc15" : "#f87171";
  const pGrad = ctx.createLinearGradient(pBarX, 0, pBarX + pBarW, 0);
  pGrad.addColorStop(0, playerBarColor);
  pGrad.addColorStop(1, playerFill > 0.5 ? "#22c55e" : playerFill > 0.25 ? "#eab308" : "#dc2626");
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.roundRect(pBarX + 2, pBarY + 4, (pBarW - 4) * playerFill, pBarH - 4, 4);
  ctx.fill();

  // Sheen
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.beginPath();
  ctx.roundRect(pBarX + 2, pBarY + 4, (pBarW - 4) * playerFill, (pBarH - 4) * 0.45, 4);
  ctx.fill();

  // HP text
  ctx.fillStyle = "#fff";
  ctx.font = "bold 10px monospace";
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 4;
  ctx.fillText(`${player.hp} / ${player.maxHp}`, pBarX + 6, pBarY + pBarH - 2);
  ctx.shadowBlur = 0;

  ctx.restore();
}

export function drawOverlayText(ctx: CanvasRenderingContext2D, text: string, sub: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, CANVAS_H / 2 - 60, CANVAS_W, 120);
  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 48px monospace";
  ctx.textAlign = "center";
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 24;
  ctx.fillText(text, CANVAS_W / 2, CANVAS_H / 2 - 8);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "18px monospace";
  ctx.shadowBlur = 0;
  ctx.fillText(sub, CANVAS_W / 2, CANVAS_H / 2 + 28);
  ctx.textAlign = "left";
  ctx.restore();
}
