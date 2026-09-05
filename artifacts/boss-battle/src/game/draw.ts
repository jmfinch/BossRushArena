import { BossState, Player, Projectile, WeaponType } from "./types";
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

export function drawForestBackground(ctx: CanvasRenderingContext2D, frame: number) {
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#0a2e0a");
  sky.addColorStop(0.5, "#0d3a0d");
  sky.addColorStop(1, "#061406");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Distant background trees (large, dark)
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const tx = (i * 71) % CANVAS_W;
    const th = 140 + (i % 4) * 30;
    const tw = 38 + (i % 3) * 12;
    const sway = Math.sin(frame * 0.025 + i * 0.8) * 2;
    ctx.fillStyle = "#0c2808";
    ctx.beginPath();
    ctx.ellipse(tx + sway, FLOOR_Y - th, tw, th * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
    ctx.fillStyle = "#1a0e05";
    ctx.fillRect(tx - 5 + sway, FLOOR_Y - 55, 10, 55);
  }

  // Mid-ground trees (slightly brighter)
  for (let i = 0; i < 8; i++) {
    const tx = 30 + (i * 130);
    const th = 100 + (i % 3) * 20;
    const sway = Math.sin(frame * 0.03 + i * 1.1) * 3;
    ctx.fillStyle = "#153d0e";
    ctx.beginPath();
    ctx.ellipse(tx + sway, FLOOR_Y - th + 10, 30, th * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e0e05";
    ctx.fillRect(tx - 4 + sway, FLOOR_Y - 40, 8, 40);
  }

  // Floating fireflies/motes
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 20; i++) {
    const fx = ((i * 173 + frame * 0.6) % CANVAS_W);
    const fy = 80 + ((i * 97 + frame * 0.4) % (FLOOR_Y - 120));
    const glow = 0.4 + Math.sin(frame * 0.08 + i) * 0.4;
    ctx.globalAlpha = glow * 0.6;
    ctx.fillStyle = "#86efac";
    ctx.shadowColor = "#86efac";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(fx, fy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;

  // Ground with grass
  const gGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  gGrad.addColorStop(0, "#1a4a0a");
  gGrad.addColorStop(0.3, "#0d2606");
  gGrad.addColorStop(1, "#050e02");
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  // Grass blades
  ctx.strokeStyle = "#2d6a12";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 24) % CANVAS_W;
    const gh = 8 + (i % 4) * 4;
    const gsway = Math.sin(frame * 0.04 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(gx, FLOOR_Y);
    ctx.quadraticCurveTo(gx + gsway, FLOOR_Y - gh * 0.5, gx + gsway * 1.5, FLOOR_Y - gh);
    ctx.stroke();
  }
  // Floor line
  ctx.fillStyle = "#4ade80";
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);
  ctx.restore();
}

export function drawOceanBackground(ctx: CanvasRenderingContext2D, frame: number) {
  // Deep ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  ocean.addColorStop(0, "#011828");
  ocean.addColorStop(0.4, "#012a42");
  ocean.addColorStop(1, "#001018");
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Light shafts from surface
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const lx = 80 + i * 150 + Math.sin(frame * 0.02 + i) * 20;
    const lightGrad = ctx.createLinearGradient(lx, 0, lx + 40, CANVAS_H * 0.8);
    lightGrad.addColorStop(0, "rgba(56,189,248,0.12)");
    lightGrad.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = lightGrad;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + 40, CANVAS_H * 0.8);
    ctx.lineTo(lx + 20, CANVAS_H * 0.8);
    ctx.lineTo(lx - 20, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Floating particles / bubbles
  for (let i = 0; i < 30; i++) {
    const bx = (i * 137) % CANVAS_W;
    const by = ((i * 93 + frame * 0.5) % CANVAS_H);
    const br = 1 + (i % 4) * 0.8;
    ctx.globalAlpha = 0.2 + (i % 3) * 0.1;
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Seaweed on ocean floor
  ctx.strokeStyle = "#065f46";
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const wx = 20 + i * 54;
    const wh = 40 + (i % 4) * 20;
    for (let j = 0; j < wh; j += 6) {
      const wsway = Math.sin(frame * 0.04 + i + j * 0.1) * 5;
      ctx.strokeStyle = j % 12 === 0 ? "#059669" : "#065f46";
      ctx.beginPath();
      ctx.moveTo(wx + wsway * (j / wh), CANVAS_H - j - 6);
      ctx.lineTo(wx + wsway * ((j + 6) / wh), CANVAS_H - j - 12);
      ctx.stroke();
    }
  }

  // Ocean floor
  const floor = ctx.createLinearGradient(0, CANVAS_H - 60, 0, CANVAS_H);
  floor.addColorStop(0, "#083344");
  floor.addColorStop(1, "#021218");
  ctx.fillStyle = floor;
  ctx.fillRect(0, CANVAS_H - 60, CANVAS_W, 60);
  // Sandy ridge
  ctx.fillStyle = "#0e7490";
  ctx.beginPath();
  for (let x = 0; x <= CANVAS_W; x += 20) {
    const ry = CANVAS_H - 55 + Math.sin(x * 0.05) * 5;
    x === 0 ? ctx.moveTo(x, ry) : ctx.lineTo(x, ry);
  }
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSkyPalaceBackground(ctx: CanvasRenderingContext2D, frame: number) {
  // A bright, high-altitude arena above a sea of clouds.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#172554");
  sky.addColorStop(0.48, "#38bdf8");
  sky.addColorStop(1, "#dbeafe");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Sun halo and distant atmospheric glow.
  const sun = ctx.createRadialGradient(CANVAS_W * 0.78, 70, 8, CANVAS_W * 0.78, 70, 170);
  sun.addColorStop(0, "rgba(254,249,195,0.9)");
  sun.addColorStop(0.35, "rgba(253,224,71,0.22)");
  sun.addColorStop(1, "rgba(253,224,71,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, CANVAS_W, 230);

  // Slow-moving cloud banks.
  ctx.save();
  ctx.globalAlpha = 0.72;
  for (let i = 0; i < 9; i++) {
    const x = ((i * 137 + frame * (0.12 + (i % 3) * 0.04)) % (CANVAS_W + 180)) - 90;
    const y = 100 + (i % 4) * 76;
    const w = 110 + (i % 3) * 42;
    ctx.fillStyle = i % 2 ? "#f8fafc" : "#e0f2fe";
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.58, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(x - w * 0.3, y + 8, w * 0.3, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.28, y + 5, w * 0.34, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Palace silhouette in the distance.
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#1e3a8a";
  ctx.fillRect(120, FLOOR_Y - 174, CANVAS_W - 240, 174);
  for (const x of [160, 290, 420, 550, 680, 810]) {
    ctx.fillRect(x, FLOOR_Y - 238, 28, 238);
    ctx.beginPath();
    ctx.moveTo(x - 16, FLOOR_Y - 238);
    ctx.lineTo(x + 14, FLOOR_Y - 278);
    ctx.lineTo(x + 44, FLOOR_Y - 238);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(CANVAS_W / 2, FLOOR_Y - 174, 100, Math.PI, 0);
  ctx.fill();
  ctx.restore();

  // Rooftop platform: white marble with gold trim.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, "#f8fafc");
  floor.addColorStop(0.14, "#cbd5e1");
  floor.addColorStop(1, "#64748b");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 5);
  ctx.fillStyle = "#fef3c7";
  ctx.globalAlpha = 0.7;
  for (let x = 20; x < CANVAS_W; x += 80) {
    ctx.fillRect(x, FLOOR_Y + 24, 2, CANVAS_H - FLOOR_Y - 24);
  }
  ctx.globalAlpha = 1;
}

export function drawHellBackground(ctx: CanvasRenderingContext2D, frame: number) {
  // Dark red sky
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#0d0000"); sky.addColorStop(0.5, "#1a0000"); sky.addColorStop(1, "#0a0000");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Background Hell Gate
  ctx.save();
  ctx.globalAlpha = 0.55;
  const gateX = CANVAS_W / 2 - 100, gateW = 200, gateH = 200;
  ctx.fillStyle = "#1a0000";
  ctx.fillRect(gateX, FLOOR_Y - gateH, gateW, gateH);
  // Gate arch
  ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(gateX, FLOOR_Y);
  ctx.lineTo(gateX, FLOOR_Y - gateH + 50);
  ctx.arc(CANVAS_W/2, FLOOR_Y - gateH + 50, 100, Math.PI, 0);
  ctx.lineTo(gateX + gateW, FLOOR_Y);
  ctx.stroke();
  // Gate dark interior
  const gateInner = ctx.createRadialGradient(CANVAS_W/2, FLOOR_Y - gateH/2, 0, CANVAS_W/2, FLOOR_Y - gateH/2, 90);
  gateInner.addColorStop(0, "rgba(80,0,0,0.9)"); gateInner.addColorStop(1, "rgba(10,0,0,0.9)");
  ctx.fillStyle = gateInner;
  ctx.beginPath();
  ctx.moveTo(gateX + 6, FLOOR_Y);
  ctx.lineTo(gateX + 6, FLOOR_Y - gateH + 50);
  ctx.arc(CANVAS_W/2, FLOOR_Y - gateH + 50, 94, Math.PI, 0);
  ctx.lineTo(gateX + gateW - 6, FLOOR_Y);
  ctx.closePath(); ctx.fill();
  // Gate torches
  for (const tx of [gateX - 20, gateX + gateW + 20]) {
    ctx.fillStyle = "#7f1d1d"; ctx.fillRect(tx - 5, FLOOR_Y - 80, 10, 80);
    const flame = 0.7 + Math.sin(frame * 0.2) * 0.3;
    ctx.globalAlpha = flame * 0.55;
    const fg = ctx.createRadialGradient(tx, FLOOR_Y - 85, 0, tx, FLOOR_Y - 85, 22);
    fg.addColorStop(0, "#fbbf24"); fg.addColorStop(0.5, "#ef4444"); fg.addColorStop(1, "rgba(239,68,68,0)");
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(tx, FLOOR_Y - 85, 22, 0, Math.PI*2); ctx.fill();
  }
  ctx.restore();

  // Hanging chains (decorative)
  ctx.save();
  ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    const cx2 = 80 + i * 200;
    ctx.beginPath();
    for (let j = 0; j < 12; j++) {
      ctx.lineTo(cx2 + Math.sin(j * 0.7 + frame * 0.02 + i) * 8, j * 18);
    }
    ctx.stroke();
    ctx.fillStyle = "#92400e";
    for (let j = 0; j < 12; j++) {
      ctx.beginPath();
      ctx.arc(cx2 + Math.sin(j * 0.7 + frame * 0.02 + i) * 8, j * 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Lava pools at bottom
  ctx.save();
  const lavaGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  lavaGrad.addColorStop(0, "#7f1d1d"); lavaGrad.addColorStop(0.3, "#b91c1c"); lavaGrad.addColorStop(1, "#450a0a");
  ctx.fillStyle = lavaGrad; ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  // Lava surface glow
  for (let i = 0; i < 8; i++) {
    const lx = (i * 150 + frame * 0.4) % CANVAS_W;
    const lp = 0.4 + Math.sin(frame * 0.08 + i * 1.3) * 0.3;
    ctx.globalAlpha = lp;
    const lg = ctx.createRadialGradient(lx, FLOOR_Y + 5, 0, lx, FLOOR_Y + 5, 40);
    lg.addColorStop(0, "#fbbf24"); lg.addColorStop(1, "rgba(239,68,68,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, FLOOR_Y + 5, 40, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Floor line
  ctx.fillStyle = "#ef4444"; ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);
  ctx.restore();

  // Fire particles
  ctx.save();
  for (let i = 0; i < 25; i++) {
    const fx = (i * 137 + frame * 0.8) % CANVAS_W;
    const fy = FLOOR_Y - 10 - (((i * 73) + frame * 1.2) % 80);
    const fp = 0.3 + Math.sin(frame * 0.1 + i) * 0.2;
    ctx.globalAlpha = Math.max(0, fp);
    ctx.fillStyle = i % 3 === 0 ? "#fbbf24" : "#ef4444";
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur = 0; ctx.restore();
}

export function drawChaosBackground(ctx: CanvasRenderingContext2D, frame: number) {
  // Pure void
  ctx.fillStyle = "#050000"; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.save();
  // Swirling energy vortex in center
  for (let ring = 0; ring < 5; ring++) {
    const r = 60 + ring * 45 + Math.sin(frame * 0.03 + ring) * 10;
    const alpha = 0.08 - ring * 0.01;
    const hue = (ring * 40 + frame * 0.5) % 360;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = `hsl(${hue}, 80%, 40%)`;
    ctx.lineWidth = 3 - ring * 0.4;
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2, CANVAS_H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Floating chaos fragments
  ctx.globalAlpha = 1;
  for (let i = 0; i < 20; i++) {
    const fx = CANVAS_W/2 + Math.cos(i * 0.9 + frame * 0.02) * (100 + i * 18);
    const fy = CANVAS_H/2 + Math.sin(i * 0.7 + frame * 0.015) * (80 + i * 14);
    const fs = 1 + (i % 4) * 0.7;
    const fp = 0.15 + Math.sin(frame * 0.06 + i) * 0.08;
    ctx.globalAlpha = Math.max(0, fp);
    ctx.fillStyle = i % 2 === 0 ? "#7f1d1d" : "#450a0a";
    ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.rect(fx - fs, fy - fs, fs * 2, fs * 2);
    ctx.fill();
  }

  // Red stars
  ctx.shadowBlur = 0;
  for (let i = 0; i < 40; i++) {
    const sx = ((i * 173 + frame * 0.1) % CANVAS_W);
    const sy = ((i * 97) % (CANVAS_H - 60));
    const sp = 0.1 + Math.sin(frame * 0.05 + i) * 0.08;
    ctx.globalAlpha = Math.max(0, sp);
    ctx.fillStyle = i % 5 === 0 ? "#ef4444" : "#1a0000";
    ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Ground
  const ground = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  ground.addColorStop(0, "#1a0000"); ground.addColorStop(1, "#0a0000");
  ctx.fillStyle = ground; ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.fillStyle = "#7f1d1d"; ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);
  ctx.restore();
}

export function drawDialogue(ctx: CanvasRenderingContext2D, speaker: string, text: string, alpha: number) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);

  const pX = 50, pY = CANVAS_H - 106, pW = CANVAS_W - 100, pH = 84;
  // Panel background
  ctx.fillStyle = "rgba(5,0,0,0.92)";
  ctx.beginPath(); ctx.roundRect(pX, pY, pW, pH, 8); ctx.fill();
  // Red border
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(pX, pY, pW, pH, 8); ctx.stroke();
  // Speaker portrait stub
  ctx.fillStyle = "#450a0a"; ctx.beginPath(); ctx.roundRect(pX + 8, pY + 8, 30, 30, 4); ctx.fill();
  ctx.fillStyle = "#ef4444"; ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
  ctx.fillText("👿", pX + 23, pY + 29);
  // Speaker name
  ctx.fillStyle = "#ef4444"; ctx.font = "bold 13px monospace"; ctx.textAlign = "left";
  ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 6;
  ctx.fillText(speaker, pX + 46, pY + 20);
  ctx.shadowBlur = 0;
  // Dialogue text (word-wrapped into 2 lines max)
  ctx.fillStyle = "#fef2f2"; ctx.font = "12px monospace";
  const maxW = pW - 60;
  const words = text.split(" ");
  let line1 = "", line2 = "";
  for (const word of words) {
    const test = line1 + (line1 ? " " : "") + word;
    if (ctx.measureText(test).width <= maxW) { line1 = test; }
    else { line2 += (line2 ? " " : "") + word; }
  }
  ctx.fillText(line1, pX + 46, pY + 40);
  if (line2) ctx.fillText(line2, pX + 46, pY + 58);
  // Continue indicator
  ctx.fillStyle = "#ef4444";
  ctx.fillText("▶", pX + pW - 24, pY + pH - 12);
  ctx.textAlign = "left";
  ctx.restore();
}

export function drawBomb(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
  ctx.save();
  const pulse = 0.9 + Math.sin(frame * 0.15) * 0.1;
  ctx.shadowColor = "#ef4444";
  ctx.shadowBlur = 20 * pulse;
  // Bomb body
  const bg = ctx.createRadialGradient(x, y, 0, x, y, 14 * pulse);
  bg.addColorStop(0, "#fef08a");
  bg.addColorStop(0.3, "#ef4444");
  bg.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(x, y, 14 * pulse, 0, Math.PI * 2);
  ctx.fill();
  // Fuse spark
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 10);
  ctx.lineTo(x + 18, y - 22 + Math.sin(frame * 0.3) * 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#fef08a";
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(x + 18, y - 22 + Math.sin(frame * 0.3) * 4, 3, 0, Math.PI * 2);
  ctx.fill();
  // Label
  ctx.fillStyle = "#fff";
  ctx.shadowBlur = 0;
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "center";
  ctx.fillText("BOMB", x, y + 4);
  ctx.textAlign = "left";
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

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: Player,
  frame: number,
  weapon: WeaponType = "hand_cannon",
  swordSwingFrames = 0,
) {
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

  // Equipped weapon
  const handX = facing === 1 ? pos.x + w : pos.x;
  const handY = pos.y + h * 0.58;
  if (weapon === "sword") {
    const swinging = swordSwingFrames > 0;
    const swingProgress = swinging ? 1 - swordSwingFrames / 18 : 0;
    const swordAngle = facing === 1
      ? (swinging ? -1.45 + swingProgress * 2.9 : -0.6)
      : (swinging ? Math.PI + 1.45 - swingProgress * 2.9 : Math.PI + 0.6);
    const bladeLength = swinging ? 34 : 25;

    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(swordAngle);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = swinging ? 5 : 4;
    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = swinging ? 18 : 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bladeLength, 0);
    ctx.stroke();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-5, 4);
    ctx.lineTo(8, -4);
    ctx.stroke();
    ctx.restore();

    // Bright motion trail during the swing.
    if (swinging) {
      ctx.strokeStyle = "rgba(251,191,36,0.65)";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      const start = facing === 1 ? -1.3 : Math.PI + 1.3;
      const end = facing === 1 ? start + 1.8 * swingProgress : start - 1.8 * swingProgress;
      ctx.arc(handX, handY, 30, start, end, facing === -1);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "#334155";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(handX + facing * 2, handY - 5, facing * 18, 10, 3);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(handX + facing * 16, handY - 3, facing * 7, 6);
  }

  ctx.restore();
}

export function drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile, frame: number) {
  ctx.save();
  ctx.shadowColor = p.color;
  ctx.shadowBlur = 12;

  if (p.type === "slash" || p.type === "great_slash") {
    const ability = p.type === "great_slash";
    ctx.strokeStyle = p.color;
    ctx.lineWidth = ability ? 7 : 4;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = ability ? 24 : 12;
    const direction = p.vel.x >= 0 ? 1 : -1;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.radius * 0.8, direction > 0 ? -1.15 : 2.0, direction > 0 ? 1.15 : 4.3);
    ctx.stroke();
    if (ability) {
      ctx.strokeStyle = "#fff7ed";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.pos.x, p.pos.y, p.radius * 0.58, direction > 0 ? -1.0 : 2.1, direction > 0 ? 1.0 : 4.2);
      ctx.stroke();
    }
  } else if (p.type === "big_orb") {
    const pulse = 1 + Math.sin(frame * 0.18) * 0.12;
    const orb = ctx.createRadialGradient(p.pos.x - 5, p.pos.y - 5, 2, p.pos.x, p.pos.y, p.radius * pulse);
    orb.addColorStop(0, "#fff7ed");
    orb.addColorStop(0.25, "#fbbf24");
    orb.addColorStop(1, "#c2410c");
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fed7aa";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.radius * pulse + 5, frame * 0.08, frame * 0.08 + Math.PI * 1.5);
    ctx.stroke();
  } else if (p.type === "laser") {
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
  const bossBarW = 880;
  const bossBarX = (CANVAS_W - bossBarW) / 2;
  const bossBarY = 12;
  const bossBarH = 16;

  // Shadow backdrop
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.beginPath();
   ctx.roundRect(bossBarX - 4, bossBarY - 4, bossBarW + 8, bossBarH + 22, 8);
  ctx.fill();

  // Empty bar bg
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
   ctx.roundRect(bossBarX, bossBarY, bossBarW, bossBarH, 5);
  ctx.fill();

  // Filled portion
  const bossFill = Math.max(0, boss.hp / boss.maxHp);
  const bossPhase = boss.def.phases[boss.phase];
  const bossBarGrad = ctx.createLinearGradient(bossBarX, 0, bossBarX + bossBarW, 0);
  bossBarGrad.addColorStop(0, bossPhase?.glowColor ?? "#f87171");
  bossBarGrad.addColorStop(1, bossPhase?.color ?? "#dc2626");
  ctx.fillStyle = bossBarGrad;
  ctx.beginPath();
   ctx.roundRect(bossBarX + 2, bossBarY + 2, (bossBarW - 4) * bossFill, bossBarH - 4, 3);
  ctx.fill();

  // Sheen
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
   ctx.roundRect(bossBarX + 2, bossBarY + 2, (bossBarW - 4) * bossFill, (bossBarH - 4) * 0.45, 3);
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

export interface ShockwaveState {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
}

export function drawShockwave(ctx: CanvasRenderingContext2D, sw: ShockwaveState) {
  const progress = sw.radius / sw.maxRadius;
  const alpha = (1 - progress) * 0.85;
  const ringW = 12 * (1 - progress) + 2;
  ctx.save();
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 22;
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = ringW;
  ctx.globalAlpha = alpha;
  // Ellipse to simulate perspective ring on ground
  ctx.beginPath();
  ctx.ellipse(sw.x, sw.y, sw.radius, sw.radius * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Inner bright ring
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = ringW * 0.35;
  ctx.globalAlpha = alpha * 0.5;
  ctx.beginPath();
  ctx.ellipse(sw.x, sw.y, sw.radius * 0.88, sw.radius * 0.88 * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Danger warning fill
  ctx.globalAlpha = alpha * 0.12;
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.ellipse(sw.x, sw.y, sw.radius, sw.radius * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGlowingFloor(ctx: CanvasRenderingContext2D, intensity: number, frame: number) {
  const pulse = 0.65 + Math.sin(frame * 0.1) * 0.35;
  ctx.save();
  // Glow band at floor level
  const grad = ctx.createLinearGradient(0, FLOOR_Y - 28, 0, CANVAS_H);
  grad.addColorStop(0, `rgba(129,140,248,${intensity * pulse * 0.7})`);
  grad.addColorStop(0.25, `rgba(79,70,229,${intensity * pulse * 0.5})`);
  grad.addColorStop(1, `rgba(30,27,75,0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, FLOOR_Y - 28, CANVAS_W, CANVAS_H - FLOOR_Y + 28);
  // Crackling energy lines
  ctx.globalAlpha = intensity * pulse * 0.5;
  for (let i = 0; i < 12; i++) {
    const lx = ((i / 12) * CANVAS_W + Math.sin(frame * 0.07 + i * 2.3) * 40 + CANVAS_W) % CANVAS_W;
    const crackH = 15 + Math.sin(frame * 0.15 + i) * 10;
    ctx.strokeStyle = i % 2 === 0 ? "#818cf8" : "#a78bfa";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = "#818cf8";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(lx, FLOOR_Y);
    ctx.lineTo(lx + Math.sin(frame * 0.2 + i) * 8, FLOOR_Y - crackH);
    ctx.stroke();
  }
  // Pulsing floor line
  ctx.globalAlpha = intensity * pulse * 0.9;
  ctx.strokeStyle = "#818cf8";
  ctx.lineWidth = 3;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(CANVAS_W, FLOOR_Y);
  ctx.stroke();
  ctx.restore();
}

export function drawSlamWarning(ctx: CanvasRenderingContext2D, cx: number, intensity: number) {
  // Ground crack warning before slam lands
  ctx.save();
  ctx.globalAlpha = intensity;
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 14;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(cx - 40, FLOOR_Y - 2);
  ctx.lineTo(cx + 40, FLOOR_Y - 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#fbbf24";
  ctx.globalAlpha = intensity * 0.4;
  ctx.beginPath();
  ctx.ellipse(cx, FLOOR_Y, 45, 12, 0, 0, Math.PI * 2);
  ctx.fill();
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
