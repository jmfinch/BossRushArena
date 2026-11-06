import { getTerrainTheme } from "./terrainThemes";
import { BossState, Player, Projectile, WeaponType, PlayerSkin } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y, PLATFORMS } from "./constants";
import { ALL_BOSSES } from "./bosses";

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

export function drawDesertBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;

  // ── Sky ──────────────────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#7dd3fc");
  sky.addColorStop(0.22, "#fde68a");
  sky.addColorStop(0.58, "#f59e0b");
  sky.addColorStop(1, "#92400e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Hazy sun glow ────────────────────────────────────────────────
  const sunGlow = ctx.createRadialGradient(
    CANVAS_W - 170,
    95,
    20,
    CANVAS_W - 170,
    95,
    120
  );
  sunGlow.addColorStop(0, "rgba(255,245,180,0.95)");
  sunGlow.addColorStop(0.25, "rgba(255,220,120,0.45)");
  sunGlow.addColorStop(1, "rgba(255,220,120,0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(CANVAS_W - 170, 95, 120, 0, Math.PI * 2);
  ctx.fill();

  // ── Distant sand haze ────────────────────────────────────────────
  const haze = ctx.createLinearGradient(0, FLOOR_Y - 120, 0, FLOOR_Y + 10);
  haze.addColorStop(0, "rgba(255,240,180,0)");
  haze.addColorStop(0.45, "rgba(255,235,160,0.08)");
  haze.addColorStop(1, "rgba(255,235,160,0.18)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, FLOOR_Y - 140, CANVAS_W, 180);

  // ── Big temple in the background ─────────────────────────────────
  ctx.save();

  // back glow behind temple
  const templeGlow = ctx.createRadialGradient(
    cx,
    FLOOR_Y - 115,
    10,
    cx,
    FLOOR_Y - 115,
    180
  );
  templeGlow.addColorStop(0, "rgba(255,220,140,0.18)");
  templeGlow.addColorStop(1, "rgba(255,220,140,0)");
  ctx.fillStyle = templeGlow;
  ctx.beginPath();
  ctx.arc(cx, FLOOR_Y - 115, 180, 0, Math.PI * 2);
  ctx.fill();

  const templeGrad = ctx.createLinearGradient(0, FLOOR_Y - 170, 0, FLOOR_Y + 10);
  templeGrad.addColorStop(0, "#8b5a2b");
  templeGrad.addColorStop(0.55, "#a16207");
  templeGrad.addColorStop(1, "#5b3417");
  ctx.fillStyle = templeGrad;
  ctx.strokeStyle = "#4a2a12";
  ctx.lineWidth = 3;

  // base temple body
  ctx.beginPath();
  ctx.moveTo(cx - 155, FLOOR_Y + 10);
  ctx.lineTo(cx - 130, FLOOR_Y - 95);
  ctx.lineTo(cx - 85, FLOOR_Y - 150);
  ctx.lineTo(cx + 85, FLOOR_Y - 150);
  ctx.lineTo(cx + 130, FLOOR_Y - 95);
  ctx.lineTo(cx + 155, FLOOR_Y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // temple steps
  ctx.fillStyle = "#7c4a1d";
  ctx.fillRect(cx - 120, FLOOR_Y - 18, 240, 14);
  ctx.fillRect(cx - 100, FLOOR_Y - 34, 200, 12);
  ctx.fillRect(cx - 80, FLOOR_Y - 48, 160, 10);

  // doorway
  ctx.fillStyle = "#1a1208";
  ctx.beginPath();
  ctx.moveTo(cx - 28, FLOOR_Y + 10);
  ctx.lineTo(cx - 28, FLOOR_Y - 58);
  ctx.lineTo(cx, FLOOR_Y - 86);
  ctx.lineTo(cx + 28, FLOOR_Y - 58);
  ctx.lineTo(cx + 28, FLOOR_Y + 10);
  ctx.closePath();
  ctx.fill();

  // pillars
  for (const px of [cx - 82, cx - 42, cx + 42, cx + 82]) {
    ctx.fillStyle = "#6b3f18";
    ctx.fillRect(px - 10, FLOOR_Y - 108, 20, 118);

    ctx.fillStyle = "#9a6a2f";
    ctx.fillRect(px - 13, FLOOR_Y - 112, 26, 8);
    ctx.fillRect(px - 13, FLOOR_Y + 2, 26, 8);
  }

  // small top crown
  ctx.fillStyle = "#c58b3a";
  ctx.beginPath();
  ctx.moveTo(cx - 38, FLOOR_Y - 150);
  ctx.lineTo(cx, FLOOR_Y - 182);
  ctx.lineTo(cx + 38, FLOOR_Y - 150);
  ctx.closePath();
  ctx.fill();

  // small glowing temple gem
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(cx, FLOOR_Y - 118, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // ── Distant side ruins ───────────────────────────────────────────
  const drawSideRuins = (x: number, h: number) => {
    ctx.fillStyle = "#6b3f18";
    ctx.fillRect(x, FLOOR_Y - h, 22, h + 6);
    ctx.fillStyle = "#8b5a2b";
    ctx.fillRect(x - 6, FLOOR_Y - h, 34, 10);
  };

  drawSideRuins(110, 80);
  drawSideRuins(160, 60);
  drawSideRuins(CANVAS_W - 182, 70);
  drawSideRuins(CANVAS_W - 132, 88);

  // ── Sand dunes ───────────────────────────────────────────────────
  const duneBack = ctx.createLinearGradient(0, FLOOR_Y - 40, 0, FLOOR_Y + 50);
  duneBack.addColorStop(0, "#d97706");
  duneBack.addColorStop(1, "#92400e");
  ctx.fillStyle = duneBack;

  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 25);
  ctx.quadraticCurveTo(150, FLOOR_Y - 15, 290, FLOOR_Y + 20);
  ctx.quadraticCurveTo(430, FLOOR_Y + 45, 600, FLOOR_Y + 15);
  ctx.quadraticCurveTo(760, FLOOR_Y - 10, 960, FLOOR_Y + 25);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();

  const duneFront = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  duneFront.addColorStop(0, "#f59e0b");
  duneFront.addColorStop(0.45, "#d97706");
  duneFront.addColorStop(1, "#7c2d12");
  ctx.fillStyle = duneFront;

  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 55);
  ctx.quadraticCurveTo(120, FLOOR_Y + 5, 250, FLOOR_Y + 42);
  ctx.quadraticCurveTo(420, FLOOR_Y + 72, 590, FLOOR_Y + 28);
  ctx.quadraticCurveTo(760, FLOOR_Y - 2, 960, FLOOR_Y + 58);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();

  // ── Sand floor ───────────────────────────────────────────────────
  const sand = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  sand.addColorStop(0, "#fbbf24");
  sand.addColorStop(0.35, "#f59e0b");
  sand.addColorStop(1, "#92400e");
  ctx.fillStyle = sand;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // ripples in the sand
  ctx.save();
  ctx.strokeStyle = "rgba(255,230,150,0.22)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const y = FLOOR_Y + 18 + i * 13;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 24) {
      const waveY = y + Math.sin(x * 0.025 + i * 0.8) * 3;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }
  ctx.restore();

  // ── Blowing sand particles ───────────────────────────────────────
  ctx.save();
  for (let i = 0; i < 48; i++) {
    const x = (i * 67 + frame * 1.1) % CANVAS_W;
    const y = FLOOR_Y - 20 + (i * 17) % 95;

    ctx.globalAlpha = 0.08 + (i % 4) * 0.04;
    ctx.fillStyle = i % 2 === 0 ? "#fde68a" : "#fcd34d";

    ctx.beginPath();
    ctx.ellipse(x, y, 3 + (i % 2), 1.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Small desert rocks / cactus bits ─────────────────────────────
  for (const rock of [
    { x: 90, y: FLOOR_Y + 40, w: 18, h: 10 },
    { x: 210, y: FLOOR_Y + 52, w: 12, h: 8 },
    { x: 760, y: FLOOR_Y + 46, w: 16, h: 9 },
    { x: 880, y: FLOOR_Y + 36, w: 22, h: 11 },
  ]) {
    ctx.fillStyle = "#7c3f13";
    ctx.beginPath();
    ctx.roundRect(rock.x, rock.y, rock.w, rock.h, 4);
    ctx.fill();
  }
}

export function drawSwampBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const waterTop = FLOOR_Y + 6;

  // ── Murky swamp sky ──────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#152317");
  sky.addColorStop(0.35, "#22361f");
  sky.addColorStop(0.7, "#2b3c22");
  sky.addColorStop(1, "#1a2417");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Swamp mist ───────────────────────────────────────────────────
  const mist = ctx.createRadialGradient(
    cx,
    FLOOR_Y - 50,
    30,
    cx,
    FLOOR_Y - 50,
    380
  );
  mist.addColorStop(0, "rgba(187,247,208,0.08)");
  mist.addColorStop(0.45, "rgba(134,239,172,0.05)");
  mist.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Distant twisted swamp trees ──────────────────────────────────
  const drawTree = (x: number, baseY: number, h: number, lean: number) => {
    ctx.save();
    ctx.strokeStyle = "#22160f";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + lean * 0.5, baseY - h * 0.45, x + lean, baseY - h);
    ctx.stroke();

    // branches
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + lean * 0.2, baseY - h * 0.55);
    ctx.lineTo(x - 25, baseY - h * 0.72);
    ctx.moveTo(x + lean * 0.55, baseY - h * 0.72);
    ctx.lineTo(x + 28, baseY - h * 0.88);
    ctx.moveTo(x + lean * 0.7, baseY - h * 0.4);
    ctx.lineTo(x + 18, baseY - h * 0.25);
    ctx.stroke();

    // hanging vines / moss
    ctx.strokeStyle = "rgba(67,100,55,0.65)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const vx = x + lean * 0.25 + i * 9;
      const vy = baseY - h * (0.55 + i * 0.08);
      const sway = Math.sin(frame * 0.04 + i + x * 0.01) * 4;

      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + sway, vy + 12, vx + sway * 0.7, vy + 30 + i * 8);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawTree(90, FLOOR_Y + 8, 170, -22);
  drawTree(190, FLOOR_Y + 18, 130, 16);
  drawTree(315, FLOOR_Y + 10, 150, -12);
  drawTree(CANVAS_W - 110, FLOOR_Y + 8, 180, 20);
  drawTree(CANVAS_W - 220, FLOOR_Y + 16, 135, -16);
  drawTree(CANVAS_W - 330, FLOOR_Y + 14, 145, 12);

  // ── Background reeds / grasses ───────────────────────────────────
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const x = 20 + i * 42;
    const h = 18 + (i % 4) * 12;
    const sway = Math.sin(frame * 0.03 + i) * 3;

    ctx.strokeStyle = i % 2 === 0 ? "#355e2b" : "#446a34";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 10);
    ctx.quadraticCurveTo(x + sway, FLOOR_Y - h * 0.5, x + sway * 1.2, FLOOR_Y - h);
    ctx.stroke();
  }
  ctx.restore();

  // ── Swamp water ──────────────────────────────────────────────────
  const water = ctx.createLinearGradient(0, waterTop, 0, CANVAS_H);
  water.addColorStop(0, "#3a5b28");
  water.addColorStop(0.2, "#2e4c21");
  water.addColorStop(0.55, "#243d1a");
  water.addColorStop(1, "#1a2b12");
  ctx.fillStyle = water;
  ctx.fillRect(0, waterTop, CANVAS_W, CANVAS_H - waterTop);

  // Flowing gross water streaks
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const offset = (frame * 1.2 + i * 53) % 180;
    const y = waterTop + 10 + i * 8;
    const grad = ctx.createLinearGradient(offset, y, offset + 180, y);

    grad.addColorStop(0, "rgba(180,220,120,0)");
    grad.addColorStop(0.25, "rgba(180,220,120,0.08)");
    grad.addColorStop(0.5, "rgba(120,170,90,0.12)");
    grad.addColorStop(0.75, "rgba(180,220,120,0.08)");
    grad.addColorStop(1, "rgba(180,220,120,0)");

    ctx.fillStyle = grad;
    ctx.fillRect(-40 + offset, y, 220, 5);
  }
  ctx.restore();

  // Murky ripples
  ctx.save();
  ctx.strokeStyle = "rgba(210,255,170,0.10)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const rx = 80 + i * 110 + Math.sin(frame * 0.02 + i) * 10;
    const ry = FLOOR_Y + 22 + (i % 3) * 20;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 26 + (i % 2) * 8, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // ── Mud banks / shoreline lumps ──────────────────────────────────
  ctx.fillStyle = "#3b2a1d";
  for (let i = 0; i < 10; i++) {
    const x = i * 110 - 20;
    const w = 90 + (i % 3) * 20;
    const h = 18 + (i % 4) * 7;

    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 12);
    ctx.quadraticCurveTo(x + w * 0.3, FLOOR_Y - h, x + w * 0.55, FLOOR_Y + 6);
    ctx.quadraticCurveTo(x + w * 0.8, FLOOR_Y + 18, x + w, FLOOR_Y + 8);
    ctx.lineTo(x + w, FLOOR_Y + 35);
    ctx.lineTo(x, FLOOR_Y + 35);
    ctx.closePath();
    ctx.fill();
  }

  // ── Lily pads ────────────────────────────────────────────────────
  const lilyPads = [
    { x: 130, y: FLOOR_Y + 30, r: 13 },
    { x: 250, y: FLOOR_Y + 48, r: 10 },
    { x: 385, y: FLOOR_Y + 28, r: 12 },
    { x: 610, y: FLOOR_Y + 45, r: 11 },
    { x: 760, y: FLOOR_Y + 26, r: 14 },
    { x: 880, y: FLOOR_Y + 40, r: 10 },
  ];

  for (const pad of lilyPads) {
    ctx.fillStyle = "#4d7c2f";
    ctx.beginPath();
    ctx.moveTo(pad.x, pad.y);
    ctx.arc(pad.x, pad.y, pad.r, 0.25, Math.PI * 2 - 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#2f4f1f";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = "rgba(220,255,200,0.35)";
    ctx.beginPath();
    ctx.moveTo(pad.x, pad.y);
    ctx.lineTo(pad.x + pad.r - 2, pad.y - 2);
    ctx.stroke();
  }

  // ── Frogs hopping around ─────────────────────────────────────────
  const drawFrog = (baseX: number, baseY: number, phase: number, scale: number) => {
    const hop = Math.max(0, Math.sin(frame * 0.08 + phase)) * 10;
    const x = baseX + Math.sin(frame * 0.04 + phase) * 18;
    const y = baseY - hop;

    ctx.save();
    ctx.translate(x, y);

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.ellipse(0, 8, 9 * scale, 3 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // body
    ctx.fillStyle = "#7fbf4d";
    ctx.beginPath();
    ctx.ellipse(0, 0, 8 * scale, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // head
    ctx.beginPath();
    ctx.ellipse(4 * scale, -4 * scale, 5 * scale, 4 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // legs
    ctx.strokeStyle = "#5f9a36";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4 * scale, 3 * scale);
    ctx.lineTo(-10 * scale, 8 * scale);
    ctx.moveTo(3 * scale, 3 * scale);
    ctx.lineTo(11 * scale, 8 * scale);
    ctx.stroke();

    // eyes
    ctx.fillStyle = "#d9f99d";
    ctx.beginPath();
    ctx.arc(3 * scale, -6 * scale, 1.5 * scale, 0, Math.PI * 2);
    ctx.arc(6 * scale, -6.5 * scale, 1.5 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(3 * scale, -6 * scale, 0.7 * scale, 0, Math.PI * 2);
    ctx.arc(6 * scale, -6.5 * scale, 0.7 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  drawFrog(165, FLOOR_Y + 18, 0.2, 1);
  drawFrog(470, FLOOR_Y + 10, 1.5, 0.95);
  drawFrog(805, FLOOR_Y + 22, 2.6, 1.05);

  // ── Floating swamp motes / bugs ──────────────────────────────────
  ctx.save();
  for (let i = 0; i < 36; i++) {
    const x = (i * 87 + frame * 0.3) % CANVAS_W;
    const y = ((i * 61 + frame * 0.18) % (FLOOR_Y + 60));
    const r = 1 + (i % 2);

    ctx.globalAlpha = 0.08 + (i % 4) * 0.05;
    ctx.fillStyle = i % 3 === 0 ? "#d9f99d" : "#bbf7d0";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawWitchTowerTopBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const pulse = 0.88 + Math.sin(frame * 0.06) * 0.12;

  // ── Night sky ───────────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#14081f");
  sky.addColorStop(0.35, "#24103a");
  sky.addColorStop(0.7, "#1a1028");
  sky.addColorStop(1, "#06070d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Sickly moon glow ────────────────────────────────────────────
  const moonGlow = ctx.createRadialGradient(
    CANVAS_W - 170,
    90,
    16,
    CANVAS_W - 170,
    90,
    90
  );
  moonGlow.addColorStop(0, "rgba(220,255,170,0.92)");
  moonGlow.addColorStop(0.3, "rgba(180,255,120,0.25)");
  moonGlow.addColorStop(1, "rgba(180,255,120,0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(CANVAS_W - 170, 90, 90, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#d9f99d";
  ctx.beginPath();
  ctx.arc(CANVAS_W - 170, 90, 26, 0, Math.PI * 2);
  ctx.fill();

  // ── Distant clouds ──────────────────────────────────────────────
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const x = ((i * 150 + frame * 0.25) % (CANVAS_W + 220)) - 110;
    const y = 70 + (i % 4) * 40;

    ctx.globalAlpha = 0.10 + (i % 3) * 0.04;
    ctx.fillStyle = "#111827";

    ctx.beginPath();
    ctx.ellipse(x, y, 60 + (i % 2) * 18, 18 + (i % 3) * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Tower rim / battlements ─────────────────────────────────────
  ctx.fillStyle = "#1f2430";
  ctx.fillRect(0, FLOOR_Y - 58, CANVAS_W, 58);

  ctx.fillStyle = "#374151";
  for (let x = 0; x < CANVAS_W; x += 54) {
    ctx.fillRect(x + 6, FLOOR_Y - 88, 28, 30);
  }

  // Shadow beneath battlements
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, FLOOR_Y - 58, CANVAS_W, 10);

  // ── Tower stone wall face (below floor) ────────────────────────
  const wall = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  wall.addColorStop(0, "#3b4252");
  wall.addColorStop(0.45, "#2b313d");
  wall.addColorStop(1, "#161b24");
  ctx.fillStyle = wall;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // ── Stone floor ─────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, "#4b5563");
  floor.addColorStop(0.45, "#374151");
  floor.addColorStop(1, "#1f2937");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // Floor cracks
  ctx.strokeStyle = "rgba(15,23,42,0.5)";
  ctx.lineWidth = 2;
  for (const crack of [
    [140, FLOOR_Y + 30, 210, FLOOR_Y + 52],
    [410, FLOOR_Y + 22, 365, FLOOR_Y + 58],
    [640, FLOOR_Y + 35, 700, FLOOR_Y + 60],
    [820, FLOOR_Y + 15, 875, FLOOR_Y + 44],
  ]) {
    ctx.beginPath();
    ctx.moveTo(crack[0], crack[1]);
    ctx.lineTo(crack[2], crack[3]);
    ctx.stroke();
  }

  // Perspective floor lines
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  for (let y = FLOOR_Y + 15; y < CANVAS_H; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  for (let x = 0; x <= CANVAS_W; x += 76) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 26, CANVAS_H);
    ctx.stroke();
  }

  // ── Giant cauldron / pot ────────────────────────────────────────
  ctx.save();

  const potX = cx + 220;
  const potY = FLOOR_Y - 6;

  // green back glow
  const potGlow = ctx.createRadialGradient(
    potX,
    potY - 90,
    18,
    potX,
    potY - 90,
    120
  );
  potGlow.addColorStop(0, `rgba(120,255,120,${0.22 * pulse})`);
  potGlow.addColorStop(0.6, "rgba(80,255,80,0.10)");
  potGlow.addColorStop(1, "rgba(80,255,80,0)");
  ctx.fillStyle = potGlow;
  ctx.beginPath();
  ctx.arc(potX, potY - 90, 120, 0, Math.PI * 2);
  ctx.fill();

  // pot body
  const potGrad = ctx.createLinearGradient(potX - 60, potY - 125, potX + 60, potY);
  potGrad.addColorStop(0, "#111827");
  potGrad.addColorStop(0.4, "#1f2937");
  potGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = potGrad;

  ctx.beginPath();
  ctx.ellipse(potX, potY - 52, 62, 72, 0, 0, Math.PI * 2);
  ctx.fill();

  // pot rim
  ctx.fillStyle = "#374151";
  ctx.beginPath();
  ctx.ellipse(potX, potY - 116, 70, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // liquid
  const liquid = ctx.createLinearGradient(0, potY - 130, 0, potY - 96);
  liquid.addColorStop(0, "#d9f99d");
  liquid.addColorStop(0.35, "#86efac");
  liquid.addColorStop(0.7, "#22c55e");
  liquid.addColorStop(1, "#166534");
  ctx.fillStyle = liquid;

  ctx.beginPath();
  ctx.ellipse(
    potX,
    potY - 114,
    60,
    11 + Math.sin(frame * 0.18) * 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // pot legs
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(potX - 32, potY + 2);
  ctx.lineTo(potX - 42, potY + 25);
  ctx.moveTo(potX + 32, potY + 2);
  ctx.lineTo(potX + 42, potY + 25);
  ctx.stroke();

  // bubbling
  for (let i = 0; i < 8; i++) {
    const bx = potX - 38 + ((i * 19 + frame * 0.8) % 76);
    const by = potY - 117 - Math.abs(Math.sin(frame * 0.07 + i)) * 14;
    const br = 2 + (i % 3);

    ctx.fillStyle = i % 2 === 0 ? "#bbf7d0" : "#86efac";
    ctx.shadowColor = "#86efac";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // ── Poison smoke from cauldron ──────────────────────────────────
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const px = potX - 40 + (i * 10);
    const py = potY - 130 - ((frame * 0.6 + i * 10) % 90);

    ctx.globalAlpha = 0.08 + (i % 4) * 0.04;
    ctx.fillStyle = i % 2 === 0 ? "#4ade80" : "#a3e635";

    ctx.beginPath();
    ctx.ellipse(
      px + Math.sin(frame * 0.04 + i) * 10,
      py,
      18 + (i % 3) * 6,
      10 + (i % 2) * 5,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();

  // ── Witch tower decorations ─────────────────────────────────────
  // Left hanging lantern / plague light
  ctx.save();
  ctx.strokeStyle = "#374151";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(140, FLOOR_Y - 88);
  ctx.lineTo(140, FLOOR_Y - 145);
  ctx.stroke();

  ctx.fillStyle = "#1f2937";
  ctx.fillRect(126, FLOOR_Y - 145, 28, 28);

  ctx.shadowColor = "#84cc16";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#bef264";
  ctx.fillRect(130, FLOOR_Y - 141, 20, 20);
  ctx.restore();

  // Shelf / alchemy table silhouette
  ctx.fillStyle = "#3f3f46";
  ctx.fillRect(82, FLOOR_Y - 18, 96, 10);
  ctx.fillRect(92, FLOOR_Y - 8, 7, 22);
  ctx.fillRect(161, FLOOR_Y - 8, 7, 22);

  // Tiny bottles
  for (const b of [
    { x: 96, c: "#93c5fd" },
    { x: 118, c: "#86efac" },
    { x: 140, c: "#c084fc" },
  ]) {
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, FLOOR_Y - 35, 10, 17);
  }

  // ── Poison air flowing across whole arena ───────────────────────
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const y = 70 + i * 13;
    const startX = ((frame * 2.2 + i * 47) % (CANVAS_W + 180)) - 120;

    ctx.globalAlpha = 0.08 + (i % 3) * 0.03;
    ctx.strokeStyle = i % 2 === 0 ? "#84cc16" : "#4ade80";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.bezierCurveTo(
      startX + 40,
      y - 8,
      startX + 90,
      y + 8,
      startX + 145,
      y
    );
    ctx.stroke();
  }
  ctx.restore();

  // ── Floating poison motes ───────────────────────────────────────
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const x = (i * 73 + frame * 0.45) % CANVAS_W;
    const y = 40 + (i * 37 + frame * 0.12) % (FLOOR_Y - 10);

    ctx.globalAlpha = 0.12 + (i % 3) * 0.04;
    ctx.fillStyle = i % 2 === 0 ? "#bbf7d0" : "#bef264";
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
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

export function drawHiveBackground(ctx: CanvasRenderingContext2D, frame: number, phase2: boolean = false) {
  // Deep hive interior glow
  const hiveGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  hiveGrad.addColorStop(0, "#2b1604");
  hiveGrad.addColorStop(0.45, "#4a2506");
  hiveGrad.addColorStop(1, "#1a0c02");
  ctx.fillStyle = hiveGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Soft golden ambient glow
  const glow = ctx.createRadialGradient(
    CANVAS_W / 2,
    CANVAS_H * 0.35,
    40,
    CANVAS_W / 2,
    CANVAS_H * 0.35,
    420
  );
  glow.addColorStop(0, "rgba(251, 191, 36, 0.22)");
  glow.addColorStop(0.45, "rgba(245, 158, 11, 0.14)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Honeycomb wall pattern
  const hexR = 24;
  const hexW = Math.sqrt(3) * hexR;
  const hexH = hexR * 2;

  const drawHex = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI / 3 * i + Math.PI / 6;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };

    ctx.save();
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 18; col++) {
      const offsetX = row % 2 === 0 ? 0 : hexW / 2;
      const cx = col * hexW + offsetX - 20;
      const cy = row * (hexH * 0.75) + 20;

      const shade = (row + col) % 3;

      // Normal hive-cell colors
      let fill =
        shade === 0 ? "rgba(180, 83, 9, 0.18)"
        : shade === 1 ? "rgba(245, 158, 11, 0.16)"
        : "rgba(251, 191, 36, 0.14)";

      // Phase 2 glow pattern
      const glowSeed = (row * 17 + col * 31) % 7;
      const pulse = 0.55 + 0.45 * Math.sin(frame * 0.08 + row * 0.7 + col * 0.9);
      const shouldGlow = phase2 && (glowSeed === 0 || glowSeed === 3);

      if (shouldGlow) {
        fill = `rgba(253, 224, 71, ${0.18 + pulse * 0.28})`;
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 14 + pulse * 10;
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.45 + pulse * 0.25})`;
      } else {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(120, 53, 15, 0.32)";
      }

      ctx.fillStyle = fill;
      ctx.lineWidth = 1.25;
      drawHex(cx, cy, hexR);
      ctx.fill();
      ctx.stroke();

      // Extra inner glow for phase 2 cells
      if (shouldGlow) {
        ctx.fillStyle = `rgba(255, 245, 180, ${0.08 + pulse * 0.16})`;
        drawHex(cx, cy, hexR * 0.65);
        ctx.fill();
      }
    }
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  // Hanging honey drips
  ctx.save();
  for (let i = 0; i < 11; i++) {
    const x = 60 + i * 88 + Math.sin(frame * 0.015 + i) * 5;
    const dripLen = 24 + (i % 4) * 12;
    const dripW = 10 + (i % 3) * 4;

    const dripGrad = ctx.createLinearGradient(x, 0, x, dripLen + 24);
    dripGrad.addColorStop(0, "rgba(253, 224, 71, 0.55)");
    dripGrad.addColorStop(1, "rgba(245, 158, 11, 0.15)");
    ctx.fillStyle = dripGrad;

    ctx.beginPath();
    ctx.moveTo(x - dripW / 2, 0);
    ctx.lineTo(x + dripW / 2, 0);
    ctx.lineTo(x + dripW * 0.35, dripLen);
    ctx.quadraticCurveTo(x, dripLen + 14, x - dripW * 0.35, dripLen);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, dripLen + 10, dripW * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Bee spectators in the background
  const drawSpectatorBee = (x: number, y: number, s: number, flapOffset: number) => {
    const flap = Math.sin(frame * 0.18 + flapOffset) * 0.22;

    ctx.save();
    ctx.globalAlpha = 0.7;

    // Wings
    ctx.fillStyle = "rgba(220,255,255,0.25)";
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.ellipse(x - s * 0.55, y - s * 0.8, s * 0.45, s * 0.9, -0.6 + flap, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(x + s * 0.55, y - s * 0.8, s * 0.45, s * 0.9, 0.6 - flap, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Abdomen
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.9, s * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stripes
    ctx.strokeStyle = "#3f2a08";
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x - s * 0.65, y + i * s * 0.3);
      ctx.lineTo(x + s * 0.65, y + i * s * 0.3);
      ctx.stroke();
    }

    // Head
    ctx.fillStyle = "#2a2118";
    ctx.beginPath();
    ctx.arc(x, y - s * 1.1, s * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.arc(x - s * 0.18, y - s * 1.15, s * 0.09, 0, Math.PI * 2);
    ctx.arc(x + s * 0.18, y - s * 1.15, s * 0.09, 0, Math.PI * 2);
    ctx.fill();

    // Antennae
    ctx.strokeStyle = "#2a2118";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.12, y - s * 1.45);
    ctx.quadraticCurveTo(x - s * 0.4, y - s * 1.8, x - s * 0.55, y - s * 1.55);
    ctx.moveTo(x + s * 0.12, y - s * 1.45);
    ctx.quadraticCurveTo(x + s * 0.4, y - s * 1.8, x + s * 0.55, y - s * 1.55);
    ctx.stroke();

    ctx.restore();
  };

  const spectators = [
    { x: 110, y: 125, s: 18 },
    { x: 210, y: 165, s: 16 },
    { x: 320, y: 118, s: 20 },
    { x: 445, y: 170, s: 15 },
    { x: 570, y: 128, s: 17 },
    { x: 700, y: 160, s: 16 },
    { x: 825, y: 122, s: 19 },
    { x: 920, y: 180, s: 15 },
  ];

  for (let i = 0; i < spectators.length; i++) {
    const b = spectators[i];
    drawSpectatorBee(b.x, b.y, b.s, i * 0.7);
  }

  // Dark hive arches / wall silhouettes for depth
  ctx.save();
  ctx.fillStyle = "rgba(20, 8, 2, 0.45)";
  for (let i = 0; i < 6; i++) {
    const x = i * 190 - 40;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y - 180);
    ctx.quadraticCurveTo(x + 90, FLOOR_Y - 280, x + 180, FLOOR_Y - 180);
    ctx.lineTo(x + 180, FLOOR_Y);
    ctx.lineTo(x, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Wax / hive floor
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floorGrad.addColorStop(0, "#5a2f08");
  floorGrad.addColorStop(0.55, "#3b1f06");
  floorGrad.addColorStop(1, "#1c0f03");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // Honey sheen on the floor
  ctx.fillStyle = "rgba(251, 191, 36, 0.18)";
  for (let i = 0; i < 8; i++) {
    const px = 40 + i * 125 + Math.sin(frame * 0.03 + i) * 8;
    ctx.beginPath();
    ctx.ellipse(px, FLOOR_Y + 22, 36, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top edge floor highlight
  ctx.fillStyle = "#fbbf24";
  ctx.globalAlpha = 0.45;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);
  ctx.globalAlpha = 1;
}

export function drawCorruptedServerBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const pulse = 0.85 + Math.sin(frame * 0.08) * 0.15;

  // ── Dark server room base ───────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#02040a");
  bg.addColorStop(0.35, "#08111b");
  bg.addColorStop(0.7, "#0b0f18");
  bg.addColorStop(1, "#03060a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Corrupted ambient glow ──────────────────────────────────────
  const glow = ctx.createRadialGradient(
    cx,
    FLOOR_Y - 80,
    30,
    cx,
    FLOOR_Y - 80,
    360
  );
  glow.addColorStop(0, `rgba(0,255,255,${0.10 * pulse})`);
  glow.addColorStop(0.35, "rgba(255,0,80,0.08)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Back wall panels ────────────────────────────────────────────
  ctx.fillStyle = "#0d1722";
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);

  ctx.strokeStyle = "rgba(80,120,160,0.12)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= CANVAS_W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FLOOR_Y);
    ctx.stroke();
  }

  for (let y = 0; y <= FLOOR_Y; y += 38) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  // ── Server racks ────────────────────────────────────────────────
  const drawRack = (x: number, y: number, w: number, h: number, side: number) => {
    const rack = ctx.createLinearGradient(x, y, x + w, y);
    rack.addColorStop(0, "#111827");
    rack.addColorStop(0.55, "#1f2937");
    rack.addColorStop(1, "#0b1220");
    ctx.fillStyle = rack;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    for (let i = 0; i < 7; i++) {
      const py = y + 10 + i * 20;

      ctx.fillStyle = i % 2 === 0 ? "#0f172a" : "#111827";
      ctx.fillRect(x + 6, py, w - 12, 12);

      // indicator lights
      for (let j = 0; j < 4; j++) {
        const lx = x + 12 + j * 14;
        const lightColor =
          (i + j + side) % 3 === 0
            ? "#22d3ee"
            : (i + j) % 2 === 0
            ? "#ef4444"
            : "#a855f7";

        ctx.save();
        ctx.globalAlpha = 0.5 + Math.sin(frame * 0.12 + i + j) * 0.2;
        ctx.shadowColor = lightColor;
        ctx.shadowBlur = 8;
        ctx.fillStyle = lightColor;
        ctx.fillRect(lx, py + 3, 5, 5);
        ctx.restore();
      }
    }
  };

  drawRack(40, 70, 85, 175, 0);
  drawRack(135, 92, 72, 145, 1);
  drawRack(CANVAS_W - 125, 70, 85, 175, 0);
  drawRack(CANVAS_W - 207, 92, 72, 145, 1);

  // ── Large central server / corrupted core wall ─────────────────
  const coreGrad = ctx.createLinearGradient(cx - 90, 70, cx + 90, 220);
  coreGrad.addColorStop(0, "#111827");
  coreGrad.addColorStop(0.5, "#1e293b");
  coreGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = coreGrad;
  ctx.fillRect(cx - 95, 75, 190, 150);

  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - 95, 75, 190, 150);

  // corrupted screen
  ctx.fillStyle = "#020617";
  ctx.fillRect(cx - 60, 92, 120, 56);

  const screenGlow = ctx.createLinearGradient(cx - 60, 92, cx + 60, 148);
  screenGlow.addColorStop(0, "rgba(34,211,238,0.35)");
  screenGlow.addColorStop(0.5, "rgba(168,85,247,0.22)");
  screenGlow.addColorStop(1, "rgba(239,68,68,0.35)");
  ctx.fillStyle = screenGlow;
  ctx.fillRect(cx - 60, 92, 120, 56);

  // glitch bars on screen
  for (let i = 0; i < 8; i++) {
    const gy = 96 + i * 6;
    const gx = cx - 56 + ((frame * 3 + i * 17) % 80);

    ctx.fillStyle = i % 2 === 0 ? "rgba(34,211,238,0.45)" : "rgba(239,68,68,0.45)";
    ctx.fillRect(gx, gy, 18 + (i % 3) * 8, 3);
  }

  // center eye/core
  ctx.save();
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#67e8f9";
  ctx.beginPath();
  ctx.arc(cx, 176, 8 + Math.sin(frame * 0.1) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ── Hanging cables ──────────────────────────────────────────────
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 4;

  for (const cableX of [cx - 150, cx - 110, cx + 110, cx + 150]) {
    const sway = Math.sin(frame * 0.04 + cableX * 0.03) * 10;

    ctx.beginPath();
    ctx.moveTo(cableX, 0);
    ctx.bezierCurveTo(
      cableX - 8,
      50,
      cableX + sway,
      105,
      cableX + sway * 0.6,
      180
    );
    ctx.stroke();

    ctx.fillStyle = "#1f2937";
    ctx.fillRect(cableX + sway * 0.6 - 5, 176, 10, 14);
  }

  // ── Corrupted robots watching ───────────────────────────────────
  const drawWatcher = (
    x: number,
    y: number,
    scale: number,
    eyeColor: string,
    tilt: number
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // body shadow silhouette
    ctx.fillStyle = "#090b12";
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 2;

    // head
    ctx.beginPath();
    ctx.ellipse(0, -32, 18, 20, tilt, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // torso
    ctx.beginPath();
    ctx.moveTo(-16, -10);
    ctx.lineTo(-24, 28);
    ctx.lineTo(0, 46);
    ctx.lineTo(24, 28);
    ctx.lineTo(16, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // shoulders
    ctx.beginPath();
    ctx.moveTo(-28, -6);
    ctx.lineTo(-18, -18);
    ctx.lineTo(0, -12);
    ctx.lineTo(18, -18);
    ctx.lineTo(28, -6);
    ctx.lineTo(18, 4);
    ctx.lineTo(-18, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // arms
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-34, 24);
    ctx.moveTo(18, 0);
    ctx.lineTo(34, 24);
    ctx.stroke();

    // glowing eyes
    ctx.save();
    ctx.shadowColor = eyeColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.rect(-8, -36, 5, 3);
    ctx.rect(3, -36, 5, 3);
    ctx.fill();
    ctx.restore();

    // chest light
    ctx.save();
    ctx.shadowColor = eyeColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = eyeColor;
    ctx.fillRect(-3, 8, 6, 6);
    ctx.restore();

    ctx.restore();
  };

  drawWatcher(120, FLOOR_Y - 2, 1.1, "#ef4444", -0.08);
  drawWatcher(215, FLOOR_Y + 6, 0.85, "#22d3ee", 0.04);
  drawWatcher(305, FLOOR_Y + 12, 0.72, "#a855f7", -0.03);

  drawWatcher(CANVAS_W - 120, FLOOR_Y - 2, 1.1, "#ef4444", 0.08);
  drawWatcher(CANVAS_W - 215, FLOOR_Y + 6, 0.85, "#22d3ee", -0.04);
  drawWatcher(CANVAS_W - 305, FLOOR_Y + 12, 0.72, "#a855f7", 0.03);

  // ── Floor ───────────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, "#111827");
  floor.addColorStop(0.4, "#0b1220");
  floor.addColorStop(1, "#05070d");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // central aisle
  ctx.fillStyle = "#0a1220";
  ctx.beginPath();
  ctx.moveTo(cx - 170, FLOOR_Y);
  ctx.lineTo(cx - 90, CANVAS_H);
  ctx.lineTo(cx + 90, CANVAS_H);
  ctx.lineTo(cx + 170, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // glowing floor lines
  ctx.strokeStyle = "rgba(34,211,238,0.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = FLOOR_Y + 15 + i * 18;
    ctx.beginPath();
    ctx.moveTo(cx - 140 + i * 8, y);
    ctx.lineTo(cx + 140 - i * 8, y);
    ctx.stroke();
  }

  // side floor perspective lines
  ctx.strokeStyle = "rgba(239,68,68,0.10)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    const lx = 80 + i * 45;
    const rx = CANVAS_W - 80 - i * 45;

    ctx.beginPath();
    ctx.moveTo(lx, FLOOR_Y + 5);
    ctx.lineTo(lx - 35, CANVAS_H);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rx, FLOOR_Y + 5);
    ctx.lineTo(rx + 35, CANVAS_H);
    ctx.stroke();
  }

  // ── Glitch strips in the air ────────────────────────────────────
  for (let i = 0; i < 16; i++) {
    const gx = (i * 61 + frame * 2.2) % CANVAS_W;
    const gy = 30 + (i * 23) % (FLOOR_Y - 40);
    const gw = 22 + (i % 4) * 10;

    ctx.globalAlpha = 0.08 + (i % 3) * 0.04;
    ctx.fillStyle = i % 2 === 0 ? "#22d3ee" : "#ef4444";
    ctx.fillRect(gx, gy, gw, 3);
  }
  ctx.globalAlpha = 1;

  // ── Floating digital particles ──────────────────────────────────
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const x = (i * 83 + frame * 0.35) % CANVAS_W;
    const y = (i * 57 + frame * 0.17) % FLOOR_Y;

    ctx.globalAlpha = 0.08 + (i % 4) * 0.05;
    ctx.fillStyle = i % 3 === 0 ? "#22d3ee" : i % 3 === 1 ? "#ef4444" : "#a855f7";
    ctx.fillRect(x, y, 2 + (i % 2), 2 + (i % 2));
  }
  ctx.restore();
}

export function drawVolcanoBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
 ) {
  // Deep volcanic cavern
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#090303");
  bg.addColorStop(0.5, "#1c0703");
  bg.addColorStop(1, "#3b0a02");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Lava glow from below
  const lavaGlow = ctx.createRadialGradient(
    CANVAS_W / 2,
    FLOOR_Y + 80,
    20,
    CANVAS_W / 2,
    FLOOR_Y + 80,
    500
  );

  lavaGlow.addColorStop(0, "rgba(255, 90, 0, 0.65)");
  lavaGlow.addColorStop(0.4, "rgba(239, 68, 0, 0.28)");
  lavaGlow.addColorStop(1, "rgba(80, 0, 0, 0)");

  ctx.fillStyle = lavaGlow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Jagged cave ceiling ──────────────────────────────
  ctx.fillStyle = "#090706";

  ctx.beginPath();
  ctx.moveTo(0, 0);

  for (let x = 0; x <= CANVAS_W; x += 70) {
    const depth =
      35 +
      (x % 210) * 0.15 +
      Math.sin(x * 0.035) * 25;

    ctx.lineTo(x, depth);
  }

  ctx.lineTo(CANVAS_W, 0);
  ctx.closePath();
  ctx.fill();

  // Hanging rock spikes
  for (let i = 0; i < 12; i++) {
    const x = 35 + i * 85;
    const spikeHeight = 30 + (i % 4) * 18;

    ctx.fillStyle = "#17100d";

    ctx.beginPath();
    ctx.moveTo(x - 20, 0);
    ctx.lineTo(x + 20, 0);
    ctx.lineTo(x, spikeHeight);
    ctx.closePath();

    ctx.fill();
  }

  // ── Background volcanic rock formations ─────────────
  ctx.save();

  ctx.fillStyle = "#160b08";

  for (let i = 0; i < 8; i++) {
    const x = i * 145 - 40;
    const height = 160 + (i % 3) * 55;

    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x + 30, FLOOR_Y - height * 0.55);
    ctx.lineTo(x + 55, FLOOR_Y - height);
    ctx.lineTo(x + 85, FLOOR_Y - height * 0.6);
    ctx.lineTo(x + 125, FLOOR_Y);
    ctx.closePath();

    ctx.fill();
  }

  ctx.restore();

  // ── Lava waterfalls ──────────────────────────────────
  for (let i = 0; i < 4; i++) {
    const x = 100 + i * 260;
    const width = 14 + (i % 2) * 8;
    const startY = 80 + (i % 2) * 35;

    const lavaFall = ctx.createLinearGradient(
      x,
      startY,
      x + width,
      FLOOR_Y
    );

    lavaFall.addColorStop(0, "#fbbf24");
    lavaFall.addColorStop(0.35, "#f97316");
    lavaFall.addColorStop(1, "#dc2626");

    ctx.fillStyle = lavaFall;

    ctx.shadowColor = "#ff4500";
    ctx.shadowBlur = 15;

    ctx.beginPath();

    ctx.moveTo(x, startY);

    for (let y = startY; y <= FLOOR_Y; y += 25) {
      const sway =
        Math.sin(frame * 0.035 + y * 0.05 + i) * 4;

      ctx.lineTo(x + sway, y);
    }

    ctx.lineTo(x + width, FLOOR_Y);

    for (let y = FLOOR_Y; y >= startY; y -= 25) {
      const sway =
        Math.sin(frame * 0.035 + y * 0.05 + i) * 4;

      ctx.lineTo(x + width + sway, y);
    }

    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowBlur = 0;

  // ── Glowing cracks in the cavern walls ───────────────
  ctx.save();

  ctx.strokeStyle = "#f97316";
  ctx.shadowColor = "#fb2c00";
  ctx.shadowBlur = 10;
  ctx.lineWidth = 3;

  for (let i = 0; i < 10; i++) {
    const startX = 40 + i * 105;
    const startY = 150 + (i % 4) * 55;

    ctx.beginPath();
    ctx.moveTo(startX, startY);

    ctx.lineTo(
      startX + 12,
      startY + 28
    );

    ctx.lineTo(
      startX - 4,
      startY + 52
    );

    ctx.lineTo(
      startX + 20,
      startY + 80
    );

    ctx.stroke();
  }

  ctx.restore();

  // ── Floating embers ──────────────────────────────────
  for (let i = 0; i < 45; i++) {
    const x =
      (i * 83 + Math.sin(frame * 0.025 + i) * 25) %
      CANVAS_W;

    const y =
      FLOOR_Y -
      ((i * 47 + frame * (0.6 + (i % 3) * 0.2)) %
        (FLOOR_Y - 50));

    const size = 1.5 + (i % 3);

    ctx.fillStyle =
      i % 3 === 0
        ? "#fde047"
        : i % 3 === 1
        ? "#fb923c"
        : "#ef4444";

    ctx.shadowColor = "#ff4500";
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;

  // ── Lava lake below the fighting floor ───────────────
  const lake = ctx.createLinearGradient(
    0,
    FLOOR_Y,
    0,
    CANVAS_H
  );

  lake.addColorStop(0, "#f97316");
  lake.addColorStop(0.3, "#dc2626");
  lake.addColorStop(1, "#7f1d1d");

  ctx.fillStyle = lake;
  ctx.fillRect(
    0,
    FLOOR_Y,
    CANVAS_W,
    CANVAS_H - FLOOR_Y
  );

  // Moving bright lava waves
  ctx.strokeStyle = "#fde047";
  ctx.shadowColor = "#fb923c";
  ctx.shadowBlur = 12;
  ctx.lineWidth = 3;

  for (let row = 0; row < 3; row++) {
    ctx.beginPath();

    for (let x = 0; x <= CANVAS_W; x += 15) {
      const y =
        FLOOR_Y +
        10 +
        row * 22 +
        Math.sin(
          x * 0.025 +
          frame * 0.05 +
          row
        ) *
          5;

      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.stroke();
  }

  ctx.shadowBlur = 0;
}

export function drawSkyPalaceGateBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const pulse = 0.9 + Math.sin(frame * 0.05) * 0.1;

  // ── Bright stormy sky ───────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#5b7fc7");
  sky.addColorStop(0.35, "#8fb8e8");
  sky.addColorStop(0.7, "#cfe8ff");
  sky.addColorStop(1, "#7ba3c7");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Distant clouds ──────────────────────────────────────────────
  ctx.save();

  for (let i = 0; i < 10; i++) {
    const x =
      ((i * 120 + frame * 0.18) % (CANVAS_W + 180)) - 90;

    const y =
      70 + (i % 4) * 50;

    ctx.globalAlpha = 0.15 + (i % 3) * 0.05;
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      70 + (i % 2) * 20,
      20 + (i % 3) * 5,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();

  // ── Far floating mountains ──────────────────────────────────────
  ctx.fillStyle = "rgba(70,90,130,0.45)";

  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 90);
  ctx.lineTo(100, FLOOR_Y - 180);
  ctx.lineTo(185, FLOOR_Y - 105);
  ctx.lineTo(285, FLOOR_Y - 210);
  ctx.lineTo(390, FLOOR_Y - 105);
  ctx.lineTo(510, FLOOR_Y - 175);
  ctx.lineTo(640, FLOOR_Y - 100);
  ctx.lineTo(760, FLOOR_Y - 190);
  ctx.lineTo(870, FLOOR_Y - 95);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 150);
  ctx.lineTo(CANVAS_W, FLOOR_Y + 20);
  ctx.lineTo(0, FLOOR_Y + 20);
  ctx.closePath();
  ctx.fill();

  // ── Main Sky Temple structure ───────────────────────────────────
  const stone = ctx.createLinearGradient(
    cx - 250,
    0,
    cx + 250,
    FLOOR_Y
  );

  stone.addColorStop(0, "#e5e7eb");
  stone.addColorStop(0.35, "#bfc8d6");
  stone.addColorStop(0.7, "#8997aa");
  stone.addColorStop(1, "#586576");

  ctx.fillStyle = stone;
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 3;

  // giant temple wall
  ctx.fillRect(
    cx - 260,
    90,
    520,
    FLOOR_Y - 70
  );

  ctx.strokeRect(
    cx - 260,
    90,
    520,
    FLOOR_Y - 70
  );

  // ── Giant gate opening ──────────────────────────────────────────
  ctx.fillStyle = "#172033";

  ctx.beginPath();
  ctx.moveTo(cx - 95, FLOOR_Y);
  ctx.lineTo(cx - 95, 195);

  ctx.quadraticCurveTo(
    cx,
    110,
    cx + 95,
    195
  );

  ctx.lineTo(cx + 95, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // gate glow inside
  const gateGlow = ctx.createRadialGradient(
    cx,
    FLOOR_Y - 100,
    10,
    cx,
    FLOOR_Y - 100,
    150
  );

  gateGlow.addColorStop(
    0,
    `rgba(147,197,253,${0.3 * pulse})`
  );

  gateGlow.addColorStop(
    0.5,
    "rgba(96,165,250,0.12)"
  );

  gateGlow.addColorStop(
    1,
    "rgba(0,0,0,0)"
  );

  ctx.fillStyle = gateGlow;

  ctx.beginPath();
  ctx.arc(
    cx,
    FLOOR_Y - 100,
    150,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // ── Temple pillars ──────────────────────────────────────────────
  const pillarXs = [
    cx - 220,
    cx - 150,
    cx + 150,
    cx + 220,
  ];

  for (const x of pillarXs) {
    const pGrad = ctx.createLinearGradient(
      x - 18,
      0,
      x + 18,
      0
    );

    pGrad.addColorStop(0, "#7b8798");
    pGrad.addColorStop(0.5, "#d6dee8");
    pGrad.addColorStop(1, "#687487");

    ctx.fillStyle = pGrad;

    ctx.fillRect(
      x - 18,
      145,
      36,
      FLOOR_Y - 145
    );

    ctx.fillStyle = "#dce4ee";

    ctx.fillRect(
      x - 25,
      132,
      50,
      15
    );

    ctx.fillRect(
      x - 27,
      FLOOR_Y - 15,
      54,
      15
    );
  }

  // ── Gold temple trim ────────────────────────────────────────────
  ctx.strokeStyle = "#f6d365";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(cx - 255, 115);
  ctx.lineTo(cx + 255, 115);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 120, 180);
  ctx.quadraticCurveTo(cx, 85, cx + 120, 180);
  ctx.stroke();

  // ── Temple towers ───────────────────────────────────────────────
  for (const side of [-1, 1]) {
    const tx = cx + side * 305;

    ctx.fillStyle = "#8997aa";
    ctx.fillRect(
      tx - 50,
      135,
      100,
      FLOOR_Y - 125
    );

    ctx.fillStyle = "#dce4ee";
    ctx.beginPath();

    ctx.moveTo(
      tx - 58,
      135
    );

    ctx.lineTo(
      tx,
      70
    );

    ctx.lineTo(
      tx + 58,
      135
    );

    ctx.closePath();
    ctx.fill();

    // gold spire
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(tx, 70);
    ctx.lineTo(tx, 38);
    ctx.stroke();
  }

  // ── Scylla watching from the top ────────────────────────────────
  ctx.save();

  const scyllaY = 82 + Math.sin(frame * 0.04) * 2;

  // little balcony
  ctx.fillStyle = "#9aa8b9";
  ctx.fillRect(
    cx - 70,
    118,
    140,
    18
  );

  ctx.fillStyle = "#6b7788";
  ctx.fillRect(
    cx - 76,
    133,
    152,
    10
  );

  // Scylla body silhouette
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 14;

  // robes
  const robe = ctx.createLinearGradient(
    cx - 20,
    scyllaY,
    cx + 20,
    scyllaY + 70
  );

  robe.addColorStop(0, "#e0f2fe");
  robe.addColorStop(0.4, "#60a5fa");
  robe.addColorStop(1, "#1e3a8a");

  ctx.fillStyle = robe;

  ctx.beginPath();
  ctx.moveTo(cx, scyllaY + 16);
  ctx.lineTo(cx - 20, scyllaY + 62);
  ctx.lineTo(cx + 20, scyllaY + 62);
  ctx.closePath();
  ctx.fill();

  // head
  ctx.fillStyle = "#dbeafe";

  ctx.beginPath();
  ctx.arc(
    cx,
    scyllaY + 8,
    10,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // crown
  ctx.fillStyle = "#facc15";

  ctx.beginPath();
  ctx.moveTo(cx - 9, scyllaY);
  ctx.lineTo(cx - 5, scyllaY - 12);
  ctx.lineTo(cx, scyllaY - 4);
  ctx.lineTo(cx + 5, scyllaY - 12);
  ctx.lineTo(cx + 9, scyllaY);
  ctx.closePath();
  ctx.fill();

  // glowing eyes
  ctx.fillStyle = "#bae6fd";

  ctx.beginPath();
  ctx.arc(
    cx - 3,
    scyllaY + 8,
    1.5,
    0,
    Math.PI * 2
  );

  ctx.arc(
    cx + 3,
    scyllaY + 8,
    1.5,
    0,
    Math.PI * 2
  );

  ctx.fill();

  // Scylla's staff / weapon
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(
    cx + 17,
    scyllaY + 20
  );

  ctx.lineTo(
    cx + 28,
    scyllaY + 67
  );

  ctx.stroke();

  ctx.restore();

  // ── Foreground temple stairs ────────────────────────────────────
  const steps = 6;

  for (let i = 0; i < steps; i++) {
    const y =
      FLOOR_Y - 12 + i * 10;

    const width =
      310 + i * 80;

    ctx.fillStyle =
      i % 2 === 0
        ? "#718096"
        : "#64748b";

    ctx.fillRect(
      cx - width / 2,
      y,
      width,
      12
    );
  }

  // ── Arena floor ─────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(
    0,
    FLOOR_Y,
    0,
    CANVAS_H
  );

  floor.addColorStop(0, "#9ca3af");
  floor.addColorStop(0.4, "#6b7280");
  floor.addColorStop(1, "#374151");

  ctx.fillStyle = floor;

  ctx.fillRect(
    0,
    FLOOR_Y,
    CANVAS_W,
    CANVAS_H - FLOOR_Y
  );

  // floor tiles
  ctx.strokeStyle =
    "rgba(230,240,255,0.18)";

  ctx.lineWidth = 1;

  for (let x = 0; x < CANVAS_W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 30, CANVAS_H);
    ctx.stroke();
  }

  for (let y = FLOOR_Y + 15; y < CANVAS_H; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  // ── Wind particles ──────────────────────────────────────────────
  ctx.save();

  ctx.strokeStyle =
    "rgba(230,245,255,0.35)";

  ctx.lineWidth = 2;

  for (let i = 0; i < 18; i++) {
    const x =
      (i * 73 + frame * 2.2) %
      CANVAS_W;

    const y =
      40 +
      (i * 43) %
        (FLOOR_Y - 50);

    ctx.globalAlpha =
      0.15 +
      (i % 3) * 0.08;

    ctx.beginPath();

    ctx.moveTo(
      x,
      y
    );

    ctx.lineTo(
      x + 25 + (i % 3) * 10,
      y - 3
    );

    ctx.stroke();
  }

  ctx.restore();
}

export function drawSkyPalaceInteriorBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const pulse = 0.9 + Math.sin(frame * 0.045) * 0.1;

  // ── Dark blue palace interior ───────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#162647");
  bg.addColorStop(0.45, "#263b60");
  bg.addColorStop(1, "#0d1728");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── High vaulted ceiling ────────────────────────────────────────
  ctx.fillStyle = "#101c35";

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(CANVAS_W, 0);
  ctx.lineTo(CANVAS_W, 105);

  ctx.quadraticCurveTo(
    cx,
    18,
    0,
    105
  );

  ctx.closePath();
  ctx.fill();

  // ceiling ribs
  ctx.strokeStyle = "#8095b0";
  ctx.lineWidth = 3;

  for (let i = -3; i <= 3; i++) {
    const x = cx + i * 120;

    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(
      cx + i * 75,
      55,
      cx + i * 95,
      125
    );
    ctx.stroke();
  }

  // gold ceiling trim
  ctx.strokeStyle = "#e8c65a";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(40, 104);
  ctx.quadraticCurveTo(cx, 20, CANVAS_W - 40, 104);
  ctx.stroke();

  // ── Giant palace windows ────────────────────────────────────────
  const drawWindow = (x: number) => {
    ctx.save();

    // outer frame
    ctx.fillStyle = "#677b98";
    ctx.fillRect(x - 54, 118, 108, 170);

    // window
    const windowSky = ctx.createLinearGradient(
      0,
      125,
      0,
      280
    );

    windowSky.addColorStop(0, "#69aee8");
    windowSky.addColorStop(0.55, "#bde7ff");
    windowSky.addColorStop(1, "#f3fbff");

    ctx.fillStyle = windowSky;

    ctx.beginPath();
    ctx.moveTo(x - 42, 276);
    ctx.lineTo(x - 42, 165);

    ctx.quadraticCurveTo(
      x,
      105,
      x + 42,
      165
    );

    ctx.lineTo(x + 42, 276);
    ctx.closePath();
    ctx.fill();

    // drifting clouds visible outside
    ctx.fillStyle = "rgba(255,255,255,0.65)";

    for (let i = 0; i < 3; i++) {
      const cloudX =
        x - 28 +
        ((frame * 0.14 + i * 31) % 75);

      const cloudY =
        195 + i * 27;

      ctx.beginPath();
      ctx.ellipse(
        cloudX,
        cloudY,
        25,
        8,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // window bars
    ctx.strokeStyle = "#dbe5f0";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x, 125);
    ctx.lineTo(x, 277);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - 40, 210);
    ctx.lineTo(x + 40, 210);
    ctx.stroke();

    // gold trim
    ctx.strokeStyle = "#f5d66b";
    ctx.lineWidth = 3;
    ctx.strokeRect(
      x - 55,
      117,
      110,
      172
    );

    ctx.restore();
  };

  drawWindow(145);
  drawWindow(310);
  drawWindow(CANVAS_W - 310);
  drawWindow(CANVAS_W - 145);

  // ── Massive palace pillars ──────────────────────────────────────
  const drawPillar = (x: number) => {
    const pillar = ctx.createLinearGradient(
      x - 28,
      0,
      x + 28,
      0
    );

    pillar.addColorStop(0, "#66768c");
    pillar.addColorStop(0.5, "#e1e7ef");
    pillar.addColorStop(1, "#637187");

    ctx.fillStyle = pillar;

    ctx.fillRect(
      x - 24,
      105,
      48,
      FLOOR_Y - 105
    );

    // top capital
    ctx.fillStyle = "#d7e0ea";
    ctx.fillRect(
      x - 34,
      100,
      68,
      16
    );

    // bottom base
    ctx.fillStyle = "#98a7ba";
    ctx.fillRect(
      x - 35,
      FLOOR_Y - 18,
      70,
      18
    );

    // gold stripe
    ctx.fillStyle = "#d9b94d";
    ctx.fillRect(
      x - 27,
      145,
      54,
      6
    );
  };

  drawPillar(55);
  drawPillar(235);
  drawPillar(CANVAS_W - 235);
  drawPillar(CANVAS_W - 55);

  // ── Hanging royal banners ───────────────────────────────────────
  const drawBanner = (
    x: number,
    color: string
  ) => {
    ctx.save();

    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.moveTo(x - 20, 92);
    ctx.lineTo(x + 20, 92);
    ctx.lineTo(x + 20, 180);
    ctx.lineTo(x, 200);
    ctx.lineTo(x - 20, 180);
    ctx.closePath();
    ctx.fill();

    // gold symbol
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(
      x,
      135,
      9,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, 123);
    ctx.lineTo(x, 149);
    ctx.stroke();

    ctx.restore();
  };

  drawBanner(115, "#1e40af");
  drawBanner(CANVAS_W - 115, "#1e40af");

  // ── Central raised throne / royal platform ──────────────────────
  ctx.fillStyle = "#7d8ca0";
  ctx.fillRect(
    cx - 130,
    FLOOR_Y - 24,
    260,
    24
  );

  ctx.fillStyle = "#9eacbd";
  ctx.fillRect(
    cx - 105,
    FLOOR_Y - 43,
    210,
    19
  );

  ctx.fillStyle = "#c2cbd6";
  ctx.fillRect(
    cx - 75,
    FLOOR_Y - 60,
    150,
    17
  );

  // throne
  const throne = ctx.createLinearGradient(
    cx - 40,
    0,
    cx + 40,
    0
  );

  throne.addColorStop(0, "#65758c");
  throne.addColorStop(0.5, "#dce4ed");
  throne.addColorStop(1, "#637188");

  ctx.fillStyle = throne;

  ctx.beginPath();
  ctx.moveTo(cx - 38, FLOOR_Y - 60);
  ctx.lineTo(cx - 38, FLOOR_Y - 142);
  ctx.lineTo(cx - 22, FLOOR_Y - 166);
  ctx.lineTo(cx, FLOOR_Y - 188);
  ctx.lineTo(cx + 22, FLOOR_Y - 166);
  ctx.lineTo(cx + 38, FLOOR_Y - 142);
  ctx.lineTo(cx + 38, FLOOR_Y - 60);
  ctx.closePath();
  ctx.fill();

  // throne cushion
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(
    cx - 24,
    FLOOR_Y - 115,
    48,
    47
  );

  // throne gold trim
  ctx.strokeStyle = "#f3d264";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(cx - 38, FLOOR_Y - 63);
  ctx.lineTo(cx - 38, FLOOR_Y - 142);
  ctx.lineTo(cx, FLOOR_Y - 190);
  ctx.lineTo(cx + 38, FLOOR_Y - 142);
  ctx.lineTo(cx + 38, FLOOR_Y - 63);
  ctx.stroke();

  // ── Floating palace crystal above throne ────────────────────────
  ctx.save();

  ctx.shadowColor = "#7dd3fc";
  ctx.shadowBlur = 22 * pulse;

  const crystal = ctx.createLinearGradient(
    0,
    FLOOR_Y - 245,
    0,
    FLOOR_Y - 195
  );

  crystal.addColorStop(0, "#ffffff");
  crystal.addColorStop(0.35, "#93e8ff");
  crystal.addColorStop(1, "#2563eb");

  ctx.fillStyle = crystal;

  const crystalY =
    FLOOR_Y -
    220 +
    Math.sin(frame * 0.05) * 5;

  ctx.beginPath();
  ctx.moveTo(cx, crystalY - 25);
  ctx.lineTo(cx + 14, crystalY);
  ctx.lineTo(cx, crystalY + 25);
  ctx.lineTo(cx - 14, crystalY);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // ── Decorative statues ──────────────────────────────────────────
  const drawGuardianStatue = (
    x: number,
    facing: number
  ) => {
    ctx.save();
    ctx.translate(x, FLOOR_Y - 24);
    ctx.scale(facing, 1);

    ctx.fillStyle = "#6d7b8e";

    // legs
    ctx.fillRect(-12, -42, 9, 42);
    ctx.fillRect(3, -42, 9, 42);

    // body
    ctx.beginPath();
    ctx.moveTo(-18, -84);
    ctx.lineTo(18, -84);
    ctx.lineTo(13, -40);
    ctx.lineTo(-13, -40);
    ctx.closePath();
    ctx.fill();

    // head
    ctx.beginPath();
    ctx.arc(
      0,
      -98,
      13,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // helmet crest
    ctx.beginPath();
    ctx.moveTo(-10, -105);
    ctx.lineTo(0, -123);
    ctx.lineTo(10, -105);
    ctx.closePath();
    ctx.fill();

    // spear
    ctx.strokeStyle = "#9daabb";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(22, -100);
    ctx.lineTo(22, -10);
    ctx.stroke();

    ctx.fillStyle = "#e1c35f";
    ctx.beginPath();
    ctx.moveTo(22, -115);
    ctx.lineTo(16, -99);
    ctx.lineTo(28, -99);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  drawGuardianStatue(cx - 180, 1);
  drawGuardianStatue(cx + 180, -1);

  // ── Marble floor ────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(
    0,
    FLOOR_Y,
    0,
    CANVAS_H
  );

  floor.addColorStop(0, "#c4ced9");
  floor.addColorStop(0.45, "#8998aa");
  floor.addColorStop(1, "#536174");

  ctx.fillStyle = floor;

  ctx.fillRect(
    0,
    FLOOR_Y,
    CANVAS_W,
    CANVAS_H - FLOOR_Y
  );

  // perspective aisle
  ctx.fillStyle = "rgba(60,90,140,0.18)";

  ctx.beginPath();
  ctx.moveTo(cx - 100, FLOOR_Y);
  ctx.lineTo(cx - 190, CANVAS_H);
  ctx.lineTo(cx + 190, CANVAS_H);
  ctx.lineTo(cx + 100, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // gold aisle borders
  ctx.strokeStyle = "#d9bb57";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(cx - 100, FLOOR_Y);
  ctx.lineTo(cx - 190, CANVAS_H);

  ctx.moveTo(cx + 100, FLOOR_Y);
  ctx.lineTo(cx + 190, CANVAS_H);
  ctx.stroke();

  // floor tiles
  ctx.strokeStyle =
    "rgba(235,245,255,0.20)";

  ctx.lineWidth = 1;

  for (
    let y = FLOOR_Y + 12;
    y < CANVAS_H;
    y += 18
  ) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  for (
    let x = 0;
    x <= CANVAS_W;
    x += 80
  ) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 25, CANVAS_H);
    ctx.stroke();
  }

  // ── Floating magical particles ──────────────────────────────────
  ctx.save();

  for (let i = 0; i < 30; i++) {
    const x =
      (i * 93 + frame * 0.22) %
      CANVAS_W;

    const y =
      45 +
      (i * 47 + frame * 0.1) %
        (FLOOR_Y - 40);

    ctx.globalAlpha =
      0.12 +
      (i % 3) * 0.06;

    ctx.fillStyle =
      i % 2 === 0
        ? "#bae6fd"
        : "#fde68a";

    ctx.beginPath();
    ctx.arc(
      x,
      y,
      1.5 + (i % 2),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();
}

export function drawSkyPalaceTopBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const pulse = 0.9 + Math.sin(frame * 0.04) * 0.1;

  // ── High sky background ─────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#2f5ea8");
  sky.addColorStop(0.25, "#6fa7e8");
  sky.addColorStop(0.6, "#cde9ff");
  sky.addColorStop(1, "#8eb8de");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Sun glow / divine glow ──────────────────────────────────────
  const sunGlow = ctx.createRadialGradient(
    CANVAS_W - 160,
    90,
    20,
    CANVAS_W - 160,
    90,
    140
  );
  sunGlow.addColorStop(0, "rgba(255,255,220,0.95)");
  sunGlow.addColorStop(0.25, "rgba(255,245,180,0.45)");
  sunGlow.addColorStop(1, "rgba(255,245,180,0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(CANVAS_W - 160, 90, 140, 0, Math.PI * 2);
  ctx.fill();

  // ── Moving clouds ───────────────────────────────────────────────
  ctx.save();
  for (let i = 0; i < 12; i++) {
    const x = ((i * 120 + frame * 0.4) % (CANVAS_W + 220)) - 110;
    const y = 55 + (i % 5) * 42;

    ctx.globalAlpha = 0.12 + (i % 3) * 0.06;
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.ellipse(x, y, 54 + (i % 3) * 14, 18 + (i % 2) * 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x + 28, y + 3, 42, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x - 26, y + 2, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Distant lower sky temple gate below ─────────────────────────
  ctx.save();
  ctx.globalAlpha = 0.25;

  const farTemple = ctx.createLinearGradient(0, FLOOR_Y - 180, 0, FLOOR_Y + 10);
  farTemple.addColorStop(0, "#c9d4e3");
  farTemple.addColorStop(0.5, "#95a4b8");
  farTemple.addColorStop(1, "#5e6d80");
  ctx.fillStyle = farTemple;

  ctx.fillRect(cx - 190, FLOOR_Y - 120, 380, 85);

  ctx.fillStyle = "#415064";
  ctx.beginPath();
  ctx.moveTo(cx - 70, FLOOR_Y - 35);
  ctx.lineTo(cx - 70, FLOOR_Y - 90);
  ctx.quadraticCurveTo(cx, FLOOR_Y - 138, cx + 70, FLOOR_Y - 90);
  ctx.lineTo(cx + 70, FLOOR_Y - 35);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // ── Tall rear palace towers ─────────────────────────────────────
  const drawTower = (x: number, h: number) => {
    const grad = ctx.createLinearGradient(x - 30, 0, x + 30, 0);
    grad.addColorStop(0, "#8a97a8");
    grad.addColorStop(0.5, "#e2e8f0");
    grad.addColorStop(1, "#738195");
    ctx.fillStyle = grad;

    ctx.fillRect(x - 28, FLOOR_Y - h, 56, h);

    ctx.fillStyle = "#e5edf7";
    ctx.beginPath();
    ctx.moveTo(x - 38, FLOOR_Y - h);
    ctx.lineTo(x, FLOOR_Y - h - 50);
    ctx.lineTo(x + 38, FLOOR_Y - h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y - h - 50);
    ctx.lineTo(x, FLOOR_Y - h - 78);
    ctx.stroke();
  };

  drawTower(150, 145);
  drawTower(270, 110);
  drawTower(CANVAS_W - 270, 110);
  drawTower(CANVAS_W - 150, 145);

  // ── Main palace roof platform ───────────────────────────────────
  const roof = ctx.createLinearGradient(0, FLOOR_Y - 10, 0, CANVAS_H);
  roof.addColorStop(0, "#d7dee8");
  roof.addColorStop(0.45, "#a8b4c2");
  roof.addColorStop(1, "#6b7788");
  ctx.fillStyle = roof;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // upper roof slab
  ctx.fillStyle = "#c8d3df";
  ctx.fillRect(90, FLOOR_Y - 18, CANVAS_W - 180, 24);

  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 2;
  ctx.strokeRect(90, FLOOR_Y - 18, CANVAS_W - 180, 24);

  // ── Roof railings / palace edge ─────────────────────────────────
  const drawRailing = (startX: number, endX: number) => {
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, FLOOR_Y - 38);
    ctx.lineTo(endX, FLOOR_Y - 38);
    ctx.stroke();

    for (let x = startX; x <= endX; x += 26) {
      ctx.fillStyle = "#dbe5ef";
      ctx.fillRect(x - 3, FLOOR_Y - 38, 6, 20);
      ctx.fillStyle = "#93a4b8";
      ctx.fillRect(x - 5, FLOOR_Y - 18, 10, 5);
    }
  };

  drawRailing(95, 305);
  drawRailing(CANVAS_W - 305, CANVAS_W - 95);

  // ── Central palace crest / throne dais ──────────────────────────
  ctx.fillStyle = "#bcc8d6";
  ctx.fillRect(cx - 90, FLOOR_Y - 36, 180, 18);
  ctx.fillRect(cx - 70, FLOOR_Y - 52, 140, 16);
  ctx.fillRect(cx - 45, FLOOR_Y - 68, 90, 16);

  // throne-like back crest
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(cx - 28, FLOOR_Y - 68);
  ctx.lineTo(cx - 28, FLOOR_Y - 108);
  ctx.lineTo(cx, FLOOR_Y - 132);
  ctx.lineTo(cx + 28, FLOOR_Y - 108);
  ctx.lineTo(cx + 28, FLOOR_Y - 68);
  ctx.closePath();
  ctx.fill();

  // gold trim
  ctx.strokeStyle = "#fcd34d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 95, FLOOR_Y - 19);
  ctx.lineTo(cx + 95, FLOOR_Y - 19);
  ctx.moveTo(cx - 72, FLOOR_Y - 36);
  ctx.lineTo(cx + 72, FLOOR_Y - 36);
  ctx.moveTo(cx - 30, FLOOR_Y - 86);
  ctx.quadraticCurveTo(cx, FLOOR_Y - 142, cx + 30, FLOOR_Y - 86);
  ctx.stroke();

  // ── Floating crystal / holy light above center ──────────────────
  ctx.save();
  ctx.shadowColor = "#7dd3fc";
  ctx.shadowBlur = 18 * pulse;

  const crystal = ctx.createLinearGradient(cx, FLOOR_Y - 155, cx, FLOOR_Y - 105);
  crystal.addColorStop(0, "#e0f2fe");
  crystal.addColorStop(0.5, "#7dd3fc");
  crystal.addColorStop(1, "#2563eb");
  ctx.fillStyle = crystal;

  ctx.beginPath();
  ctx.moveTo(cx, FLOOR_Y - 158);
  ctx.lineTo(cx + 12, FLOOR_Y - 128);
  ctx.lineTo(cx, FLOOR_Y - 100);
  ctx.lineTo(cx - 12, FLOOR_Y - 128);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // ── Floor tile lines ────────────────────────────────────────────
  ctx.strokeStyle = "rgba(255,255,255,0.20)";
  ctx.lineWidth = 1.5;

  for (let y = FLOOR_Y + 14; y < CANVAS_H; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  for (let x = 0; x <= CANVAS_W; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 22, CANVAS_H);
    ctx.stroke();
  }

  // ── Wind streaks ────────────────────────────────────────────────
  ctx.save();
  ctx.strokeStyle = "rgba(220,245,255,0.42)";
  ctx.lineWidth = 2;

  for (let i = 0; i < 16; i++) {
    const x = (i * 79 + frame * 2.2) % CANVAS_W;
    const y = 35 + (i * 37) % (FLOOR_Y - 40);

    ctx.globalAlpha = 0.14 + (i % 3) * 0.07;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 28 + (i % 2) * 12, y - 2);
    ctx.stroke();
  }

  ctx.restore();

  // ── Small floating sparkles ─────────────────────────────────────
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const x = (i * 91 + frame * 0.25) % CANVAS_W;
    const y = 25 + (i * 53) % (FLOOR_Y - 10);

    ctx.globalAlpha = 0.12 + (i % 3) * 0.06;
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#bae6fd";

    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 2) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawMaledictusHallBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const centerX = CANVAS_W / 2;
  const pulse = 0.85 + Math.sin(frame * 0.06) * 0.15;

  // ── Base darkness ────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#020304");
  bg.addColorStop(0.35, "#06080b");
  bg.addColorStop(0.75, "#0a0d11");
  bg.addColorStop(1, "#040506");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Teal atmospheric glow ───────────────────────────────────────
  const fog = ctx.createRadialGradient(
    centerX,
    FLOOR_Y - 120,
    20,
    centerX,
    FLOOR_Y - 120,
    420
  );

  fog.addColorStop(
    0,
    `rgba(34,211,238,${0.10 * pulse})`
  );

  fog.addColorStop(
    0.45,
    "rgba(6,182,212,0.06)"
  );

  fog.addColorStop(
    1,
    "rgba(0,0,0,0)"
  );

  ctx.fillStyle = fog;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Back wall ───────────────────────────────────────────────────
  ctx.fillStyle = "#0c0f14";
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);

  // ── Rear throne / altar chamber ─────────────────────────────────
  ctx.fillStyle = "#12161d";
  ctx.fillRect(
    centerX - 85,
    120,
    170,
    180
  );

  ctx.strokeStyle = "#27303b";
  ctx.lineWidth = 2;

  ctx.strokeRect(
    centerX - 85,
    120,
    170,
    180
  );

  // Altar steps
  ctx.fillStyle = "#1a2028";

  ctx.fillRect(
    centerX - 60,
    FLOOR_Y - 88,
    120,
    18
  );

  ctx.fillRect(
    centerX - 45,
    FLOOR_Y - 106,
    90,
    18
  );

  ctx.fillRect(
    centerX - 30,
    FLOOR_Y - 124,
    60,
    18
  );

  // Throne silhouette
  ctx.fillStyle = "#080b10";

  ctx.fillRect(
    centerX - 17,
    FLOOR_Y - 172,
    34,
    45
  );

  ctx.beginPath();
  ctx.moveTo(
    centerX - 25,
    FLOOR_Y - 170
  );

  ctx.lineTo(
    centerX,
    FLOOR_Y - 207
  );

  ctx.lineTo(
    centerX + 25,
    FLOOR_Y - 170
  );

  ctx.closePath();
  ctx.fill();

  // ── Huge dark ceiling ───────────────────────────────────────────
  ctx.fillStyle = "#020304";

  ctx.beginPath();

  ctx.moveTo(0, 0);
  ctx.lineTo(CANVAS_W, 0);
  ctx.lineTo(CANVAS_W, 58);

  ctx.lineTo(
    CANVAS_W * 0.78,
    82
  );

  ctx.lineTo(
    CANVAS_W * 0.60,
    49
  );

  ctx.lineTo(
    CANVAS_W * 0.40,
    49
  );

  ctx.lineTo(
    CANVAS_W * 0.22,
    82
  );

  ctx.lineTo(0, 58);

  ctx.closePath();
  ctx.fill();

  // ── Hanging ceiling spikes ──────────────────────────────────────
  ctx.fillStyle = "#9ca3af";

  for (let i = 0; i < 7; i++) {
    const x =
      120 +
      i * 120 +
      Math.sin(frame * 0.02 + i) * 2;

    const y =
      70 +
      (i % 2) * 24;

    ctx.beginPath();

    ctx.moveTo(x, y);

    ctx.lineTo(
      x - 10,
      y + 30
    );

    ctx.lineTo(
      x + 10,
      y + 30
    );

    ctx.closePath();
    ctx.fill();
  }

  // ── Giant stone pillars ─────────────────────────────────────────
  const pillarXs = [
    70,
    155,
    245,
    CANVAS_W - 287,
    CANVAS_W - 197,
    CANVAS_W - 112,
  ];

  for (const x of pillarXs) {
    const pillar =
      ctx.createLinearGradient(
        x,
        0,
        x + 44,
        0
      );

    pillar.addColorStop(
      0,
      "#17130f"
    );

    pillar.addColorStop(
      0.5,
      "#3b3024"
    );

    pillar.addColorStop(
      1,
      "#110e0b"
    );

    ctx.fillStyle = pillar;

    ctx.fillRect(
      x,
      42,
      44,
      FLOOR_Y - 42
    );

    // Capital
    ctx.fillStyle = "#30271e";

    ctx.fillRect(
      x - 6,
      36,
      56,
      14
    );

    // Base
    ctx.fillRect(
      x - 8,
      FLOOR_Y - 18,
      60,
      18
    );

    // Vertical grooves
    ctx.strokeStyle =
      "rgba(100,85,65,0.45)";

    ctx.lineWidth = 1;

    for (let groove = 0; groove < 4; groove++) {
      const gx =
        x + 9 + groove * 8;

      ctx.beginPath();

      ctx.moveTo(
        gx,
        52
      );

      ctx.lineTo(
        gx,
        FLOOR_Y - 20
      );

      ctx.stroke();
    }
  }

  // ── Upper side balconies ────────────────────────────────────────
  ctx.fillStyle = "#0d1117";

  ctx.fillRect(
    25,
    100,
    245,
    165
  );

  ctx.fillRect(
    CANVAS_W - 270,
    100,
    245,
    165
  );

  ctx.strokeStyle = "#202833";
  ctx.lineWidth = 2;

  ctx.strokeRect(
    25,
    100,
    245,
    165
  );

  ctx.strokeRect(
    CANVAS_W - 270,
    100,
    245,
    165
  );

  // Balcony railings
  ctx.strokeStyle = "#282f38";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(30, 185);
  ctx.lineTo(265, 185);

  ctx.moveTo(
    CANVAS_W - 265,
    185
  );

  ctx.lineTo(
    CANVAS_W - 30,
    185
  );

  ctx.stroke();

  // ── Cyan braziers ───────────────────────────────────────────────
  const drawBrazier = (
    x: number,
    y: number,
    scale: number
  ) => {
    // stone base
    ctx.fillStyle = "#4b5563";

    ctx.fillRect(
      x - 28 * scale,
      y,
      56 * scale,
      16 * scale
    );

    ctx.fillStyle = "#6b7280";

    ctx.fillRect(
      x - 22 * scale,
      y - 8 * scale,
      44 * scale,
      10 * scale
    );

    // black iron rail
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(
      x - 20 * scale,
      y - 10 * scale
    );

    ctx.lineTo(
      x - 16 * scale,
      y - 25 * scale
    );

    ctx.lineTo(
      x - 10 * scale,
      y - 10 * scale
    );

    ctx.moveTo(
      x + 20 * scale,
      y - 10 * scale
    );

    ctx.lineTo(
      x + 16 * scale,
      y - 25 * scale
    );

    ctx.lineTo(
      x + 10 * scale,
      y - 10 * scale
    );

    ctx.stroke();

    // outer cyan fire
    ctx.save();

    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur =
      20 * scale * pulse;

    ctx.fillStyle =
      `rgba(34,211,238,${0.60 * pulse})`;

    ctx.beginPath();

    ctx.moveTo(
      x,
      y - 32 * scale
    );

    ctx.quadraticCurveTo(
      x - 20 * scale,
      y - 7 * scale,
      x,
      y - 2 * scale
    );

    ctx.quadraticCurveTo(
      x + 20 * scale,
      y - 7 * scale,
      x,
      y - 32 * scale
    );

    ctx.fill();

    // inner flame
    ctx.fillStyle =
      `rgba(153,246,228,${0.8 * pulse})`;

    ctx.beginPath();

    ctx.moveTo(
      x,
      y - 22 * scale
    );

    ctx.quadraticCurveTo(
      x - 10 * scale,
      y - 7 * scale,
      x,
      y - 1 * scale
    );

    ctx.quadraticCurveTo(
      x + 10 * scale,
      y - 7 * scale,
      x,
      y - 22 * scale
    );

    ctx.fill();

    ctx.restore();
  };

  // Front braziers
  drawBrazier(
    170,
    FLOOR_Y - 8,
    1.1
  );

  drawBrazier(
    CANVAS_W - 170,
    FLOOR_Y - 8,
    1.1
  );

  // Middle-depth braziers
  drawBrazier(
    300,
    FLOOR_Y - 38,
    0.75
  );

  drawBrazier(
    CANVAS_W - 300,
    FLOOR_Y - 38,
    0.75
  );

  // Rear braziers
  drawBrazier(
    centerX - 90,
    FLOOR_Y - 60,
    0.55
  );

  drawBrazier(
    centerX + 90,
    FLOOR_Y - 60,
    0.55
  );

  // ── Tiny cyan wall lanterns ─────────────────────────────────────
  for (let i = 0; i < 16; i++) {
    const leftSide =
      i % 2 === 0;

    const layer =
      Math.floor(i / 2);

    const x = leftSide
      ? 115 + (layer % 4) * 42
      : CANVAS_W -
        115 -
        (layer % 4) * 42;

    const y =
      115 +
      Math.floor(layer / 2) * 42;

    ctx.save();

    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 11;

    ctx.fillStyle = "#67e8f9";

    ctx.fillRect(
      x,
      y,
      5,
      6
    );

    ctx.restore();
  }

  // ── Floor ───────────────────────────────────────────────────────
  const floor =
    ctx.createLinearGradient(
      0,
      FLOOR_Y,
      0,
      CANVAS_H
    );

  floor.addColorStop(
    0,
    "#181d23"
  );

  floor.addColorStop(
    0.35,
    "#101419"
  );

  floor.addColorStop(
    1,
    "#050708"
  );

  ctx.fillStyle = floor;

  ctx.fillRect(
    0,
    FLOOR_Y,
    CANVAS_W,
    CANVAS_H - FLOOR_Y
  );

  // ── Central perspective walkway ─────────────────────────────────
  ctx.fillStyle = "#0c1015";

  ctx.beginPath();

  ctx.moveTo(
    centerX - 170,
    FLOOR_Y
  );

  ctx.lineTo(
    centerX - 75,
    CANVAS_H
  );

  ctx.lineTo(
    centerX + 75,
    CANVAS_H
  );

  ctx.lineTo(
    centerX + 170,
    FLOOR_Y
  );

  ctx.closePath();
  ctx.fill();

  // Horizontal floor lines
  ctx.strokeStyle =
    "rgba(110,120,135,0.20)";

  ctx.lineWidth = 1.5;

  for (let i = 0; i < 9; i++) {
    const t = i / 8;

    const y =
      FLOOR_Y +
      t *
        (CANVAS_H - FLOOR_Y);

    ctx.beginPath();

    ctx.moveTo(
      100 + t * 200,
      y
    );

    ctx.lineTo(
      CANVAS_W -
        100 -
        t * 200,
      y
    );

    ctx.stroke();
  }

  // Perspective side floor lines
  ctx.strokeStyle =
    "rgba(90,100,115,0.15)";

  for (let i = 0; i < 8; i++) {
    const lx =
      100 + i * 40;

    const rx =
      CANVAS_W -
      100 -
      i * 40;

    ctx.beginPath();

    ctx.moveTo(
      lx,
      FLOOR_Y + 8
    );

    ctx.lineTo(
      lx - 45,
      CANVAS_H
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(
      rx,
      FLOOR_Y + 8
    );

    ctx.lineTo(
      rx + 45,
      CANVAS_H
    );

    ctx.stroke();
  }

  // ── Floating curse dust ─────────────────────────────────────────
  ctx.save();

  for (let i = 0; i < 36; i++) {
    const x =
      (i * 83 + frame * 0.4) %
      CANVAS_W;

    const y =
      (i * 59 + frame * 0.2) %
      FLOOR_Y;

    ctx.globalAlpha =
      0.06 +
      (i % 4) * 0.035;

    ctx.fillStyle =
      i % 3 === 0
        ? "#67e8f9"
        : "#cbd5e1";

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      1 + (i % 2),
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// ARENA HAZARD VISUALS
// Gameplay/timing is handled in GameEngine.tsx; this function only draws the
// warnings and active hazard effects so the player can clearly read them.
// ═════════════════════════════════════════════════════════════════════════════
export function drawArenaHazards(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  // ── DESERT: QUICKSAND ────────────────────────────────────────────────
  if (boss.def.arena === "desert") {
    const warning = !!boss.state.quicksandWarning;
    const active = !!boss.state.quicksandActive;

    if (warning) {
      const pulse = 0.45 + Math.sin(frame * 0.22) * 0.18;

      ctx.save();
      ctx.fillStyle = `rgba(120,70,20,${0.18 + pulse * 0.12})`;
      ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

      ctx.strokeStyle = `rgba(253,224,71,${0.35 + pulse * 0.25})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const y = FLOOR_Y + 12 + i * 16;
        ctx.beginPath();
        for (let x = 0; x <= CANVAS_W; x += 18) {
          const waveY = y + Math.sin(x * 0.035 + frame * 0.075 + i) * 3;
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }

      ctx.textAlign = "center";
      ctx.font = "bold 19px monospace";
      ctx.fillStyle = "#fde68a";
      ctx.shadowColor = "#78350f";
      ctx.shadowBlur = 9;
      ctx.fillText("QUICKSAND RISING...", CANVAS_W / 2, FLOOR_Y - 18);
      ctx.restore();
    }

    if (active) {
      ctx.save();

      const sand = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
      sand.addColorStop(0, "#aa741d");
      sand.addColorStop(0.45, "#805315");
      sand.addColorStop(1, "#51320c");
      ctx.fillStyle = sand;
      ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

      // Strong animated surface currents.
      ctx.strokeStyle = "rgba(255,226,139,0.48)";
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 10; i++) {
        const y = FLOOR_Y + 10 + i * 14;
        ctx.beginPath();
        for (let x = 0; x <= CANVAS_W; x += 14) {
          const waveY = y + Math.sin(x * 0.04 + frame * 0.09 + i * 0.8) * 4;
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }

      // Rotating sink rings across the floor.
      for (let i = 0; i < 7; i++) {
        const x = 80 + i * ((CANVAS_W - 160) / 6);
        const y = FLOOR_Y + 25 + (i % 2) * 26;
        const ringPulse = 10 + Math.abs(Math.sin(frame * 0.08 + i)) * 14;

        ctx.strokeStyle = "rgba(255,238,170,0.36)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y, ringPulse * 1.9, ringPulse * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Bubbles make it obvious that this is liquid-like sand.
      for (let i = 0; i < 22; i++) {
        const x = (i * 83 + frame * 0.65) % CANVAS_W;
        const y = FLOOR_Y + 10 + (i * 19) % Math.max(24, CANVAS_H - FLOOR_Y - 18);
        const r = 2 + Math.abs(Math.sin(frame * 0.11 + i)) * 3;

        ctx.strokeStyle = "rgba(255,235,160,0.45)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.textAlign = "center";
      ctx.font = "bold 21px monospace";
      ctx.fillStyle = "#fff1b5";
      ctx.shadowColor = "#5b3710";
      ctx.shadowBlur = 10;
      ctx.fillText("QUICKSAND!", CANVAS_W / 2, FLOOR_Y - 18);
      ctx.restore();
    }
  }

  // ── VOLCANO: LAVA BURSTS ────────────────────────────────────────────
  if (boss.def.arena === "volcano") {
    const warning = !!boss.state.volcanoWarning;
    const erupting = !!boss.state.volcanoErupting;
    const points = (boss.state.volcanoEruptionPoints as number[]) ?? [];

    if (warning) {
      ctx.save();
      const pulse = 0.5 + Math.sin(frame * 0.28) * 0.28;

      for (const x of points) {
        ctx.shadowColor = "#ff3d00";
        ctx.shadowBlur = 24;
        ctx.fillStyle = `rgba(255,68,0,${0.34 + pulse * 0.25})`;
        ctx.beginPath();
        ctx.ellipse(x, FLOOR_Y + 2, 46, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(255,226,92,${0.5 + pulse * 0.3})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, FLOOR_Y + 2, 54, 16, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Little sparks above each danger spot.
        for (let i = 0; i < 5; i++) {
          const sparkY = FLOOR_Y - 6 - ((frame * 1.4 + i * 13 + x) % 32);
          ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#fb923c";
          ctx.beginPath();
          ctx.arc(x - 20 + i * 10, sparkY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.textAlign = "center";
      ctx.font = "bold 19px monospace";
      ctx.fillStyle = "#fecaca";
      ctx.shadowColor = "#7f1d1d";
      ctx.shadowBlur = 9;
      ctx.fillText("LAVA BURST INCOMING!", CANVAS_W / 2, FLOOR_Y - 18);
      ctx.restore();
    }

    if (erupting) {
      ctx.save();

      for (const x of points) {
        const height = 145 + Math.sin(frame * 0.34 + x * 0.03) * 24;
        const width = 32 + Math.sin(frame * 0.21 + x) * 4;

        const lava = ctx.createLinearGradient(x, FLOOR_Y, x, FLOOR_Y - height);
        lava.addColorStop(0, "#b91c1c");
        lava.addColorStop(0.38, "#f97316");
        lava.addColorStop(0.72, "#fbbf24");
        lava.addColorStop(1, "#fff7ae");

        ctx.shadowColor = "#ff4500";
        ctx.shadowBlur = 38;
        ctx.fillStyle = lava;

        ctx.beginPath();
        ctx.moveTo(x - width, FLOOR_Y);
        ctx.quadraticCurveTo(x - width * 0.55, FLOOR_Y - height * 0.55, x, FLOOR_Y - height);
        ctx.quadraticCurveTo(x + width * 0.55, FLOOR_Y - height * 0.55, x + width, FLOOR_Y);
        ctx.closePath();
        ctx.fill();

        // Hot white center makes the eruption pop against the dark cavern.
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = "#fff7c2";
        ctx.beginPath();
        ctx.moveTo(x - 8, FLOOR_Y);
        ctx.quadraticCurveTo(x - 4, FLOOR_Y - height * 0.5, x, FLOOR_Y - height * 0.85);
        ctx.quadraticCurveTo(x + 4, FLOOR_Y - height * 0.5, x + 8, FLOOR_Y);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;

        for (let i = 0; i < 9; i++) {
          const angle = (i / 9) * Math.PI * 2 + frame * 0.04;
          const distance = 26 + ((frame * 2 + i * 17) % 55);
          const px = x + Math.cos(angle) * distance;
          const py = FLOOR_Y - height * 0.68 + Math.sin(angle) * distance * 0.7;

          ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#fb923c";
          ctx.beginPath();
          ctx.arc(px, py, 2.5 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  // ── SWAMP: POISON WATER ─────────────────────────────────────────────
  if (boss.def.arena === "swamp") {
    ctx.save();

    const pulse = 0.22 + Math.sin(frame * 0.07) * 0.055;

    // Bright toxic film over the existing murky swamp water.
    const poison = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
    poison.addColorStop(0, `rgba(132,255,76,${pulse + 0.08})`);
    poison.addColorStop(0.45, `rgba(73,190,48,${pulse})`);
    poison.addColorStop(1, "rgba(28,100,20,0.20)");
    ctx.fillStyle = poison;
    ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

    // Moving toxic current lines.
    ctx.strokeStyle = "rgba(201,255,147,0.38)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = FLOOR_Y + 8 + i * 15;
      ctx.beginPath();
      for (let x = -30; x <= CANVAS_W + 30; x += 18) {
        const waveY = y + Math.sin(x * 0.04 + frame * 0.055 + i) * 3;
        if (x === -30) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }

    // Large bright bubbles plus smaller fizz.
    for (let i = 0; i < 24; i++) {
      const x = (i * 71 + frame * 0.38) % CANVAS_W;
      const y = FLOOR_Y + 8 + (i * 17) % Math.max(20, CANVAS_H - FLOOR_Y - 15);
      const r = 2 + Math.abs(Math.sin(frame * 0.075 + i)) * 4;

      ctx.strokeStyle = "rgba(190,255,120,0.58)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let i = 0; i < 14; i++) {
      const x = (i * 109 + frame * 0.7) % CANVAS_W;
      const y = FLOOR_Y + 5 + ((i * 29 + frame * 0.22) % Math.max(18, CANVAS_H - FLOOR_Y - 10));
      ctx.fillStyle = "rgba(190,255,120,0.34)";
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.font = "bold 17px monospace";
    ctx.fillStyle = "#d9f99d";
    ctx.shadowColor = "#163d13";
    ctx.shadowBlur = 8;
    ctx.fillText("POISON WATER", CANVAS_W / 2, FLOOR_Y - 18);

    ctx.restore();
  }

  // ── WITCH TOWER — PLAGUE GAS ZONES ───────────────────────
  if (boss.def.arena === "witch_tower_top") {
  type PlagueGasZone = {
    x: number;
    radius: number;
    timer: number;
  };

  const gasZones =
    (boss.state.plagueGasZones as PlagueGasZone[]) ?? [];

  for (let zoneIndex = 0; zoneIndex < gasZones.length; zoneIndex++) {
    const zone = gasZones[zoneIndex];

    const warning =
      zone.timer < 60;

    const active =
      zone.timer >= 60;

    const pulse =
      0.85 +
      Math.sin(frame * 0.16 + zoneIndex) *
        0.15;

    ctx.save();

    // ── WARNING ────────────────────────────────────────────────
    if (warning) {
      const warningProgress =
        zone.timer / 60;

      // Flashing ground target
      ctx.globalAlpha =
        0.35 +
        Math.sin(frame * 0.35) *
          0.18;

      ctx.fillStyle = "#84cc16";

      ctx.shadowColor = "#a3e635";
      ctx.shadowBlur = 20;

      ctx.beginPath();

      ctx.ellipse(
        zone.x,
        FLOOR_Y + 4,
        zone.radius * warningProgress,
        18,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      // Warning ring
      ctx.globalAlpha = 0.8;

      ctx.strokeStyle = "#d9f99d";
      ctx.lineWidth = 4;

      ctx.beginPath();

      ctx.ellipse(
        zone.x,
        FLOOR_Y + 3,
        zone.radius,
        20,
        0,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.fillStyle = "#ecfccb";
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "center";

      ctx.fillText(
        "PLAGUE GAS!",
        zone.x,
        FLOOR_Y - 18
      );
    }

    // ── ACTIVE GAS ─────────────────────────────────────────────
    if (active) {
      // Toxic ground pool
      const groundGas =
        ctx.createRadialGradient(
          zone.x,
          FLOOR_Y,
          8,
          zone.x,
          FLOOR_Y,
          zone.radius
        );

      groundGas.addColorStop(
        0,
        "rgba(217,249,157,0.55)"
      );

      groundGas.addColorStop(
        0.35,
        "rgba(163,230,53,0.42)"
      );

      groundGas.addColorStop(
        0.7,
        "rgba(34,197,94,0.28)"
      );

      groundGas.addColorStop(
        1,
        "rgba(22,101,52,0)"
      );

      ctx.fillStyle = groundGas;

      ctx.beginPath();

      ctx.ellipse(
        zone.x,
        FLOOR_Y,
        zone.radius * pulse,
        28,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      // Outer dangerous boundary
      ctx.strokeStyle =
        "rgba(190,242,100,0.70)";

      ctx.lineWidth = 3;

      ctx.shadowColor = "#84cc16";
      ctx.shadowBlur = 18;

      ctx.beginPath();

      ctx.ellipse(
        zone.x,
        FLOOR_Y,
        zone.radius,
        26,
        0,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      // ── Thick poisonous clouds ───────────────────────────────
      for (let i = 0; i < 14; i++) {
        const angle =
          i * 1.73 +
          frame * 0.015;

        const horizontalOffset =
          Math.sin(angle) *
          zone.radius *
          0.72;

        const rise =
          (frame * (0.55 + (i % 3) * 0.12) +
            i * 29) %
          125;

        const cloudX =
          zone.x +
          horizontalOffset +
          Math.sin(frame * 0.04 + i) * 10;

        const cloudY =
          FLOOR_Y -
          12 -
          rise;

        const cloudSize =
          16 +
          (i % 4) * 6;

        const fade =
          Math.max(
            0,
            1 - rise / 135
          );

        ctx.globalAlpha =
          0.08 +
          fade * 0.20;

        ctx.fillStyle =
          i % 3 === 0
            ? "#d9f99d"
            : i % 3 === 1
            ? "#84cc16"
            : "#22c55e";

        ctx.shadowColor = "#84cc16";
        ctx.shadowBlur = 16;

        ctx.beginPath();

        ctx.ellipse(
          cloudX,
          cloudY,
          cloudSize,
          cloudSize * 0.65,
          0,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }

      // Toxic bubbles
      for (let i = 0; i < 7; i++) {
        const bx =
          zone.x -
          zone.radius * 0.6 +
          ((i * 31 + frame * 0.5) %
            (zone.radius * 1.2));

        const by =
          FLOOR_Y -
          8 -
          ((frame * 0.7 + i * 18) % 62);

        ctx.globalAlpha = 0.45;

        ctx.strokeStyle = "#bef264";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.arc(
          bx,
          by,
          3 + (i % 3),
          0,
          Math.PI * 2
        );

        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

  // ── BLIZZARD PEAK: WHITEOUT + CAMPFIRE CAVE ───────────────────────
  if (boss.def.arena === "blizzard_peak") {
    const warning = !!boss.state.blizzardWarning;
    const active = !!boss.state.blizzardActive;
    const sheltered = !!boss.state.blizzardSheltered;

    const caveRight = 215;
    const caveTop = FLOOR_Y - 160;

    // Warning before the deadly whiteout begins.
    if (warning) {
      ctx.save();
      const pulse = 0.35 + Math.sin(frame * 0.25) * 0.18;

      ctx.fillStyle = `rgba(225,242,255,${0.08 + pulse * 0.08})`;
      ctx.fillRect(caveRight, 0, CANVAS_W - caveRight, FLOOR_Y);

      ctx.textAlign = "center";
      ctx.font = "bold 19px monospace";
      ctx.fillStyle = "#f0f9ff";
      ctx.shadowColor = "#0c4a6e";
      ctx.shadowBlur = 10;
      ctx.fillText("BLIZZARD SURGE INCOMING!", CANVAS_W / 2 + 80, 82);
      ctx.restore();
    }

    // Deadly 5-second whiteout. Clip it away from the cave so the shelter is
    // visually calm while the rest of the mountain becomes almost unreadable.
    if (active) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(caveRight, 0, CANVAS_W - caveRight, CANVAS_H);
      ctx.clip();

      const whiteout = 0.20 + Math.sin(frame * 0.12) * 0.035;
      ctx.fillStyle = `rgba(225,242,255,${whiteout})`;
      ctx.fillRect(caveRight, 0, CANVAS_W - caveRight, CANVAS_H);

      // Dense fast snow.
      for (let i = 0; i < 260; i++) {
        const speed = 1.4 + (i % 5) * 0.55;
        const x =
          caveRight +
          (((i * 73 + frame * 15 * speed) %
            (CANVAS_W - caveRight + 180)) -
            90);
        const y =
          (i * 41 + frame * (4.8 + (i % 3))) %
          (CANVAS_H + 40);
        const len = 9 + (i % 5) * 4;

        ctx.globalAlpha = 0.45 + (i % 4) * 0.11;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1 + (i % 3) * 0.55;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - len, y + len * 0.35);
        ctx.stroke();
      }

      // Longer wind streaks make the five-second hazard unmistakable.
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = "#dff6ff";
      ctx.lineWidth = 3;
      for (let i = 0; i < 55; i++) {
        const x =
          caveRight +
          ((i * 97 + frame * 20) %
            (CANVAS_W - caveRight + 160));
        const y = (i * 53 + frame * 5.5) % FLOOR_Y;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 52, y + 18);
        ctx.stroke();
      }

      ctx.restore();

      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "bold 21px monospace";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#075985";
      ctx.shadowBlur = 12;
      ctx.fillText("WHITEOUT! GET TO THE CAMPFIRE!", CANVAS_W / 2 + 70, 82);
      ctx.restore();
    }

    // ── Shelter cave ─────────────────────────────────────────────────
    // Rock mass around the left side.
    ctx.save();

    const rock = ctx.createLinearGradient(0, caveTop, caveRight, FLOOR_Y + 20);
    rock.addColorStop(0, "#263544");
    rock.addColorStop(0.45, "#182532");
    rock.addColorStop(1, "#0b121a");

    ctx.fillStyle = rock;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 35);
    ctx.lineTo(0, caveTop + 18);
    ctx.lineTo(30, caveTop - 12);
    ctx.lineTo(75, caveTop - 34);
    ctx.lineTo(128, caveTop - 24);
    ctx.lineTo(176, caveTop + 8);
    ctx.lineTo(caveRight, FLOOR_Y - 75);
    ctx.lineTo(caveRight, FLOOR_Y + 35);
    ctx.closePath();
    ctx.fill();

    // Snow sitting on the cave roof.
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, caveTop + 14);
    ctx.lineTo(34, caveTop - 8);
    ctx.lineTo(76, caveTop - 29);
    ctx.lineTo(126, caveTop - 19);
    ctx.lineTo(171, caveTop + 11);
    ctx.stroke();

    // Warm, dark cave opening.
    const opening = ctx.createRadialGradient(
      105,
      FLOOR_Y - 55,
      8,
      105,
      FLOOR_Y - 55,
      105
    );
    opening.addColorStop(0, "rgba(95,55,25,0.88)");
    opening.addColorStop(0.5, "rgba(28,25,25,0.96)");
    opening.addColorStop(1, "rgba(4,8,12,1)");
    ctx.fillStyle = opening;
    ctx.beginPath();
    ctx.moveTo(18, FLOOR_Y + 10);
    ctx.lineTo(18, FLOOR_Y - 62);
    ctx.quadraticCurveTo(32, FLOOR_Y - 142, 108, FLOOR_Y - 148);
    ctx.quadraticCurveTo(190, FLOOR_Y - 137, 202, FLOOR_Y - 58);
    ctx.lineTo(202, FLOOR_Y + 10);
    ctx.closePath();
    ctx.fill();

    // Campfire glow.
    const firePulse = 0.9 + Math.sin(frame * 0.18) * 0.1;
    const fireGlow = ctx.createRadialGradient(
      105,
      FLOOR_Y - 24,
      3,
      105,
      FLOOR_Y - 24,
      80 * firePulse
    );
    fireGlow.addColorStop(0, "rgba(255,238,150,0.75)");
    fireGlow.addColorStop(0.35, "rgba(251,146,60,0.35)");
    fireGlow.addColorStop(1, "rgba(251,146,60,0)");
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.arc(105, FLOOR_Y - 24, 80 * firePulse, 0, Math.PI * 2);
    ctx.fill();

    // Logs.
    ctx.strokeStyle = "#5b341f";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(82, FLOOR_Y - 8);
    ctx.lineTo(125, FLOOR_Y - 24);
    ctx.moveTo(84, FLOOR_Y - 24);
    ctx.lineTo(127, FLOOR_Y - 8);
    ctx.stroke();

    // Flame layers.
    ctx.shadowColor = "#fb923c";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(105, FLOOR_Y - 58 * firePulse);
    ctx.quadraticCurveTo(82, FLOOR_Y - 25, 105, FLOOR_Y - 8);
    ctx.quadraticCurveTo(129, FLOOR_Y - 25, 105, FLOOR_Y - 58 * firePulse);
    ctx.fill();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(105, FLOOR_Y - 44 * firePulse);
    ctx.quadraticCurveTo(93, FLOOR_Y - 24, 105, FLOOR_Y - 11);
    ctx.quadraticCurveTo(117, FLOOR_Y - 24, 105, FLOOR_Y - 44 * firePulse);
    ctx.fill();

    ctx.fillStyle = "#fff7b2";
    ctx.beginPath();
    ctx.moveTo(105, FLOOR_Y - 31 * firePulse);
    ctx.quadraticCurveTo(99, FLOOR_Y - 20, 105, FLOOR_Y - 13);
    ctx.quadraticCurveTo(111, FLOOR_Y - 20, 105, FLOOR_Y - 31 * firePulse);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Shelter boundary glow. It brightens when the player is actually inside.
    ctx.strokeStyle = sheltered
      ? "rgba(253,230,138,0.95)"
      : "rgba(253,230,138,0.38)";
    ctx.lineWidth = sheltered ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(caveRight, FLOOR_Y - 145);
    ctx.lineTo(caveRight, FLOOR_Y + 8);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = "bold 13px monospace";
    ctx.fillStyle = "#fde68a";
    ctx.shadowColor = "#451a03";
    ctx.shadowBlur = 8;
    ctx.fillText("CAMPFIRE SHELTER", 108, caveTop - 43);

    if (sheltered) {
      ctx.font = "bold 12px monospace";
      ctx.fillStyle = "#fff7d6";
      ctx.fillText("SAFE — BOSS PAUSED", 108, caveTop - 25);
      ctx.font = "11px monospace";
      ctx.fillStyle = "#fed7aa";
      ctx.fillText("ATTACKS DISABLED", 108, caveTop - 9);
    }

    ctx.restore();
  }
}

export function drawProjectile(
  ctx: CanvasRenderingContext2D,
  p: Projectile,
  frame: number
) {
  ctx.save();

  ctx.shadowColor = p.color;
  ctx.shadowBlur = 12;

  if (p.type === "arrow" || p.type === "spear") {
    ctx.translate(p.pos.x, p.pos.y);
    ctx.rotate(Math.atan2(p.vel.y, p.vel.x));
    const length = p.type === "spear" ? 40 : 26;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.type === "spear" ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(-length, 0); ctx.lineTo(7, 0); ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(2, -5); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill();
    if (p.type === "arrow") {
      ctx.strokeStyle = p.color;
      ctx.beginPath(); ctx.moveTo(-length, -5); ctx.lineTo(-length + 8, 0); ctx.lineTo(-length, 5); ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (p.type === "magic") {
    ctx.translate(p.pos.x, p.pos.y);
    ctx.rotate(frame * 0.13);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const radius = i % 2 ? p.radius * 0.45 : p.radius;
      if (i === 0) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  // ── Arceus golden minion ────────────────────────────────────────
  if (
    p.minionHp !== undefined &&
    p.color === "#ffd700"
  ) {
    const size = p.radius;

    ctx.translate(
      p.pos.x,
      p.pos.y
    );

    ctx.rotate(
      frame * 0.035 +
      p.id * 0.01
    );

    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 22;

    const g = ctx.createRadialGradient(
      0,
      0,
      0,
      0,
      0,
      size
    );

    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.30, "#fff7cc");
    g.addColorStop(0.65, "#facc15");
    g.addColorStop(1, "#a16207");

    ctx.fillStyle = g;

    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a =
        -Math.PI / 2 +
        (i / 12) *
        Math.PI * 2;

      const r =
        i % 2 === 0
          ? size
          : size * 0.48;

      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    const maxHp =
      p.minionMaxHp ??
      p.minionHp;

    const hpRatio =
      Math.max(
        0,
        Math.min(
          1,
          p.minionHp /
          Math.max(1, maxHp)
        )
      );

    ctx.shadowBlur = 0;
    ctx.fillStyle =
      "rgba(15,23,42,0.88)";
    ctx.fillRect(
      -size,
      size * 1.10,
      size * 2,
      4
    );

    ctx.fillStyle = "#fde047";
    ctx.fillRect(
      -size,
      size * 1.10,
      size * 2 * hpRatio,
      4
    );
  }

  // ── Cateus cat minion ───────────────────────────────────────────
  else if (
    p.minionHp !== undefined &&
    p.color === "#fbbf24"
  ) {
    const size = p.radius;

    ctx.translate(
      p.pos.x,
      p.pos.y
    );

    ctx.rotate(
      Math.sin(
        frame * 0.18 +
        p.id
      ) * 0.08
    );

    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#fef3c7";

    // Ears
    ctx.beginPath();
    ctx.moveTo(-size * 0.62, -size * 0.26);
    ctx.lineTo(-size * 0.40, -size * 0.95);
    ctx.lineTo(-size * 0.08, -size * 0.40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(size * 0.62, -size * 0.26);
    ctx.lineTo(size * 0.40, -size * 0.95);
    ctx.lineTo(size * 0.08, -size * 0.40);
    ctx.closePath();
    ctx.fill();

    // Face
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      size * 0.62,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "#7c3aed";
    ctx.beginPath();
    ctx.ellipse(
      -size * 0.22,
      -size * 0.05,
      size * 0.08,
      size * 0.15,
      0,
      0,
      Math.PI * 2
    );
    ctx.ellipse(
      size * 0.22,
      -size * 0.05,
      size * 0.08,
      size * 0.15,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Minion HP bar
    const maxHp =
      p.minionMaxHp ??
      p.minionHp;

    const hpRatio =
      Math.max(
        0,
        Math.min(
          1,
          p.minionHp /
          Math.max(
            1,
            maxHp
          )
        )
      );

    ctx.shadowBlur = 0;
    ctx.fillStyle =
      "rgba(15,23,42,0.85)";

    ctx.fillRect(
      -size,
      size * 0.92,
      size * 2,
      4
    );

    ctx.fillStyle = "#4ade80";
    ctx.fillRect(
      -size,
      size * 0.92,
      size * 2 * hpRatio,
      4
    );
  }

  // ── Hive Mind corrupted minion ───────────────────────────────────
  else if (
    p.minionHp !== undefined &&
    p.color === "#ff7a00"
  ) {
    const size = p.radius;
    const bob =
      Math.sin(
        frame * 0.11 +
        p.id * 0.07
      ) * 2;

    ctx.translate(
      p.pos.x,
      p.pos.y + bob
    );

    ctx.shadowBlur = 4;

    // Hanging tendrils.
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    for (const ox of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(ox * 0.5, size * 0.45);
      ctx.quadraticCurveTo(
        ox,
        size * 0.95,
        ox * 1.2,
        size * 1.4
      );
      ctx.stroke();
    }

    // Main body.
    ctx.fillStyle = "#78350f";
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -size * 1.1);
    ctx.lineTo(-size * 0.8, -size * 0.1);
    ctx.lineTo(-size * 0.55, size * 0.72);
    ctx.lineTo(0, size);
    ctx.lineTo(size * 0.55, size * 0.72);
    ctx.lineTo(size * 0.8, -size * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Corruption markings.
    ctx.fillStyle = "#ff7a00";
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(-size * 0.35, -size * 0.3, size * 0.22, 0, Math.PI * 2);
    ctx.arc(size * 0.30, size * 0.10, size * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Single green eye.
    ctx.fillStyle = "#b6f23a";
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.22, size * 0.28, size * 0.40, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.22, size * 0.10, size * 0.29, 0, 0, Math.PI * 2);
    ctx.fill();

    // HP bar.
    const maxHp = p.minionMaxHp ?? p.minionHp;
    const hpRatio = Math.max(0, Math.min(1, p.minionHp / Math.max(1, maxHp)));

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(15,23,42,0.88)";
    ctx.fillRect(-size, size * 1.65, size * 2, 4);

    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-size, size * 1.65, size * 2 * hpRatio, 4);
  }

  // ── Maledictus thrown weapon ─────────────────────────────────────
  else if (p.type === "maledictus_blade") {
    ctx.translate(p.pos.x, p.pos.y);

    ctx.rotate(
      Math.atan2(p.vel.y, p.vel.x) +
      frame * 0.35
    );

    // Handle
    ctx.strokeStyle = "#f8d878";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.stroke();

    // Center grip
    ctx.strokeStyle = "#7c5a18";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(3, 0);
    ctx.stroke();

    // Left blade
    ctx.fillStyle = "#67e8f9";
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.quadraticCurveTo(-18, -12, -24, -4);
    ctx.quadraticCurveTo(-16, -2, -12, 6);
    ctx.closePath();
    ctx.fill();

    // Right blade
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.quadraticCurveTo(18, 12, 24, 4);
    ctx.quadraticCurveTo(16, 2, 12, -6);
    ctx.closePath();
    ctx.fill();

    // Bright cyan edges
    ctx.strokeStyle = "#cffafe";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.quadraticCurveTo(-18, -12, -24, -4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.quadraticCurveTo(18, 12, 24, 4);
    ctx.stroke();
  }

  // ── Slash projectiles ─────────────────────────────────────────────
  else if (
    p.type === "slash" ||
    p.type === "great_slash"
  ) {
    const ability =
      p.type === "great_slash";

    ctx.strokeStyle = p.color;
    ctx.lineWidth = ability ? 7 : 4;

    ctx.shadowColor = p.color;
    ctx.shadowBlur = ability ? 24 : 12;

    const direction =
      p.vel.x >= 0 ? 1 : -1;

    ctx.beginPath();
    ctx.arc(
      p.pos.x,
      p.pos.y,
      p.radius * 0.8,
      direction > 0 ? -1.15 : 2.0,
      direction > 0 ? 1.15 : 4.3
    );
    ctx.stroke();

    if (ability) {
      ctx.strokeStyle = "#fff7ed";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(
        p.pos.x,
        p.pos.y,
        p.radius * 0.58,
        direction > 0 ? -1.0 : 2.1,
        direction > 0 ? 1.0 : 4.2
      );
      ctx.stroke();
    }
  }

  // ── Large orb ─────────────────────────────────────────────────────
  else if (p.type === "big_orb") {
    const pulse =
      1 +
      Math.sin(frame * 0.18) *
        0.12;

    const orb =
      ctx.createRadialGradient(
        p.pos.x - 5,
        p.pos.y - 5,
        2,
        p.pos.x,
        p.pos.y,
        p.radius * pulse
      );

    orb.addColorStop(0, "#fff7ed");
    orb.addColorStop(0.25, "#fbbf24");
    orb.addColorStop(1, "#c2410c");

    ctx.fillStyle = orb;

    ctx.beginPath();
    ctx.arc(
      p.pos.x,
      p.pos.y,
      p.radius * pulse,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = "#fed7aa";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(
      p.pos.x,
      p.pos.y,
      p.radius * pulse + 5,
      frame * 0.08,
      frame * 0.08 + Math.PI * 1.5
    );
    ctx.stroke();
  }

  // ── Laser ─────────────────────────────────────────────────────────
  else if (p.type === "laser") {
    const len =
      Math.abs(p.vel.x) * 3;

    const grad =
      ctx.createLinearGradient(
        p.pos.x - len,
        p.pos.y,
        p.pos.x + len,
        p.pos.y
      );

    grad.addColorStop(
      0,
      "transparent"
    );

    grad.addColorStop(
      0.5,
      p.color
    );

    grad.addColorStop(
      1,
      "transparent"
    );

    ctx.fillStyle = grad;

    ctx.fillRect(
      p.pos.x - len / 2,
      p.pos.y - p.radius,
      len,
      p.radius * 2
    );
  }

  // ── Fire ──────────────────────────────────────────────────────────
  else if (p.type === "fire") {
    const scale =
      0.8 +
      Math.sin(frame * 0.4) *
        0.2;

    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.9;

    ctx.beginPath();

    ctx.ellipse(
      p.pos.x,
      p.pos.y,
      p.radius * scale,
      p.radius * 1.5 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.globalAlpha = 0.7;

    ctx.beginPath();

    ctx.ellipse(
      p.pos.x,
      p.pos.y,
      p.radius * 0.5,
      p.radius * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  // ── Ice ───────────────────────────────────────────────────────────
  else if (p.type === "ice") {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;

    for (let i = 0; i < 6; i++) {
      const angle =
        (i / 6) *
          Math.PI *
          2 +
        frame * 0.05;

      ctx.beginPath();

      ctx.moveTo(
        p.pos.x,
        p.pos.y
      );

      ctx.lineTo(
        p.pos.x +
          Math.cos(angle) *
            p.radius *
            1.4,
        p.pos.y +
          Math.sin(angle) *
            p.radius *
            1.4
      );

      ctx.stroke();
    }

    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.6;

    ctx.beginPath();

    ctx.arc(
      p.pos.x,
      p.pos.y,
      p.radius * 0.7,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  // ── Sand ──────────────────────────────────────────────────────────
  else if (p.type === "sand") {
    ctx.fillStyle = p.color;

    for (let i = 0; i < 4; i++) {
      const ox =
        Math.sin(
          frame * 0.3 + i
        ) * 3;

      const oy =
        Math.cos(
          frame * 0.3 + i
        ) * 3;

      ctx.globalAlpha =
        0.7 - i * 0.1;

      ctx.beginPath();

      ctx.arc(
        p.pos.x + ox,
        p.pos.y + oy,
        p.radius - i * 1.5,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }
  }

  // ── Default projectile ────────────────────────────────────────────
  else {
    ctx.fillStyle = p.color;

    ctx.beginPath();

    ctx.arc(
      p.pos.x,
      p.pos.y,
      p.radius,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Bright center
    ctx.fillStyle = "#fff";
    ctx.globalAlpha = 0.6;

    ctx.beginPath();

    ctx.arc(
      p.pos.x,
      p.pos.y,
      p.radius * 0.4,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.restore();

  // ── HIVE MIND PROJECTILE DEBUG LABELS ───────────────────────────
  // This is intentionally color-keyed for the temporary debug build.
  let hiveDebugLabel: string | null = null;
  let hiveDebugColor = "#ffffff";

  if (p.color === "#00ffff") {
    hiveDebugLabel = "HIVE ORB";
    hiveDebugColor = "#00ffff";
  }
  else if (
    p.color === "#ff7a00" &&
    p.minionHp !== undefined
  ) {
    hiveDebugLabel = "HIVE MINION";
    hiveDebugColor = "#ffb000";
  }
  else if (p.color === "#39ff14") {
    hiveDebugLabel = "MOUTH BURST";
    hiveDebugColor = "#39ff14";
  }

  if (hiveDebugLabel) {
    ctx.save();

    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    // Black plate behind the text so it stays readable.
    const labelWidth =
      ctx.measureText(hiveDebugLabel).width + 8;

    const labelY =
      p.pos.y -
      p.radius -
      10;

    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(
      p.pos.x - labelWidth / 2,
      labelY - 12,
      labelWidth,
      14
    );

    ctx.fillStyle = hiveDebugColor;
    ctx.shadowColor = "#000000";
    ctx.shadowBlur = 3;

    ctx.fillText(
      hiveDebugLabel,
      p.pos.x,
      labelY
    );

    ctx.restore();
  }
}

export function drawHellGateBackground(ctx: CanvasRenderingContext2D, frame: number) {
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

export function drawHellThroneBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const centerX = CANVAS_W / 2;

  // ── Dark castle chamber ─────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#090202");
  bg.addColorStop(0.55, "#1b0505");
  bg.addColorStop(1, "#080101");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Red glow behind throne
  const throneGlow = ctx.createRadialGradient(
    centerX,
    FLOOR_Y - 150,
    20,
    centerX,
    FLOOR_Y - 150,
    320
  );

  throneGlow.addColorStop(0, "rgba(220,38,38,0.28)");
  throneGlow.addColorStop(0.5, "rgba(127,29,29,0.12)");
  throneGlow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = throneGlow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Castle stone walls ──────────────────────────────────────────────
  ctx.strokeStyle = "rgba(120,40,40,0.25)";
  ctx.lineWidth = 2;

  for (let y = 30; y < FLOOR_Y; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();

    const offset = Math.floor(y / 42) % 2 === 0 ? 0 : 50;

    for (let x = offset; x < CANVAS_W; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 42);
      ctx.stroke();
    }
  }

  // ── Giant castle pillars ────────────────────────────────────────────
  const pillars = [90, 220, CANVAS_W - 260, CANVAS_W - 130];

  for (const x of pillars) {
    const pillar = ctx.createLinearGradient(x, 0, x + 50, 0);

    pillar.addColorStop(0, "#100404");
    pillar.addColorStop(0.5, "#321010");
    pillar.addColorStop(1, "#100404");

    ctx.fillStyle = pillar;
    ctx.fillRect(x, 0, 50, FLOOR_Y);

    ctx.fillStyle = "#461414";
    ctx.fillRect(x - 7, 0, 64, 18);
    ctx.fillRect(x - 7, FLOOR_Y - 20, 64, 20);
  }

  // ── Throne stairs / platform ────────────────────────────────────────
  ctx.fillStyle = "#270909";

  ctx.fillRect(centerX - 125, FLOOR_Y - 18, 250, 18);
  ctx.fillRect(centerX - 100, FLOOR_Y - 36, 200, 18);
  ctx.fillRect(centerX - 78, FLOOR_Y - 54, 156, 18);

  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 2;

  ctx.strokeRect(centerX - 125, FLOOR_Y - 18, 250, 18);
  ctx.strokeRect(centerX - 100, FLOOR_Y - 36, 200, 18);
  ctx.strokeRect(centerX - 78, FLOOR_Y - 54, 156, 18);

  // ── Satan's throne ──────────────────────────────────────────────────
  const throneTop = FLOOR_Y - 230;

  const throne = ctx.createLinearGradient(
    centerX,
    throneTop,
    centerX,
    FLOOR_Y - 50
  );

  throne.addColorStop(0, "#340808");
  throne.addColorStop(0.55, "#641010");
  throne.addColorStop(1, "#270505");

  ctx.fillStyle = throne;

  // Main throne back
  ctx.beginPath();
  ctx.moveTo(centerX - 58, FLOOR_Y - 54);
  ctx.lineTo(centerX - 58, throneTop + 58);
  ctx.lineTo(centerX - 34, throneTop + 20);
  ctx.lineTo(centerX - 15, throneTop + 40);
  ctx.lineTo(centerX, throneTop);
  ctx.lineTo(centerX + 15, throneTop + 40);
  ctx.lineTo(centerX + 34, throneTop + 20);
  ctx.lineTo(centerX + 58, throneTop + 58);
  ctx.lineTo(centerX + 58, FLOOR_Y - 54);
  ctx.closePath();
  ctx.fill();

  // Throne outline
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 4;
  ctx.shadowColor = "#ef4444";
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Throne seat
  ctx.fillStyle = "#7f1d1d";
  ctx.fillRect(centerX - 45, FLOOR_Y - 92, 90, 22);

  // Arm rests
  ctx.fillStyle = "#491010";
  ctx.fillRect(centerX - 70, FLOOR_Y - 105, 20, 44);
  ctx.fillRect(centerX + 50, FLOOR_Y - 105, 20, 44);

  // Armrest spikes
  ctx.fillStyle = "#180404";

  ctx.beginPath();
  ctx.moveTo(centerX - 70, FLOOR_Y - 105);
  ctx.lineTo(centerX - 60, FLOOR_Y - 130);
  ctx.lineTo(centerX - 50, FLOOR_Y - 105);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(centerX + 50, FLOOR_Y - 105);
  ctx.lineTo(centerX + 60, FLOOR_Y - 130);
  ctx.lineTo(centerX + 70, FLOOR_Y - 105);
  ctx.fill();

  // ── Hellfire torches ────────────────────────────────────────────────
  const drawHellTorch = (x: number, y: number) => {
    const flicker =
      1 + Math.sin(frame * 0.18 + x * 0.01) * 0.12;

    // Torch pole
    ctx.fillStyle = "#403030";
    ctx.fillRect(x - 4, y, 8, 42);

    // Torch bowl
    ctx.fillStyle = "#641010";
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.lineTo(x + 7, y + 10);
    ctx.lineTo(x - 7, y + 10);
    ctx.closePath();
    ctx.fill();

    ctx.save();

    ctx.shadowColor = "#ff4500";
    ctx.shadowBlur = 22;

    // Outer red flame
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(x, y - 42 * flicker);
    ctx.quadraticCurveTo(x - 19, y - 14, x, y);
    ctx.quadraticCurveTo(x + 19, y - 14, x, y - 42 * flicker);
    ctx.fill();

    // Orange middle
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(x, y - 31 * flicker);
    ctx.quadraticCurveTo(x - 12, y - 10, x, y);
    ctx.quadraticCurveTo(x + 12, y - 10, x, y - 31 * flicker);
    ctx.fill();

    // Yellow center
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(x, y - 18 * flicker);
    ctx.quadraticCurveTo(x - 6, y - 6, x, y);
    ctx.quadraticCurveTo(x + 6, y - 6, x, y - 18 * flicker);
    ctx.fill();

    ctx.restore();
  };

  drawHellTorch(centerX - 175, FLOOR_Y - 120);
  drawHellTorch(centerX + 175, FLOOR_Y - 120);
  drawHellTorch(150, FLOOR_Y - 155);
  drawHellTorch(CANVAS_W - 150, FLOOR_Y - 155);

  // ── Hanging chains ──────────────────────────────────────────────────
  ctx.strokeStyle = "#44403c";
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.6;

  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 250;

    ctx.beginPath();

    for (let j = 0; j < 14; j++) {
      const y = j * 14;
      const sway = Math.sin(frame * 0.025 + j * 0.5 + i) * 4;

      if (j === 0) {
        ctx.moveTo(x + sway, y);
      } else {
        ctx.lineTo(x + sway, y);
      }
    }

    ctx.stroke();
  }

  ctx.globalAlpha = 1;

  // ── Floating hell embers ────────────────────────────────────────────
  for (let i = 0; i < 35; i++) {
    const x =
      (i * 79 + Math.sin(frame * 0.03 + i) * 22) %
      CANVAS_W;

    const y =
      FLOOR_Y -
      ((i * 53 + frame * (0.6 + (i % 3) * 0.15)) %
        (FLOOR_Y - 40));

    ctx.fillStyle =
      i % 3 === 0
        ? "#fde047"
        : i % 3 === 1
        ? "#f97316"
        : "#dc2626";

    ctx.shadowColor = "#f97316";
    ctx.shadowBlur = 7;

    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;

  // ── Castle floor ────────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(
    0,
    FLOOR_Y,
    0,
    CANVAS_H
  );

  floor.addColorStop(0, "#2b0b0b");
  floor.addColorStop(0.3, "#160505");
  floor.addColorStop(1, "#080202");

  ctx.fillStyle = floor;
  ctx.fillRect(
    0,
    FLOOR_Y,
    CANVAS_W,
    CANVAS_H - FLOOR_Y
  );

  // Red floor edge
  ctx.fillStyle = "#991b1b";
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);
}

export function drawBlizzardPeakBackground(
  ctx: CanvasRenderingContext2D,
  frame: number,
  phase2: boolean = false
) {
  // ── Frozen sky ─────────────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#b9d8f7");
  sky.addColorStop(0.35, "#7fb5e8");
  sky.addColorStop(0.7, "#345f93");
  sky.addColorStop(1, "#0b1e36");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Cold mist glow
  const mist = ctx.createRadialGradient(
    CANVAS_W / 2,
    FLOOR_Y - 140,
    20,
    CANVAS_W / 2,
    FLOOR_Y - 140,
    360
  );
  mist.addColorStop(0, "rgba(255,255,255,0.18)");
  mist.addColorStop(0.5, "rgba(186,230,253,0.10)");
  mist.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Distant mountains ──────────────────────────────────────────────
  ctx.fillStyle = "#17365d";
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 120);
  ctx.lineTo(120, FLOOR_Y - 220);
  ctx.lineTo(240, FLOOR_Y - 130);
  ctx.lineTo(370, FLOOR_Y - 250);
  ctx.lineTo(520, FLOOR_Y - 140);
  ctx.lineTo(690, FLOOR_Y - 235);
  ctx.lineTo(860, FLOOR_Y - 120);
  ctx.lineTo(1000, FLOOR_Y - 210);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 120);
  ctx.lineTo(CANVAS_W, FLOOR_Y);
  ctx.lineTo(0, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // Snowcaps on distant mountains
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.beginPath();
  ctx.moveTo(88, FLOOR_Y - 190);
  ctx.lineTo(120, FLOOR_Y - 220);
  ctx.lineTo(150, FLOOR_Y - 196);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(338, FLOOR_Y - 214);
  ctx.lineTo(370, FLOOR_Y - 250);
  ctx.lineTo(405, FLOOR_Y - 220);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(662, FLOOR_Y - 203);
  ctx.lineTo(690, FLOOR_Y - 235);
  ctx.lineTo(720, FLOOR_Y - 210);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(972, FLOOR_Y - 182);
  ctx.lineTo(1000, FLOOR_Y - 210);
  ctx.lineTo(1032, FLOOR_Y - 188);
  ctx.closePath();
  ctx.fill();

  // ── Near cliffs / mountain top walls ───────────────────────────────
  const cliffGrad = ctx.createLinearGradient(0, FLOOR_Y - 120, 0, FLOOR_Y);
  cliffGrad.addColorStop(0, "#465d78");
  cliffGrad.addColorStop(0.4, "#2c3f57");
  cliffGrad.addColorStop(1, "#162434");

  ctx.fillStyle = cliffGrad;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 10);
  ctx.lineTo(0, FLOOR_Y - 90);
  ctx.lineTo(70, FLOOR_Y - 115);
  ctx.lineTo(140, FLOOR_Y - 70);
  ctx.lineTo(220, FLOOR_Y - 108);
  ctx.lineTo(300, FLOOR_Y - 72);
  ctx.lineTo(410, FLOOR_Y - 118);
  ctx.lineTo(520, FLOOR_Y - 78);
  ctx.lineTo(640, FLOOR_Y - 120);
  ctx.lineTo(780, FLOOR_Y - 68);
  ctx.lineTo(910, FLOOR_Y - 112);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 82);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 10);
  ctx.closePath();
  ctx.fill();

  // Snow line on the cliff edge
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 90);
  ctx.lineTo(70, FLOOR_Y - 115);
  ctx.lineTo(140, FLOOR_Y - 70);
  ctx.lineTo(220, FLOOR_Y - 108);
  ctx.lineTo(300, FLOOR_Y - 72);
  ctx.lineTo(410, FLOOR_Y - 118);
  ctx.lineTo(520, FLOOR_Y - 78);
  ctx.lineTo(640, FLOOR_Y - 120);
  ctx.lineTo(780, FLOOR_Y - 68);
  ctx.lineTo(910, FLOOR_Y - 112);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 82);
  ctx.stroke();

  // Ice spikes in background
  ctx.fillStyle = "rgba(186,230,253,0.65)";
  for (let i = 0; i < 8; i++) {
    const x = 40 + i * 130;
    const h = 30 + (i % 3) * 20;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y - 10);
    ctx.lineTo(x + 10, FLOOR_Y - h);
    ctx.lineTo(x + 20, FLOOR_Y - 10);
    ctx.closePath();
    ctx.fill();
  }

 // ── Blizzard snow particles ────────────────────────────────────────
ctx.save();

// Phase 2 has WAY more snow
const snowCount = phase2 ? 220 : 120;
const windSpeed = phase2 ? 11 : 6;

for (let i = 0; i < snowCount; i++) {
  const speed = 1 + (i % 4) * 0.6;

  const x =
    ((i * 91 + frame * windSpeed * speed) %
      (CANVAS_W + 180)) -
    90;

  const y =
    ((i * 57 + frame * (phase2 ? 4.5 : 2.8) * speed) %
      (FLOOR_Y + 40));

  const drift =
    Math.sin(frame * 0.04 + i) *
    (phase2 ? 30 : 18);

  const size =
    phase2
      ? 1.5 + (i % 4)
      : 1 + (i % 3);

  ctx.globalAlpha =
    phase2
      ? 0.45 + (i % 4) * 0.12
      : 0.35 + (i % 4) * 0.12;

  ctx.fillStyle = "#ffffff";

  ctx.beginPath();
  ctx.arc(
    x - drift,
    y,
    size,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

ctx.restore();

// ── Fast foreground wind streaks ──────────────────────────────────
ctx.save();

ctx.strokeStyle =
  phase2
    ? "rgba(255,255,255,0.52)"
    : "rgba(255,255,255,0.28)";

ctx.lineWidth = phase2 ? 3 : 2;

const streakCount = phase2 ? 55 : 26;

for (let i = 0; i < streakCount; i++) {
  const x =
    (i * 47 + frame * (phase2 ? 17 : 10)) %
    (CANVAS_W + 120);

  const y =
    (i * 29 + frame * (phase2 ? 5 : 3.2)) %
    FLOOR_Y;

  ctx.beginPath();

  ctx.moveTo(x, y);

  ctx.lineTo(
    x - (phase2 ? 34 : 16),
    y + (phase2 ? 13 : 8)
  );

  ctx.stroke();
}

ctx.restore();

// ── Phase 2 whiteout fog ──────────────────────────────────────────
if (phase2) {
  const whiteoutPulse =
    0.07 +
    Math.sin(frame * 0.035) * 0.025;

  ctx.fillStyle =
    `rgba(230,245,255,${whiteoutPulse})`;

  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    FLOOR_Y
  );
}
  // ── Frozen floor / summit ──────────────────────────────────────────
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, "#cfefff");
  floor.addColorStop(0.18, "#a8d5f2");
  floor.addColorStop(0.55, "#6b9fcf");
  floor.addColorStop(1, "#2d5075");

  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // Snowy ridge at the top of floor
  ctx.fillStyle = "#eff8ff";
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  for (let x = 0; x <= CANVAS_W; x += 24) {
    const y = FLOOR_Y + Math.sin(x * 0.045) * 4;
    if (x === 0) ctx.lineTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineTo(CANVAS_W, FLOOR_Y + 14);
  ctx.lineTo(0, FLOOR_Y + 14);
  ctx.closePath();
  ctx.fill();

  // Ice cracks
  ctx.strokeStyle = "rgba(186,230,253,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const sx = 70 + i * 135;
    const sy = FLOOR_Y + 18 + (i % 3) * 8;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 18, sy + 8);
    ctx.lineTo(sx + 34, sy + 4);
    ctx.lineTo(sx + 50, sy + 14);
    ctx.stroke();
  }
}

export function drawCrystalCavernBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
 const centerX = CANVAS_W / 2;
 const centerY = CANVAS_H / 3.5;
  const pulse = 1 + Math.sin(frame * 0.06) * 0.08;

  // ── Dark icy cavern background ─────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#08121f");
  bg.addColorStop(0.45, "#10243a");
  bg.addColorStop(1, "#06101a");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Cold blue glow
  const caveGlow = ctx.createRadialGradient(
    centerX,
    centerY - 40,
    30,
    centerX,
    centerY - 40,
    360
  );
  caveGlow.addColorStop(0, "rgba(125,211,252,0.18)");
  caveGlow.addColorStop(0.5, "rgba(59,130,246,0.09)");
  caveGlow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = caveGlow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Jagged cave ceiling ────────────────────────────────────────────
  ctx.fillStyle = "#0b1724";
  ctx.beginPath();
  ctx.moveTo(0, 0);

  for (let x = 0; x <= CANVAS_W; x += 60) {
    const y =
      25 +
      Math.sin(x * 0.04) * 18 +
      (x % 120 === 0 ? 26 : 0);
    ctx.lineTo(x, y);
  }

  ctx.lineTo(CANVAS_W, 0);
  ctx.closePath();
  ctx.fill();

  // ── Cave walls / inner mountain shape ──────────────────────────────
  ctx.fillStyle = "#132235";
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(0, 110);
  ctx.lineTo(120, 170);
  ctx.lineTo(190, 140);
  ctx.lineTo(260, 210);
  ctx.lineTo(360, 155);
  ctx.lineTo(470, 235);
  ctx.lineTo(560, 145);
  ctx.lineTo(670, 215);
  ctx.lineTo(790, 150);
  ctx.lineTo(900, 210);
  ctx.lineTo(CANVAS_W, 150);
  ctx.lineTo(CANVAS_W, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // ── Crystal heart in center ────────────────────────────────────────
  ctx.save();

  const heartGlow = ctx.createRadialGradient(
    centerX,
    centerY,
    10,
    centerX,
    centerY,
    120 * pulse
  );
  heartGlow.addColorStop(0, "rgba(255,255,255,0.9)");
  heartGlow.addColorStop(0.2, "rgba(147,197,253,0.65)");
  heartGlow.addColorStop(0.55, "rgba(59,130,246,0.26)");
  heartGlow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = heartGlow;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 110 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(centerX, centerY);
  ctx.scale(1.15, 1.15);

  // heart body
  ctx.shadowColor = "#7dd3fc";
  ctx.shadowBlur = 24;

  const heartGrad = ctx.createLinearGradient(0, -40, 0, 55);
  heartGrad.addColorStop(0, "#e0f2fe");
  heartGrad.addColorStop(0.35, "#93c5fd");
  heartGrad.addColorStop(0.7, "#60a5fa");
  heartGrad.addColorStop(1, "#2563eb");

  ctx.fillStyle = heartGrad;
  ctx.beginPath();
  ctx.moveTo(0, 46);
  ctx.bezierCurveTo(-52, 8, -64, -22, -34, -42);
  ctx.bezierCurveTo(-12, -58, -2, -34, 0, -22);
  ctx.bezierCurveTo(2, -34, 12, -58, 34, -42);
  ctx.bezierCurveTo(64, -22, 52, 8, 0, 46);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#dbeafe";
  ctx.lineWidth = 3;
  ctx.stroke();

  // inner shine
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.bezierCurveTo(-25, -25, -25, -38, -10, -40);
  ctx.bezierCurveTo(-2, -40, 2, -28, 4, -16);
  ctx.bezierCurveTo(0, -10, -2, -4, -8, -10);
  ctx.fill();

  ctx.restore();

  // ── Crystal pillars around center ──────────────────────────────────
  const drawCrystal = (
    x: number,
    y: number,
    h: number,
    w: number,
    color1: string,
    color2: string
  ) => {
    const grad = ctx.createLinearGradient(x, y - h, x, y);
    grad.addColorStop(0, color1);
    grad.addColorStop(1, color2);

    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(255,255,255,0.20)";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = color1;
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x + w * 0.55, y - h * 0.35);
    ctx.lineTo(x + w * 0.35, y);
    ctx.lineTo(x - w * 0.35, y);
    ctx.lineTo(x - w * 0.55, y - h * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
  };

  const crystals = [
    { x: 145, y: FLOOR_Y, h: 80, w: 26 },
    { x: 245, y: FLOOR_Y, h: 58, w: 20 },
    { x: 355, y: FLOOR_Y, h: 68, w: 22 },
    { x: 645, y: FLOOR_Y, h: 70, w: 22 },
    { x: 760, y: FLOOR_Y, h: 92, w: 28 },
    { x: 860, y: FLOOR_Y, h: 60, w: 19 },
    { x: 440, y: FLOOR_Y, h: 50, w: 18 },
    { x: 560, y: FLOOR_Y, h: 50, w: 18 },
  ];

  for (const c of crystals) {
    drawCrystal(
      c.x,
      c.y,
      c.h,
      c.w,
      "#93c5fd",
      "#1d4ed8"
    );
  }

  // ── Icicles from the ceiling ───────────────────────────────────────
  ctx.fillStyle = "rgba(191,219,254,0.70)";
  for (let i = 0; i < 14; i++) {
    const x = 35 + i * 72;
    const h = 16 + (i % 4) * 18;

    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x + 7, 18 + h);
    ctx.lineTo(x + 14, 18);
    ctx.closePath();
    ctx.fill();
  }

  // ── Frozen mist particles ──────────────────────────────────────────
  ctx.save();
  for (let i = 0; i < 48; i++) {
    const x = (i * 91 + frame * 0.6) % CANVAS_W;
    const y = ((i * 57 + frame * 0.35) % (FLOOR_Y - 10));
    const r = 1 + (i % 3);

    ctx.globalAlpha = 0.12 + (i % 4) * 0.06;
    ctx.fillStyle = "#dbeafe";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Icy floor ──────────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, "#cfefff");
  floor.addColorStop(0.18, "#93c5fd");
  floor.addColorStop(0.55, "#3b82f6");
  floor.addColorStop(1, "#163253");

  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // icy shine on top edge
  ctx.fillStyle = "#eff6ff";
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 4);
  ctx.globalAlpha = 1;

  // floor cracks
  ctx.strokeStyle = "rgba(219,234,254,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const sx = 80 + i * 150;
    const sy = FLOOR_Y + 16 + (i % 2) * 10;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 20, sy + 8);
    ctx.lineTo(sx + 36, sy + 5);
    ctx.lineTo(sx + 54, sy + 15);
    ctx.stroke();
  }
}

export function drawAstralHaloBackground(
  ctx: CanvasRenderingContext2D,
  frame: number,
  phase2: boolean = false
) {
 const cx = CANVAS_W / 2;
 const cy = CANVAS_H / 2;

 const pulse =
  phase2
    ? 1 + Math.sin(frame * 0.08) * 0.22
    : 0.88 + Math.sin(frame * 0.04) * 0.12;
  // ── Deep cosmic sky ───────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, "#04050d");
  sky.addColorStop(0.35, "#0a1023");
  sky.addColorStop(0.7, "#151838");
  sky.addColorStop(1, "#090b17");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // soft nebula haze
  const haze = ctx.createRadialGradient(
    cx,
    cy - 80,
    30,
    cx,
    cy - 80,
    500
  );
  haze.addColorStop(0, "rgba(180,170,255,0.10)");
  haze.addColorStop(0.4, "rgba(120,140,255,0.08)");
  haze.addColorStop(0.75, "rgba(90,110,210,0.04)");
  haze.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Star field ────────────────────────────────────────────────────
  ctx.save();
  for (let i = 0; i < (phase2 ? 170 : 120); i++) {
    const x = (i * 137) % CANVAS_W;
    const y = (i * 89) % (FLOOR_Y + 40);
    const r = 0.8 + (i % 3) * 0.6;
    const a =
  phase2
    ? 0.5 + Math.sin(frame * 0.06 + i) * 0.22
    : 0.35 + Math.sin(frame * 0.03 + i) * 0.18;

    ctx.globalAlpha = Math.max(0.08, a);
    ctx.fillStyle = i % 7 === 0 ? "#fff7d6" : "#dbeafe";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ── Shooting stars ────────────────────────────────────────────────
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const sx =
   120 +
   i * 180 +
   ((frame * (phase2 ? 10 : 5) + i * 33) % 90);
    const sy = 60 + i * 55;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 55, sy + 28);
    ctx.stroke();
  }
  ctx.restore();

  // ── Planets ───────────────────────────────────────────────────────
  const drawPlanet = (x: number, y: number, r: number, c1: string, c2: string) => {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  drawPlanet(CANVAS_W - 165, 120, 42, "#7dd3fc", "#1e3a8a");
  drawPlanet(CANVAS_W - 115, 145, 16, "#a5b4fc", "#312e81");

  // ── Spiral galaxies ───────────────────────────────────────────────
  const drawGalaxy = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  spinOffset: number
) => {
  ctx.save();
  ctx.translate(x, y);

  const spin =
    rot +
    frame * (phase2 ? 0.01 : 0.003) +
    spinOffset;

  ctx.rotate(spin);

    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, rx);
    g.addColorStop(0, "rgba(255,245,220,0.95)");
    g.addColorStop(0.12, "rgba(255,220,160,0.72)");
    g.addColorStop(0.34, "rgba(180,180,255,0.30)");
    g.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(220,220,255,0.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * (1 - i * 0.14), ry * (1 - i * 0.14), i * 0.18, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

drawGalaxy(cx - 120, FLOOR_Y - 115, 120, 36, -0.2, 0);
drawGalaxy(cx + 210, FLOOR_Y - 145, 90, 30, -0.45, 0.6);
drawGalaxy(160, FLOOR_Y - 150, 70, 22, -0.25, 1.2);

  // ── Floating ruins / dark pillars ────────────────────────────────
  const drawSpire = (x: number, y: number, h: number, w: number, flip: number = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);

    const grad = ctx.createLinearGradient(0, -h, 0, h);
    grad.addColorStop(0, "#16161c");
    grad.addColorStop(0.5, "#26242d");
    grad.addColorStop(1, "#09090c");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.35, -h * 0.4);
    ctx.lineTo(w * 0.28, h * 0.2);
    ctx.lineTo(w * 0.12, h);
    ctx.lineTo(-w * 0.12, h);
    ctx.lineTo(-w * 0.28, h * 0.2);
    ctx.lineTo(-w * 0.35, -h * 0.4);
    ctx.closePath();
    ctx.fill();

    // rune ring
    ctx.strokeStyle = "rgba(255,220,140,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -h * 0.15, w * 0.22, 0, Math.PI * 2);
    ctx.stroke();

    // small floating fragments
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 4; i++) {
      const fx = -w * 0.5 + i * (w * 0.33);
      const fy = -h * 0.1 + Math.sin(frame * 0.03 + i + x) * 8;

      ctx.fillStyle = "#13131a";
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 10, fy + 6);
      ctx.lineTo(fx + 4, fy + 16);
      ctx.lineTo(fx - 6, fy + 10);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  };

  drawSpire(95, FLOOR_Y - 70, 160, 52);
  drawSpire(220, FLOOR_Y - 35, 95, 36);
  drawSpire(320, FLOOR_Y - 52, 120, 42);
  drawSpire(CANVAS_W - 95, FLOOR_Y - 70, 160, 52, -1);
  drawSpire(CANVAS_W - 220, FLOOR_Y - 35, 95, 36, -1);
  drawSpire(CANVAS_W - 320, FLOOR_Y - 52, 120, 42, -1);
  drawSpire(cx - 35, FLOOR_Y - 150, 85, 28);
  drawSpire(cx + 65, FLOOR_Y - 135, 70, 24);

  // ── Giant halo at top ─────────────────────────────────────────────
 ctx.save();
 ctx.shadowColor = phase2 ? "#fff4c7" : "#ffe7a3";
 ctx.shadowBlur = (phase2 ? 42 : 24) * pulse;

 ctx.strokeStyle = phase2 ? "#fff3c4" : "#ffe8b0";
 ctx.lineWidth = phase2 ? 13 : 10;
  ctx.beginPath();
  ctx.ellipse(cx, 92, 255, 58, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = phase2 ? 5 : 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, 92, 282, 66, 0, 0, Math.PI * 2);
  ctx.stroke();

  // inner small ring
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx + 8, 58, 35, 12, 0, 0, Math.PI * 2);
  ctx.stroke();

  // vertical star beam
  ctx.fillStyle =
  `rgba(255,234,170,${(phase2 ? 0.58 : 0.34) * pulse})`;

ctx.fillRect(
  cx - (phase2 ? 3 : 2),
  65,
  phase2 ? 6 : 4,
  FLOOR_Y - 120
);

  // draping light from halo
  for (let i = -3; i <= 3; i++) {
    const lx = cx + i * 62;
    const lg = ctx.createLinearGradient(lx, 112, lx, FLOOR_Y - 20);
    lg.addColorStop(
  0,
  phase2
    ? "rgba(255,240,190,0.68)"
    : "rgba(255,240,190,0.40)"
);

lg.addColorStop(
  0.3,
  phase2
    ? "rgba(255,240,190,0.28)"
    : "rgba(255,240,190,0.14)"
);
    lg.addColorStop(1, "rgba(255,240,190,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 4, 112, 8, FLOOR_Y - 132);
  }

  // star points hanging from ring
  const drawStarPoint = (x: number, y: number, s: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s * 0.28, y - s * 0.28);
    ctx.lineTo(x + s, y);
    ctx.lineTo(x + s * 0.28, y + s * 0.28);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s * 0.28, y + s * 0.28);
    ctx.lineTo(x - s, y);
    ctx.lineTo(x - s * 0.28, y - s * 0.28);
    ctx.closePath();
    ctx.fill();
  };

  ctx.fillStyle = "#fff2bf";
  drawStarPoint(cx, 142, 14);
  drawStarPoint(cx - 150, 74, 8);
  drawStarPoint(cx + 150, 74, 8);
  drawStarPoint(cx - 240, 92, 6);
  drawStarPoint(cx + 240, 92, 6);

  ctx.restore();

  // ── Central distant glow ──────────────────────────────────────────
  const horizonGlow = ctx.createRadialGradient(
  cx,
  FLOOR_Y - 10,
  10,
  cx,
  FLOOR_Y - 10,
  phase2 ? 220 : 160
);

horizonGlow.addColorStop(
  0,
  phase2
    ? "rgba(255,245,210,1)"
    : "rgba(255,240,190,0.90)"
);

horizonGlow.addColorStop(
  0.25,
  phase2
    ? "rgba(255,220,150,0.52)"
    : "rgba(255,220,150,0.35)"
);
  horizonGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = horizonGlow;
  ctx.beginPath();
  ctx.arc(cx, FLOOR_Y - 10, 140, 0, Math.PI * 2);
  ctx.fill();

  // ── Grand circular platform ───────────────────────────────────────
  const platCenterY = FLOOR_Y + 62;
  const platRx = 365;
  const platRy = 82;

  // platform body
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y - 8, 0, CANVAS_H);
  floorGrad.addColorStop(0, "#2a2730");
  floorGrad.addColorStop(0.35, "#17151c");
  floorGrad.addColorStop(1, "#090a0f");
  ctx.fillStyle = floorGrad;

  ctx.beginPath();
  ctx.ellipse(cx, platCenterY, platRx, platRy, 0, 0, Math.PI * 2);
  ctx.fill();

  // underside cliff shards
  ctx.fillStyle = "#111116";
  for (let i = 0; i < 18; i++) {
    const px = cx - platRx + 35 + i * 40;
    const py = FLOOR_Y + 95 + (i % 3) * 5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + 10, py + 35 + (i % 4) * 8);
    ctx.lineTo(px + 24, py + 8);
    ctx.closePath();
    ctx.fill();
  }

  // glowing gold circles
  ctx.save();
  ctx.strokeStyle = "#d8b56a";
  ctx.shadowColor = "#ffe0a0";
  ctx.shadowBlur = 10;

  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, platCenterY, 300, 60, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, platCenterY, 225, 44, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, platCenterY, 110, 22, 0, 0, Math.PI * 2);
  ctx.stroke();

  // center vertical line
  ctx.beginPath();
  ctx.moveTo(cx, FLOOR_Y - 8);
  ctx.lineTo(cx, CANVAS_H - 10);
  ctx.stroke();

  // cross-line
  ctx.beginPath();
  ctx.moveTo(cx - 180, platCenterY);
  ctx.lineTo(cx + 180, platCenterY);
  ctx.stroke();

  // diagonal guide lines
  ctx.beginPath();
  ctx.moveTo(cx - 118, platCenterY - 36);
  ctx.lineTo(cx + 118, platCenterY + 36);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 118, platCenterY - 36);
  ctx.lineTo(cx - 118, platCenterY + 36);
  ctx.stroke();

  // center star sigil
  ctx.fillStyle = "#ffe8b0";
  drawStarPoint(cx, platCenterY, 12);

  // outer platform rim
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(cx, platCenterY, 360, 78, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // four small edge pylons
  const edgePts = [
    { x: cx - 250, y: FLOOR_Y + 12 },
    { x: cx - 90, y: FLOOR_Y + 2 },
    { x: cx + 90, y: FLOOR_Y + 2 },
    { x: cx + 250, y: FLOOR_Y + 12 },
  ];

  for (const p of edgePts) {
    ctx.fillStyle = "#1d1c23";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 24);
    ctx.lineTo(p.x + 12, p.y);
    ctx.lineTo(p.x, p.y + 18);
    ctx.lineTo(p.x - 12, p.y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#d8b56a";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffe8b0";
    ctx.beginPath();
    ctx.arc(p.x, p.y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }

if (phase2) {
  const aura = ctx.createRadialGradient(
    cx,
    FLOOR_Y - 40,
    40,
    cx,
    FLOOR_Y - 40,
    420
  );

  aura.addColorStop(0, "rgba(255,245,210,0.10)");
  aura.addColorStop(0.45, "rgba(180,160,255,0.08)");
  aura.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}
  // mist below platform
  const mist = ctx.createLinearGradient(0, FLOOR_Y + 55, 0, CANVAS_H);
  mist.addColorStop(0, "rgba(220,225,255,0.16)");
  mist.addColorStop(1, "rgba(220,225,255,0)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, FLOOR_Y + 55, CANVAS_W, CANVAS_H - FLOOR_Y - 55);
}

export function drawObliteratorTempleBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;

  const backY = 92;
  const floorTop = FLOOR_Y - 145;

  const pulse =
    0.78 +
    Math.sin(frame * 0.055) * 0.22;

  // ═══════════════════════════════════════════════════════════════
  // DARK BACKGROUND DEPTH
  // ═══════════════════════════════════════════════════════════════

  const bg =
    ctx.createLinearGradient(
      0,
      0,
      0,
      CANVAS_H
    );

  bg.addColorStop(
    0,
    "#07130f"
  );

  bg.addColorStop(
    0.5,
    "#101b14"
  );

  bg.addColorStop(
    1,
    "#050807"
  );

  ctx.fillStyle = bg;

  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    CANVAS_H
  );


  // ═══════════════════════════════════════════════════════════════
  // REAR TEMPLE WALL
  // ═══════════════════════════════════════════════════════════════

  const wall =
    ctx.createLinearGradient(
      0,
      backY,
      0,
      floorTop
    );

  wall.addColorStop(
    0,
    "#a09d66"
  );

  wall.addColorStop(
    0.55,
    "#777a48"
  );

  wall.addColorStop(
    1,
    "#565c38"
  );

  ctx.fillStyle = wall;

  ctx.fillRect(
    0,
    backY,
    CANVAS_W,
    floorTop - backY
  );


  // ═══════════════════════════════════════════════════════════════
  // STONE BLOCK PATTERN
  // ═══════════════════════════════════════════════════════════════

  ctx.save();

  ctx.globalAlpha = 0.22;

  ctx.strokeStyle =
    "#252f22";

  ctx.lineWidth = 1;

  for (
    let y = backY + 16;
    y < floorTop;
    y += 18
  ) {
    ctx.beginPath();

    ctx.moveTo(
      0,
      y
    );

    ctx.lineTo(
      CANVAS_W,
      y
    );

    ctx.stroke();

    const row =
      Math.floor(
        (y - backY) / 18
      );

    for (
      let x =
        (row % 2) * 34;

      x < CANVAS_W;

      x += 68
    ) {
      ctx.beginPath();

      ctx.moveTo(
        x,
        y - 18
      );

      ctx.lineTo(
        x,
        y
      );

      ctx.stroke();
    }
  }

  ctx.restore();


  // ═══════════════════════════════════════════════════════════════
  // TEMPLE CEILING
  // ═══════════════════════════════════════════════════════════════

  const ceiling =
    ctx.createLinearGradient(
      0,
      0,
      0,
      backY + 30
    );

  ceiling.addColorStop(
    0,
    "#777948"
  );

  ceiling.addColorStop(
    1,
    "#494e31"
  );

  ctx.fillStyle =
    ceiling;

  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    backY + 28
  );


  // ═══════════════════════════════════════════════════════════════
  // GREEN CEILING RIBS
  // ═══════════════════════════════════════════════════════════════

  ctx.save();

  ctx.strokeStyle =
    "#173a2c";

  ctx.lineWidth = 10;

  ctx.shadowColor =
    "#56a26a";

  ctx.shadowBlur = 5;

  for (
    let i = 0;
    i < 9;
    i++
  ) {
    const x =
      i *
      (CANVAS_W / 8);

    ctx.beginPath();

    ctx.moveTo(
      x,
      0
    );

    ctx.lineTo(
      cx +
        (x - cx) *
          0.36,

      backY + 60
    );

    ctx.stroke();
  }

  ctx.lineWidth = 7;

  for (
    let y = 18;
    y < backY + 55;
    y += 24
  ) {
    const t =
      y /
      (backY + 55);

    const inset =
      30 +
      t * 140;

    ctx.beginPath();

    ctx.moveTo(
      inset,
      y
    );

    ctx.lineTo(
      CANVAS_W -
        inset,
      y
    );

    ctx.stroke();
  }

  ctx.restore();


  // ═══════════════════════════════════════════════════════════════
  // HUGE SIDE TEMPLE SUPPORTS
  // ═══════════════════════════════════════════════════════════════

  for (
    const side of [-1, 1]
  ) {
    const baseX =
      side === -1
        ? 26
        : CANVAS_W - 128;


    // Dark green outer structure
    ctx.fillStyle =
      "#17372c";

    ctx.fillRect(
      baseX,
      76,
      102,
      floorTop - 40
    );


    // Stone center
    const inset =
      ctx.createLinearGradient(
        baseX,
        0,
        baseX + 90,
        0
      );

    inset.addColorStop(
      0,
      "#77764a"
    );

    inset.addColorStop(
      0.5,
      "#a6a06a"
    );

    inset.addColorStop(
      1,
      "#686b42"
    );

    ctx.fillStyle = inset;

    ctx.fillRect(
      baseX + 17,
      96,
      68,
      floorTop - 84
    );


    // Diagonal green braces
    ctx.strokeStyle =
      "#123d2e";

    ctx.lineWidth = 11;

    for (
      let j = 0;
      j < 4;
      j++
    ) {
      const y =
        112 +
        j * 58;

      ctx.beginPath();

      if (side === -1) {
        ctx.moveTo(
          baseX + 3,
          y + 36
        );

        ctx.lineTo(
          baseX + 92,
          y
        );
      } else {
        ctx.moveTo(
          baseX + 99,
          y + 36
        );

        ctx.lineTo(
          baseX + 10,
          y
        );
      }

      ctx.stroke();
    }


    // Temple lights
    for (
      let j = 0;
      j < 4;
      j++
    ) {
      const lightX =
        side === -1
          ? baseX + 88
          : baseX + 14;

      const lightY =
        118 +
        j * 60;

      ctx.save();

      ctx.fillStyle =
        "#b9f66b";

      ctx.shadowColor =
        "#84cc16";

      ctx.shadowBlur = 12;

      ctx.fillRect(
        lightX - 4,
        lightY - 4,
        8,
        8
      );

      ctx.restore();
    }
  }


  // ═══════════════════════════════════════════════════════════════
  // GIANT REAR ARCHWAYS
  // ═══════════════════════════════════════════════════════════════

  for (
    const side of [-1, 1]
  ) {
    const archX =
      cx +
      side * 245;

    ctx.save();


    // Green outer arch
    ctx.strokeStyle =
      "#16392d";

    ctx.lineWidth = 16;

    ctx.beginPath();

    ctx.arc(
      archX,
      218,
      86,
      Math.PI,
      0
    );

    ctx.lineTo(
      archX + 86,
      floorTop
    );

    ctx.stroke();


    // Stone inner arch
    ctx.strokeStyle =
      "#aaa66d";

    ctx.lineWidth = 8;

    ctx.beginPath();

    ctx.arc(
      archX,
      218,
      67,
      Math.PI,
      0
    );

    ctx.lineTo(
      archX + 67,
      floorTop
    );

    ctx.stroke();


    // Black doorway
    ctx.fillStyle =
      "#07100c";

    ctx.beginPath();

    ctx.arc(
      archX,
      222,
      43,
      Math.PI,
      0
    );

    ctx.rect(
      archX - 43,
      222,
      86,
      floorTop - 222
    );

    ctx.fill();


    // Green glow inside doorway
    const portal =
      ctx.createRadialGradient(
        archX,
        246,
        6,

        archX,
        246,
        46
      );

    portal.addColorStop(
      0,
      `rgba(163,230,53,${
        0.2 * pulse
      })`
    );

    portal.addColorStop(
      1,
      "rgba(34,197,94,0)"
    );

    ctx.fillStyle =
      portal;

    ctx.beginPath();

    ctx.arc(
      archX,
      246,
      46,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  }


  // ═══════════════════════════════════════════════════════════════
  // CENTRAL TEMPLE WALL / DOOR
  // ═══════════════════════════════════════════════════════════════

  ctx.fillStyle =
    "#263c2f";

  ctx.fillRect(
    cx - 78,
    128,
    156,
    floorTop - 128
  );


  ctx.fillStyle =
    "#8f8d59";

  ctx.fillRect(
    cx - 56,
    148,
    112,
    floorTop - 148
  );


  // Green vertical ribs
  for (
    let x = cx - 48;
    x <= cx + 48;
    x += 24
  ) {
    ctx.fillStyle =
      "#173a2c";

    ctx.fillRect(
      x,
      152,
      8,
      floorTop - 168
    );
  }


  // ═══════════════════════════════════════════════════════════════
  // CENTRAL GLOWING TEMPLE SYMBOL
  // ═══════════════════════════════════════════════════════════════

  ctx.save();

  ctx.translate(
    cx,
    220
  );

  ctx.strokeStyle =
    "#8de65c";

  ctx.lineWidth = 4;

  ctx.shadowColor =
    "#84cc16";

  ctx.shadowBlur = 16;

  ctx.globalAlpha =
    0.55 +
    pulse * 0.35;

  ctx.beginPath();

  ctx.moveTo(
    0,
    -28
  );

  ctx.lineTo(
    22,
    -5
  );

  ctx.lineTo(
    8,
    28
  );

  ctx.lineTo(
    -8,
    28
  );

  ctx.lineTo(
    -22,
    -5
  );

  ctx.closePath();

  ctx.stroke();

  ctx.restore();


  // ═══════════════════════════════════════════════════════════════
  // TEMPLE FLOOR
  // ═══════════════════════════════════════════════════════════════

  const floor =
    ctx.createLinearGradient(
      0,
      floorTop,
      0,
      CANVAS_H
    );

  floor.addColorStop(
    0,
    "#b2ad72"
  );

  floor.addColorStop(
    0.52,
    "#918d5b"
  );

  floor.addColorStop(
    1,
    "#686744"
  );

  ctx.fillStyle =
    floor;

  ctx.fillRect(
    0,
    floorTop,
    CANVAS_W,
    CANVAS_H -
      floorTop
  );


  // ═══════════════════════════════════════════════════════════════
  // GREEN PERSPECTIVE FLOOR LINES
  // ═══════════════════════════════════════════════════════════════

  const vanishY =
    floorTop + 4;

  ctx.save();

  ctx.strokeStyle =
    "#173a2c";

  ctx.lineWidth = 8;

  const bottomLines = [
    30,
    120,
    210,
    330,

    CANVAS_W - 330,
    CANVAS_W - 210,
    CANVAS_W - 120,
    CANVAS_W - 30,
  ];

  for (
    const bottomX
    of bottomLines
  ) {
    ctx.beginPath();

    ctx.moveTo(
      cx +
        (bottomX - cx) *
          0.1,

      vanishY
    );

    ctx.lineTo(
      bottomX,
      CANVAS_H
    );

    ctx.stroke();
  }


  // Horizontal perspective lines
  for (
    let i = 0;
    i < 6;
    i++
  ) {
    const t =
      i / 5;

    const y =
      floorTop +
      20 +
      Math.pow(
        t,
        1.55
      ) *
        (
          CANVAS_H -
          floorTop -
          24
        );

    ctx.lineWidth =
      4 +
      t * 5;

    ctx.beginPath();

    ctx.moveTo(
      0,
      y
    );

    ctx.lineTo(
      CANVAS_W,
      y
    );

    ctx.stroke();
  }

  ctx.restore();


  // ═══════════════════════════════════════════════════════════════
  // FLOOR SQUARE DESIGNS
  // ═══════════════════════════════════════════════════════════════

  ctx.save();

  ctx.strokeStyle =
    "rgba(23,58,44,0.85)";

  ctx.lineWidth = 5;

  for (
    const side of [-1, 1]
  ) {
    const gx =
      cx +
      side * 215;

    ctx.strokeRect(
      gx - 74,
      floorTop + 56,
      148,
      55
    );

    ctx.strokeRect(
      gx - 45,
      floorTop + 69,
      90,
      30
    );
  }

  ctx.restore();


  // ═══════════════════════════════════════════════════════════════
  // GLOWING FLOOR CRYSTALS / LIGHTS
  // ═══════════════════════════════════════════════════════════════

  for (
    let i = 0;
    i < 10;
    i++
  ) {
    const x =
      55 +
      i * 94;

    const y =
      FLOOR_Y +
      18 +
      (i % 2) * 28;

    ctx.save();

    ctx.fillStyle =
      `rgba(190,242,100,${
        0.26 +
        pulse * 0.18
      })`;

    ctx.shadowColor =
      "#84cc16";

    ctx.shadowBlur = 12;

    ctx.fillRect(
      x,
      y,
      16,
      6
    );

    ctx.restore();
  }


  // ═══════════════════════════════════════════════════════════════
  // ACTUAL PLAYABLE FLOOR EDGE
  // ═══════════════════════════════════════════════════════════════

  ctx.fillStyle =
    "#26352a";

  ctx.fillRect(
    0,
    FLOOR_Y - 7,
    CANVAS_W,
    7
  );


  ctx.fillStyle =
    "rgba(191,219,111,0.26)";

  ctx.fillRect(
    0,
    FLOOR_Y - 3,
    CANVAS_W,
    2
  );


  // ═══════════════════════════════════════════════════════════════
  // FLOATING ANCIENT ENERGY / DUST
  // ═══════════════════════════════════════════════════════════════

  ctx.save();

  for (
    let i = 0;
    i < 26;
    i++
  ) {
    const x =
      (
        i * 83 +
        frame * 0.18
      ) %
      CANVAS_W;

    const y =
      45 +
      (
        i * 47 +
        frame * 0.08
      ) %
        Math.max(
          80,
          FLOOR_Y - 70
        );

    ctx.globalAlpha =
      0.08 +
      (i % 4) *
        0.035;

    ctx.fillStyle =
      i % 3 === 0
        ? "#bef264"
        : "#d9d59a";

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      1.5 +
        (i % 2),
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.restore();
}

export function drawObliteratorEntrance(
  ctx: CanvasRenderingContext2D,
  timer: number,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const baseY = FLOOR_Y - 14;

  // Total entrance timing:
  // 130 -> 95   scattered on ground
  // 95  -> 35   assembling
  // 35  -> 0    complete, hovering / glowing

  const t = timer;

  // Piece positions on the ground
  const pieces = [
    { x: cx - 150, y: baseY + 8, w: 48, h: 18, rot: -0.35, targetX: cx - 110, targetY: FLOOR_Y - 110 },
    { x: cx - 110, y: baseY + 14, w: 42, h: 22, rot: 0.18, targetX: cx - 60, targetY: FLOOR_Y - 170 },
    { x: cx - 68, y: baseY + 10, w: 34, h: 64, rot: -0.12, targetX: cx - 92, targetY: FLOOR_Y - 130 },
    { x: cx - 18, y: baseY + 12, w: 36, h: 68, rot: 0.08, targetX: cx - 18, targetY: FLOOR_Y - 128 },
    { x: cx + 34, y: baseY + 10, w: 34, h: 64, rot: 0.1, targetX: cx + 58, targetY: FLOOR_Y - 130 },
    { x: cx + 82, y: baseY + 14, w: 42, h: 22, rot: -0.2, targetX: cx + 18, targetY: FLOOR_Y - 170 },
    { x: cx + 122, y: baseY + 7, w: 48, h: 18, rot: 0.3, targetX: cx + 62, targetY: FLOOR_Y - 110 },
    { x: cx - 32, y: baseY + 20, w: 64, h: 14, rot: 0, targetX: cx - 32, targetY: FLOOR_Y - 32 },
  ];

  // Simple lerp helper
  const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

  // Assembly progress:
  let assembleProgress = 0;

  if (t <= 95 && t > 35) {
    assembleProgress = 1 - (t - 35) / 60;
  } else if (t <= 35) {
    assembleProgress = 1;
  }

  // Glow pulse
  const pulse = 0.78 + Math.sin(frame * 0.09) * 0.22;

  // Draw floor dust / energy while assembling
  if (t <= 95) {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const a = frame * 0.04 + i * 0.6;
      const r = 24 + (i % 5) * 10;
      ctx.globalAlpha = 0.15 + (i % 3) * 0.06;
      ctx.fillStyle = i % 2 === 0 ? "#a3e635" : "#86efac";
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a) * r,
        FLOOR_Y - 40 + Math.sin(a * 1.6) * 12,
        2 + (i % 2),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw scattered / assembling pieces
  for (const piece of pieces) {
    let px = piece.x;
    let py = piece.y;
    let rot = piece.rot;

    if (assembleProgress > 0) {
      // lift a bit during assembly
      const lift = Math.sin(assembleProgress * Math.PI) * 26;

      px = lerp(piece.x, piece.targetX, assembleProgress);
      py = lerp(piece.y, piece.targetY - lift, assembleProgress);
      rot = lerp(piece.rot, 0, assembleProgress);
    }

    ctx.save();
    ctx.translate(px + piece.w / 2, py + piece.h / 2);
    ctx.rotate(rot);

    const grad = ctx.createLinearGradient(
      -piece.w / 2,
      -piece.h / 2,
      piece.w / 2,
      piece.h / 2
    );
    grad.addColorStop(0, "#173d31");
    grad.addColorStop(0.5, "#a7a06b");
    grad.addColorStop(1, "#214b38");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#0b2b22";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.roundRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h, 5);
    ctx.fill();
    ctx.stroke();

    // little glowing lines
    ctx.strokeStyle = "rgba(163,230,53,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-piece.w * 0.22, 0);
    ctx.lineTo(piece.w * 0.22, 0);
    ctx.stroke();

    ctx.restore();
  }

  // Draw partial/full core during late assembly
  if (assembleProgress > 0.45) {
    const p = (assembleProgress - 0.45) / 0.55;

    ctx.save();
    ctx.globalAlpha = p;

    const core = ctx.createRadialGradient(
      cx,
      FLOOR_Y - 116,
      2,
      cx,
      FLOOR_Y - 116,
      34
    );
    core.addColorStop(0, "#f7fee7");
    core.addColorStop(0.28, "#d9f99d");
    core.addColorStop(0.62, "#84cc16");
    core.addColorStop(1, "rgba(20,83,45,0.05)");

    ctx.fillStyle = core;
    ctx.shadowColor = "#bef264";
    ctx.shadowBlur = 26 * pulse;

    ctx.beginPath();
    ctx.roundRect(cx - 24, FLOOR_Y - 138, 48, 48, 8);
    ctx.fill();

    ctx.fillStyle = "#ecfccb";
    ctx.fillRect(cx - 5, FLOOR_Y - 130, 10, 28);

    ctx.restore();
  }

  // Final flash when complete
  if (t <= 20) {
    ctx.save();
    ctx.globalAlpha = 0.14 + pulse * 0.08;
    const flash = ctx.createRadialGradient(
      cx,
      FLOOR_Y - 110,
      10,
      cx,
      FLOOR_Y - 110,
      140
    );
    flash.addColorStop(0, "rgba(217,249,157,0.55)");
    flash.addColorStop(0.5, "rgba(132,204,22,0.14)");
    flash.addColorStop(1, "rgba(132,204,22,0)");
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(cx, FLOOR_Y - 110, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawVoidBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  // Pure pitch-black void
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const centerX = CANVAS_W / 2;

  // ── Entrance / exit at the top ─────────────────────────────────────
  const portalPulse =
    0.85 + Math.sin(frame * 0.045) * 0.15;

  const exitGlow = ctx.createRadialGradient(
    centerX,
    0,
    4,
    centerX,
    0,
    150
  );

  exitGlow.addColorStop(
    0,
    `rgba(235,245,255,${0.42 * portalPulse})`
  );

  exitGlow.addColorStop(
    0.18,
    `rgba(180,210,255,${0.18 * portalPulse})`
  );

  exitGlow.addColorStop(
    1,
    "rgba(0,0,0,0)"
  );

  ctx.fillStyle = exitGlow;
  ctx.fillRect(
    centerX - 170,
    0,
    340,
    190
  );

  // Actual opening
  ctx.save();

  ctx.shadowColor = "#cbd5e1";
  ctx.shadowBlur = 18 * portalPulse;

  ctx.fillStyle =
    `rgba(220,235,255,${0.20 * portalPulse})`;

  ctx.beginPath();
  ctx.ellipse(
    centerX,
    4,
    68,
    12,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Inner white slit
  ctx.fillStyle =
    `rgba(255,255,255,${0.28 * portalPulse})`;

  ctx.beginPath();
  ctx.ellipse(
    centerX,
    3,
    39,
    5,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();

  // ── Very faint particles falling from the entrance ─────────────────
  ctx.save();

  for (let i = 0; i < 18; i++) {
    const y =
      ((i * 47 + frame * 0.25) % 180);

    const x =
      centerX +
      Math.sin(
        frame * 0.018 + i * 1.7
      ) *
        (20 + (i % 4) * 11);

    const fade = Math.max(
      0,
      1 - y / 180
    );

    ctx.globalAlpha = fade * 0.20;
    ctx.fillStyle = "#dbeafe";

    ctx.beginPath();
    ctx.arc(
      x,
      y,
      1 + (i % 2),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();
}

export function drawChaosBackground(
  ctx: CanvasRenderingContext2D,
  frame: number,
  phase2: boolean = false
) {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2 - 20;
  const orbPulse = 1 + Math.sin(frame * (phase2 ? 0.14 : 0.07)) * (phase2 ? 0.18 : 0.08);

  // ── Pure void background ───────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, "#050000");
  bg.addColorStop(0.55, "#120004");
  bg.addColorStop(1, "#050000");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.save();

  // ── Ambient chaos haze ─────────────────────────────────────────────
  const haze = ctx.createRadialGradient(
    cx,
    cy,
    30,
    cx,
    cy,
    phase2 ? 380 : 290
  );
  haze.addColorStop(0, phase2 ? "rgba(255,40,40,0.18)" : "rgba(170,20,20,0.10)");
  haze.addColorStop(0.45, phase2 ? "rgba(120,0,80,0.12)" : "rgba(90,0,40,0.08)");
  haze.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Giant chaos orb ────────────────────────────────────────────────
  const orbR = (phase2 ? 82 : 58) * orbPulse;
  const orb = ctx.createRadialGradient(cx, cy, 6, cx, cy, orbR);

  orb.addColorStop(0, phase2 ? "rgba(255,245,245,0.98)" : "rgba(255,220,220,0.85)");
  orb.addColorStop(0.18, phase2 ? "rgba(255,90,90,0.95)" : "rgba(220,60,60,0.70)");
  orb.addColorStop(0.45, phase2 ? "rgba(170,0,90,0.82)" : "rgba(110,0,45,0.52)");
  orb.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = orb;
  ctx.shadowColor = phase2 ? "#ff4d6d" : "#dc2626";
  ctx.shadowBlur = phase2 ? 42 : 18;
  ctx.beginPath();
  ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
  ctx.fill();

  // Hot core
  ctx.shadowBlur = phase2 ? 34 : 14;
  ctx.fillStyle = phase2 ? "rgba(255,255,255,0.38)" : "rgba(255,230,230,0.18)";
  ctx.beginPath();
  ctx.arc(cx, cy, orbR * 0.34, 0, Math.PI * 2);
  ctx.fill();

  // ── Swirling energy rings ──────────────────────────────────────────
  const ringCount = phase2 ? 8 : 5;
  ctx.shadowBlur = 0;

  for (let ring = 0; ring < ringCount; ring++) {
    const r = (phase2 ? 78 : 60) + ring * (phase2 ? 34 : 45)
      + Math.sin(frame * 0.04 + ring) * (phase2 ? 16 : 10);

    const alpha = phase2
      ? Math.max(0.04, 0.18 - ring * 0.016)
      : Math.max(0.02, 0.08 - ring * 0.01);

    const hue = (ring * 45 + frame * (phase2 ? 1.4 : 0.5)) % 360;

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = `hsl(${hue}, 90%, ${phase2 ? 58 : 40}%)`;
    ctx.lineWidth = phase2 ? Math.max(1.6, 4 - ring * 0.28) : Math.max(1.4, 3 - ring * 0.4);

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // ── Phase 2 chaos arcs / burst lines ───────────────────────────────
  if (phase2) {
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = "#ff6b6b";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#ff4d6d";
    ctx.shadowBlur = 12;

    for (let i = 0; i < 14; i++) {
      const a = i * (Math.PI * 2 / 14) + frame * 0.03;
      const r1 = orbR + 6;
      const r2 = orbR + 24 + Math.sin(frame * 0.1 + i) * 12;
      const r3 = orbR + 48 + Math.cos(frame * 0.08 + i * 0.7) * 18;

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a + 0.08) * r2, cy + Math.sin(a + 0.08) * r2);
      ctx.lineTo(cx + Math.cos(a - 0.04) * r3, cy + Math.sin(a - 0.04) * r3);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // ── Floating chaos crystals ────────────────────────────────────────
  const crystalCount = phase2 ? 42 : 20;

  const drawCrystal = (x: number, y: number, size: number, rot: number, colorA: string, colorB: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    const grad = ctx.createLinearGradient(0, -size, 0, size);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);

    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1;
    ctx.shadowColor = colorA;
    ctx.shadowBlur = phase2 ? 14 : 8;

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.72, -size * 0.18);
    ctx.lineTo(size * 0.38, size);
    ctx.lineTo(-size * 0.38, size);
    ctx.lineTo(-size * 0.72, -size * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // inner shine
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.72);
    ctx.lineTo(size * 0.28, 0);
    ctx.lineTo(0, size * 0.55);
    ctx.lineTo(-size * 0.22, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  for (let i = 0; i < crystalCount; i++) {
    const radius = 110 + i * (phase2 ? 11 : 18);
    const angle = i * 0.62 + frame * (phase2 ? 0.018 : 0.01);
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(i * 0.55 + frame * (phase2 ? 0.016 : 0.01)) * (70 + i * 8);
    const size = phase2 ? 4 + (i % 5) * 2.2 : 3 + (i % 4) * 1.7;
    const rot = angle + Math.sin(frame * 0.03 + i) * 0.5;

    const colorA = i % 3 === 0 ? "#ef4444" : i % 3 === 1 ? "#a21caf" : "#7c3aed";
    const colorB = i % 3 === 0 ? "#450a0a" : i % 3 === 1 ? "#4a044e" : "#2e1065";

    ctx.globalAlpha = phase2 ? 0.78 : 0.45;
    drawCrystal(x, y, size, rot, colorA, colorB);
  }

  // ── Every boss watching the battle ─────────────────────────────────
  ctx.globalAlpha = phase2 ? 0.85 : 0.58;

  const watcherRows = 3;
  const watcherCols = 8;
  const watcherSpacingX = CANVAS_W / (watcherCols + 1);
  const watcherSpacingY = 38;

  const initialsFor = (name: string) =>
    name
      .replace(/[^A-Za-z0-9 ]/g, "")
      .split(" ")
      .filter(Boolean)
      .map(part => part[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();

  const drawWatcher = (
    x: number,
    y: number,
    glow: string,
    label: string
  ) => {
      // Don't draw Calamitas as a spectator during her own fight
      if (label.toLowerCase().includes("calamitas")) return;
    // Aura
    const watcherGlow = ctx.createRadialGradient(x, y - 4, 2, x, y - 4, 20);
    watcherGlow.addColorStop(0, "rgba(255,255,255,0.18)");
    watcherGlow.addColorStop(0.35, glow.replace(")", ",0.18)"));
    watcherGlow.addColorStop(1, "rgba(0,0,0,0)");
    // fallback in case glow is hex instead of rgba
    ctx.fillStyle = watcherGlow;
    ctx.beginPath();
    ctx.arc(x, y - 2, 18, 0, Math.PI * 2);
    ctx.fill();

    // Cloak / silhouette
    ctx.fillStyle = "#0f0505";
    ctx.beginPath();
    ctx.moveTo(x, y - 14);
    ctx.lineTo(x - 11, y - 2);
    ctx.lineTo(x - 8, y + 14);
    ctx.lineTo(x + 8, y + 14);
    ctx.lineTo(x + 11, y - 2);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(x, y - 14, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.shadowColor = glow;
    ctx.shadowBlur = phase2 ? 9 : 5;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x - 2, y - 14, 1.1, 0, Math.PI * 2);
    ctx.arc(x + 2, y - 14, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Tiny label
    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y + 26);
  };

  ALL_BOSSES.forEach((watcher, i) => {
    const row = Math.floor(i / watcherCols);
    const col = i % watcherCols;

    const x = watcherSpacingX * (col + 1)
      + Math.sin(frame * 0.015 + i) * 6;
    const y = 48 + row * watcherSpacingY
      + Math.cos(frame * 0.02 + i) * 3;

    const glow = watcher.phases?.[0]?.glowColor ?? "#ef4444";
    const label = initialsFor(watcher.name);

    drawWatcher(x, y, glow, label);
  });

  // ── Red stars / void sparks ────────────────────────────────────────
  ctx.shadowBlur = 0;
  for (let i = 0; i < (phase2 ? 70 : 40); i++) {
    const sx = ((i * 173 + frame * (phase2 ? 0.4 : 0.1)) % CANVAS_W);
    const sy = ((i * 97) % (CANVAS_H - 60));
    const sp = phase2
      ? 0.22 + Math.sin(frame * 0.08 + i) * 0.12
      : 0.1 + Math.sin(frame * 0.05 + i) * 0.08;

    ctx.globalAlpha = Math.max(0, sp);
    ctx.fillStyle = i % 5 === 0 ? "#ef4444" : i % 3 === 0 ? "#a21caf" : "#1a0000";
    ctx.beginPath();
    ctx.arc(sx, sy, phase2 ? 2 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  // ── Ground ─────────────────────────────────────────────────────────
  const ground = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  ground.addColorStop(0, "#1a0000");
  ground.addColorStop(0.5, "#120004");
  ground.addColorStop(1, "#0a0000");
  ctx.fillStyle = ground;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  ctx.fillStyle = phase2 ? "#ef4444" : "#7f1d1d";
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, 3);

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

export function drawPlatforms(ctx: CanvasRenderingContext2D, boss?: BossState, frame = 0) {
  const theme = getTerrainTheme(boss?.def);
  ctx.save();
  const floorGrad = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floorGrad.addColorStop(0, theme.ground);
  floorGrad.addColorStop(1, theme.deep);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // Material details remain below the collision surface.
  ctx.strokeStyle = theme.edge;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.22;
  if (theme.material === "sand" || theme.material === "roots") {
    for (let i = 0; i < 22; i++) {
      const x = i * 47;
      const y = FLOOR_Y + 15 + (i * 17) % 57;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 18, y - 7, x + 40, y + 2); ctx.stroke();
    }
  } else if (theme.material === "metal") {
    for (let x = 0; x < CANVAS_W; x += 80) {
      ctx.strokeRect(x + 3, FLOOR_Y + 10, 72, 56);
      ctx.fillStyle = theme.edge;
      ctx.fillRect(x + 10, FLOOR_Y + 18, 3, 3);
      ctx.fillRect(x + 65, FLOOR_Y + 54, 3, 3);
    }
  } else if (theme.material === "honey") {
    for (let i = 0; i < 35; i++) {
      const x = (i % 18) * 56 + (i >= 18 ? 28 : 0);
      const y = FLOOR_Y + 19 + Math.floor(i / 18) * 36;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = j * Math.PI / 3;
        if (j === 0) ctx.moveTo(x + Math.cos(a) * 22, y + Math.sin(a) * 18);
        else ctx.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 18);
      }
      ctx.closePath(); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 20; i++) {
      const x = i * 53;
      ctx.beginPath(); ctx.moveTo(x, FLOOR_Y + 6);
      ctx.lineTo(x + 14, FLOOR_Y + 28);
      ctx.lineTo(x + 4, FLOOR_Y + 40); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = theme.edge;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, theme.material === "snow" ? 6 : 3);
  if (theme.material === "lava") {
    ctx.globalAlpha = 0.55 + Math.sin(frame * 0.04) * 0.15;
    ctx.strokeStyle = theme.edge; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const x = i * 87 + 12;
      ctx.beginPath(); ctx.moveTo(x, FLOOR_Y + 12);
      ctx.lineTo(x + 12, FLOOR_Y + 31);
      ctx.lineTo(x + 6, FLOOR_Y + 46); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  for (const p of PLATFORMS) {
    const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    grad.addColorStop(0, theme.platform); grad.addColorStop(1, theme.deep);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, theme.material === "cloud" ? 7 : 3); ctx.fill();
    ctx.strokeStyle = theme.edge; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = theme.edge;
    ctx.fillRect(p.x + 2, p.y, p.w - 4, theme.material === "snow" ? 4 : 2);
    ctx.globalAlpha = 0.45;
    for (let x = p.x + 14; x < p.x + p.w - 8; x += 26) {
      if (theme.material === "crystal") {
        ctx.beginPath(); ctx.moveTo(x, p.y + p.h);
        ctx.lineTo(x + 5, p.y + p.h + 10); ctx.lineTo(x + 10, p.y + p.h); ctx.fill();
      } else if (theme.material === "roots") {
        ctx.strokeStyle = theme.edge;
        ctx.beginPath(); ctx.moveTo(x, p.y + p.h); ctx.lineTo(x - 4, p.y + p.h + 8); ctx.stroke();
      } else ctx.fillRect(x, p.y + 5, 2, Math.max(2, p.h - 7));
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawVoidPlatforms(
  ctx: CanvasRenderingContext2D,
  frame: number,
  middlePlatformY: number = PLATFORMS[1].y
) {
  const voidPlatforms = [
    PLATFORMS[0],

    {
      ...PLATFORMS[1],
      y: middlePlatformY,
    },

    PLATFORMS[2],
  ];
  for (let i = 0; i < PLATFORMS.length; i++) {
    const p = voidPlatforms[i];

    const pulse =
      0.7 +
      Math.sin(
        frame * 0.05 + i
      ) *
        0.15;

    // faint glow underneath
    ctx.save();

    ctx.shadowColor = "#6d28d9";
    ctx.shadowBlur = 14 * pulse;

    const grad =
      ctx.createLinearGradient(
        0,
        p.y,
        0,
        p.y + p.h
      );

    grad.addColorStop(
      0,
      "#312e81"
    );

    grad.addColorStop(
      1,
      "#090818"
    );

    ctx.fillStyle = grad;

    ctx.beginPath();

    ctx.roundRect(
      p.x,
      p.y,
      p.w,
      p.h,
      4
    );

    ctx.fill();

    ctx.strokeStyle =
      "rgba(167,139,250,0.65)";

    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: Player,
  frame: number,
  weapon: WeaponType = "hand_cannon",
  skin: PlayerSkin = "default",
  swordSwingFrames = 0,
) {
  const { pos, w, h, iframes, status, facing } = player;

  if (iframes > 0 && Math.floor(iframes / 4) % 2 === 0) return;

  ctx.save();
  const inheritedAlpha = ctx.globalAlpha;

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
  // ── PLAYER SKIN COLORS ────────────────────────────────────────────
const skinColors: Record<PlayerSkin, [string, string]> = {
  default: ["#6366f1", "#818cf8"],

  red: ["#dc2626", "#f87171"],
  blue: ["#2563eb", "#60a5fa"],
  green: ["#16a34a", "#4ade80"],
  yellow: ["#ca8a04", "#fde047"],
  magenta: ["#c026d3", "#f472b6"],

  cool: ["#334155", "#64748b"],
  engineer: ["#f59e0b", "#fbbf24"],

  bronze: ["#92400e", "#d97706"],
  silver: ["#64748b", "#e2e8f0"],
  gold: ["#ca8a04", "#fde047"],
};

const [bodyTop, bodyBottom] =
  skinColors[skin] ?? skinColors.default;

// Body
const bodyGrad = ctx.createLinearGradient(
  pos.x,
  pos.y,
  pos.x + w,
  pos.y + h
);

bodyGrad.addColorStop(0, bodyTop);
bodyGrad.addColorStop(1, bodyBottom);

ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x, pos.y, w, h, 5);
  ctx.fill();

  // Visor
  const vx = facing === 1 ? pos.x + w * 0.5 : pos.x + w * 0.05;
  ctx.fillStyle = "#a5f3fc";
  ctx.globalAlpha = inheritedAlpha * 0.85;
  ctx.beginPath();
  ctx.roundRect(vx, pos.y + 6, w * 0.38, 8, 3);
  ctx.fill();
  ctx.globalAlpha = inheritedAlpha;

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
  if (weapon === "sword" || weapon === "greatsword" || weapon === "daggers") {
    const swinging = swordSwingFrames > 0;
    const swingProgress = swinging ? 1 - swordSwingFrames / 18 : 0;
    const swordAngle = facing === 1
      ? (swinging ? -1.45 + swingProgress * 2.9 : -0.6)
      : (swinging ? Math.PI + 1.45 - swingProgress * 2.9 : Math.PI + 0.6);
    const bladeLength = swinging ? 34 : 25;
    drawPixelSword(
  ctx,
  handX,
  handY,
  (swinging ? 0.34 : 0.30) * (weapon === "greatsword" ? 1.65 : weapon === "daggers" ? 0.6 : 1),
  swordAngle + Math.PI / 2
 );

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
  } else if (weapon === "spear") {
    ctx.strokeStyle = "#a16207"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(handX - facing * 14, handY + 5); ctx.lineTo(handX + facing * 48, handY - 4); ctx.stroke();
    ctx.fillStyle = "#5eead4";
    ctx.beginPath(); ctx.moveTo(handX + facing * 60, handY - 6); ctx.lineTo(handX + facing * 44, handY - 11); ctx.lineTo(handX + facing * 46, handY + 2); ctx.closePath(); ctx.fill();
  } else if (weapon === "bow") {
    ctx.save(); ctx.translate(handX + facing * 8, handY); ctx.scale(facing, 1);
    ctx.strokeStyle = "#a16207"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -23); ctx.quadraticCurveTo(25, 0, 0, 23); ctx.stroke();
    ctx.strokeStyle = "#fef3c7"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -23); ctx.lineTo(-5, 0); ctx.lineTo(0, 23); ctx.stroke(); ctx.restore();
  } else if (weapon === "staff") {
    ctx.strokeStyle = "#7c3aed"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(handX, handY + 18); ctx.lineTo(handX + facing * 12, handY - 27); ctx.stroke();
    ctx.fillStyle = "#f0abfc"; ctx.shadowColor = "#e879f9"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(handX + facing * 12, handY - 29, 7, 0, Math.PI * 2); ctx.fill();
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
const bossBarW = 840;
const bossBarX = (CANVAS_W - bossBarW) / 2;
const bossBarY = 12;
const bossBarH = 16;

// Shadow backdrop
ctx.fillStyle = "rgba(0,0,0,0.70)";
ctx.beginPath();
ctx.roundRect(
  bossBarX - 4,
  bossBarY - 4,
  bossBarW + 8,
  bossBarH + 17,
  8
);
ctx.fill();

// Empty bar background
ctx.fillStyle = "rgba(255,255,255,0.08)";
ctx.beginPath();
ctx.roundRect(bossBarX, bossBarY, bossBarW, bossBarH, 5);
ctx.fill();

// Filled portion
const bossFill = Math.max(0, boss.hp / boss.maxHp);
const bossPhase = boss.def.phases[boss.phase];

const bossBarGrad = ctx.createLinearGradient(
  bossBarX,
  0,
  bossBarX + bossBarW,
  0
);

bossBarGrad.addColorStop(
  0,
  bossPhase?.glowColor ?? "#f87171"
);

bossBarGrad.addColorStop(
  1,
  bossPhase?.color ?? "#dc2626"
);

ctx.fillStyle = bossBarGrad;
ctx.beginPath();
ctx.roundRect(
  bossBarX + 2,
  bossBarY + 2,
  (bossBarW - 4) * bossFill,
  bossBarH - 4,
  3
);
ctx.fill();

// Sheen
ctx.fillStyle = "rgba(255,255,255,0.12)";
ctx.beginPath();
ctx.roundRect(
  bossBarX + 2,
  bossBarY + 2,
  (bossBarW - 4) * bossFill,
  (bossBarH - 4) * 0.45,
  3
);
ctx.fill();

// Phase separator pips
for (let i = 1; i < boss.def.phases.length; i++) {
  const px =
    bossBarX +
    (bossBarW / boss.def.phases.length) * i;

  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(
    px - 1,
    bossBarY + 2,
    2,
    bossBarH - 4
  );
}

// ── Boss HP text on LEFT side of bar ───────────────────────────────────────
ctx.fillStyle = "#ffffff";
ctx.font = "bold 12px monospace";
ctx.textAlign = "left";
ctx.textBaseline = "middle";

ctx.shadowColor = "#000000";
ctx.shadowBlur = 4;

ctx.fillText(
  `HP: ${Math.max(0, Math.ceil(boss.hp))}`,
  bossBarX + 10,
  bossBarY + bossBarH / 2
);

// ── Boss NAME inside CENTER of bar ─────────────────────────────────────────
ctx.textAlign = "center";
ctx.font = "bold 13px monospace";
ctx.fillStyle = "#ffffff";

ctx.shadowColor =
  bossPhase?.glowColor ?? "#ffffff";

ctx.shadowBlur = 6;

ctx.fillText(
  boss.def.name.toUpperCase(),
  bossBarX + bossBarW / 2,
  bossBarY + bossBarH / 2
);

ctx.shadowBlur = 0;

// ── Boss TITLE underneath bar ──────────────────────────────────────────────
ctx.textBaseline = "alphabetic";
ctx.textAlign = "center";
ctx.font = "bold 11px monospace";
ctx.fillStyle = "#d1d5db";

ctx.fillText(
  boss.def.subtitle,
  CANVAS_W / 2,
  bossBarY + bossBarH + 15
);

  // Boss Rush progress (bottom right)
  if (isBossRush) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 12px monospace";
    ctx.fillText(`BOSS RUSH ${bossIndex + 1}/${totalBosses}`, CANVAS_W - 14, bossBarY + bossBarH - -480);
  }

  ctx.textAlign = "left";

  // ── Player HP bar (bottom left) ──────────────────────────────────────────────
  const pBarW = 220;
  const pBarH = 22;
  const pBarX = 20;
  const pBarY = CANVAS_H - 46;

  // Label
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "bold 11px monospace";
  ctx.fillText("Player", pBarX, pBarY - 4);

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

export function drawPixelSword(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  rotation: number = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Colors
  const outline = "#000000";
  const blade = "#18a3e0";
  const gold = "#facc15";

  // ── Blade outline ─────────────────────────────────────
  ctx.fillStyle = outline;
  ctx.beginPath();
  ctx.moveTo(-20 * scale, -90 * scale);
  ctx.lineTo(0, -110 * scale);
  ctx.lineTo(20 * scale, -90 * scale);
  ctx.lineTo(20 * scale, 20 * scale);
  ctx.lineTo(-20 * scale, 20 * scale);
  ctx.closePath();
  ctx.fill();

  // ── Inner blade ───────────────────────────────────────
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-12 * scale, -84 * scale);
  ctx.lineTo(0, -96 * scale);
  ctx.lineTo(12 * scale, -84 * scale);
  ctx.lineTo(12 * scale, 16 * scale);
  ctx.lineTo(-12 * scale, 16 * scale);
  ctx.closePath();
  ctx.fill();

  // ── Crossguard outline ────────────────────────────────
  ctx.fillStyle = outline;
  ctx.fillRect(-34 * scale, 16 * scale, 68 * scale, 22 * scale);

  // ── Crossguard inner ──────────────────────────────────
  ctx.fillStyle = gold;
  ctx.fillRect(-26 * scale, 22 * scale, 52 * scale, 10 * scale);

  // ── Handle outline ────────────────────────────────────
  ctx.fillStyle = outline;
  ctx.fillRect(-14 * scale, 38 * scale, 28 * scale, 54 * scale);

  // ── Handle inner ──────────────────────────────────────
  ctx.fillStyle = gold;
  ctx.fillRect(-8 * scale, 44 * scale, 16 * scale, 42 * scale);

  ctx.restore();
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
  // Keep text legible when the fixed-resolution arena is scaled onto a phone.
  const scale = Math.min(1.6, Math.max(1, CANVAS_W / Math.max(1, ctx.canvas.clientWidth || CANVAS_W)));
  const maxWidth = CANVAS_W - 80;
  const wrap = (value: string): string[] => {
    const lines: string[] = [];
    let line = "";
    for (const word of value.trim().split(/\s+/)) {
      const candidate = line ? line + " " + word : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
      } else {
        if (line) lines.push(line);
        line = "";
        // Also handle a single long word without letting it leave the canvas.
        for (const character of word) {
          if (line && ctx.measureText(line + character).width > maxWidth) {
            lines.push(line);
            line = "";
          }
          line += character;
        }
      }
    }
    if (line) lines.push(line);
    return lines;
  };
  const titleSize = Math.round(42 * scale);
  ctx.font = `bold ${titleSize}px monospace`;
  const titleLines = wrap(text);
  const bodySize = Math.round(20 * scale);
  ctx.font = `${bodySize}px monospace`;
  const bodyLines = wrap(sub);
  const titleHeight = titleSize * 1.18;
  const bodyHeight = bodySize * 1.4;
  const gap = bodyLines.length ? 14 : 0;
  const panelHeight = titleLines.length * titleHeight + bodyLines.length * bodyHeight + gap + 40;
  const top = (CANVAS_H - panelHeight) / 2;
  ctx.fillStyle = "rgba(0,0,0,0.78)";
  ctx.fillRect(0, top, CANVAS_W, panelHeight);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#fef08a";
  ctx.font = `bold ${titleSize}px monospace`;
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 18;
  let y = top + 20;
  for (const line of titleLines) {
    ctx.fillText(line, CANVAS_W / 2, y);
    y += titleHeight;
  }
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `${bodySize}px monospace`;
  ctx.shadowBlur = 0;
  y += gap;
  for (const line of bodyLines) {
    ctx.fillText(line, CANVAS_W / 2, y);
    y += bodyHeight;
  }
  ctx.restore();
}
// ═════════════════════════════════════════════════════════════════════════════
// BOSS ENTRANCE EFFECTS
// Movement/scale is controlled by GameEngine.tsx. This function draws the
// visual effects that sell each entrance: sand, stone, portals, lightning, etc.
// ═════════════════════════════════════════════════════════════════════════════
export function drawBossEntranceEffects(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const progress = Math.max(0, Math.min(1, (boss.state.entranceProgress as number) ?? 0));
  const effect = (boss.state.entranceEffect as string) ?? "generic";
  const cx = boss.pos.x + boss.def.w / 2;
  const cy = boss.pos.y + boss.def.h / 2;
  const pulse = 0.65 + Math.sin(frame * 0.18) * 0.35;

  const drawImpactDust = (x: number, y: number, color: string, strength: number) => {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const d = 18 + strength * (28 + (i % 5) * 8);
      const px = x + Math.cos(a) * d;
      const py = y - 4 + Math.sin(a) * d * 0.28;
      ctx.globalAlpha = Math.max(0, 0.45 * (1 - strength * 0.45));
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 3 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  if (effect === "sand_erupt") {
    const erupt = Math.max(0, Math.min(1, (progress - 0.08) / 0.72));
    ctx.save();
    ctx.fillStyle = `rgba(245,158,11,${0.25 + erupt * 0.25})`;
    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(cx, FLOOR_Y + 2, 58 + erupt * 24, 12 + erupt * 8, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 28; i++) {
      const spread = (i - 14) * 5.5;
      const rise = Math.sin(Math.min(1, erupt) * Math.PI) * (40 + (i % 7) * 9);
      const x = cx + spread + Math.sin(frame * 0.07 + i) * 8;
      const y = FLOOR_Y - rise + (i % 4) * 5;
      ctx.globalAlpha = 0.22 + (i % 4) * 0.08;
      ctx.fillStyle = i % 2 === 0 ? "#fbbf24" : "#d97706";
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  else if (effect === "stone_assemble") {
    const assemble = Math.max(0, Math.min(1, (progress - 0.05) / 0.82));
    const eased = assemble * assemble * (3 - 2 * assemble);
    const targetX = (boss.state.entranceTargetX as number) + boss.def.w / 2;
    const targetY = (boss.state.entranceTargetY as number) + boss.def.h / 2;

    ctx.save();
    for (let i = 0; i < 26; i++) {
      const startAngle = i * 2.399;
      const startRadius = 210 + (i % 6) * 28;
      const sx = targetX + Math.cos(startAngle) * startRadius;
      const sy = targetY + Math.sin(startAngle) * 95 - 30;
      const ox = ((i % 5) - 2) * 15;
      const oy = ((Math.floor(i / 5) % 5) - 2) * 20;
      const tx = targetX + ox;
      const ty = targetY + oy;
      const x = sx + (tx - sx) * eased;
      const y = sy + (ty - sy) * eased;
      const size = 4 + (i % 4) * 2;

      ctx.translate(x, y);
      ctx.rotate(frame * 0.025 + i);
      ctx.fillStyle = i % 3 === 0 ? "#d6a64a" : i % 3 === 1 ? "#8b6b3f" : "#5f4930";
      ctx.fillRect(-size, -size * 0.7, size * 2, size * 1.4);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    if (assemble > 0.72) {
      const glow = (assemble - 0.72) / 0.28;
      ctx.globalAlpha = glow * 0.55;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#f59e0b";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 52 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  else if (effect === "clawdian_jump") {
    const balconyY = (boss.state.entranceBalconyY as number) ?? 190;
    ctx.save();
    const balconyX = CANVAS_W * 0.76;
    ctx.fillStyle = "#7c8797";
    ctx.fillRect(balconyX - 95, balconyY, 190, 14);
    ctx.fillStyle = "#c7d0dc";
    ctx.fillRect(balconyX - 105, balconyY - 7, 210, 8);
    ctx.strokeStyle = "#e7c45d";
    ctx.lineWidth = 3;
    ctx.strokeRect(balconyX - 105, balconyY - 7, 210, 8);

    if (progress > 0.76) {
      const land = Math.min(1, (progress - 0.76) / 0.16);
      drawImpactDust(cx, FLOOR_Y, "#cbd5e1", land);
    }
    ctx.restore();
  }

  else if (effect === "satan_throne") {
    ctx.save();
    const flameAlpha = Math.max(0, Math.min(1, (progress - 0.18) / 0.7));
    for (let i = 0; i < 18; i++) {
      const x = CANVAS_W / 2 + Math.sin(i * 2.1) * (45 + (i % 4) * 18);
      const y = FLOOR_Y - 25 - ((frame * (0.8 + (i % 3) * 0.3) + i * 31) % 120);
      ctx.globalAlpha = 0.15 + flameAlpha * 0.45;
      ctx.fillStyle = i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#f97316" : "#dc2626";
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    if (progress > 0.78) {
      const land = Math.min(1, (progress - 0.78) / 0.13);
      drawImpactDust(cx, FLOOR_Y, "#f97316", land);
    }
    ctx.restore();
  }

  else if (effect === "obliterator_assemble") {
  const targetX =
    (boss.state.entranceTargetX as number) +
    boss.def.w / 2;

  const targetY =
    (boss.state.entranceTargetY as number) +
    boss.def.h / 2;

  // ───────────────────────────────────────────────────────────────
  // TIMING
  //
  // 0%  - 25% = pieces lying on the ground
  // 25% - 85% = pieces fly together
  // 85% - 100% = completed Obliterator powers up
  // ───────────────────────────────────────────────────────────────

  const assembleProgress =
    Math.max(
      0,
      Math.min(
        1,
        (progress - 0.25) / 0.60
      )
    );

  const eased =
    assembleProgress *
    assembleProgress *
    (3 - 2 * assembleProgress);

  ctx.save();

  // ───────────────────────────────────────────────────────────────
  // PIECES
  // Each piece has:
  // start position = scattered on floor
  // target position = where it belongs on Obliterator
  // ───────────────────────────────────────────────────────────────

  const pieces = [
    // LEFT HUGE ARM
    {
      startX: targetX - 220,
      startY: FLOOR_Y - 18,

      targetX: targetX - 108,
      targetY: targetY + 12,

      w: 52,
      h: 105,

      startRot: -1.1,

      color: "#214b38",
    },

    // RIGHT HUGE ARM
    {
      startX: targetX + 190,
      startY: FLOOR_Y - 20,

      targetX: targetX + 108,
      targetY: targetY + 12,

      w: 52,
      h: 105,

      startRot: 1.05,

      color: "#214b38",
    },

    // LEFT BODY HALF
    {
      startX: targetX - 130,
      startY: FLOOR_Y - 22,

      targetX: targetX - 55,
      targetY: targetY - 15,

      w: 75,
      h: 115,

      startRot: -0.55,

      color: "#8f895c",
    },

    // RIGHT BODY HALF
    {
      startX: targetX + 105,
      startY: FLOOR_Y - 24,

      targetX: targetX + 55,
      targetY: targetY - 15,

      w: 75,
      h: 115,

      startRot: 0.48,

      color: "#8f895c",
    },

    // CENTRAL CHEST
    {
      startX: targetX - 45,
      startY: FLOOR_Y - 15,

      targetX: targetX,
      targetY: targetY - 6,

      w: 88,
      h: 52,

      startRot: 0.7,

      color: "#173a2d",
    },

    // LOWER FLOATING PLATFORM
    {
      startX: targetX + 38,
      startY: FLOOR_Y - 9,

      targetX: targetX,
      targetY: targetY + 78,

      w: 95,
      h: 18,

      startRot: -0.35,

      color: "#1c4935",
    },
  ];


  // ───────────────────────────────────────────────────────────────
  // DRAW EACH PIECE
  // ───────────────────────────────────────────────────────────────

  for (
    let i = 0;
    i < pieces.length;
    i++
  ) {
    const piece =
      pieces[i];

    // Pieces rise slightly before snapping together
    const lift =
      Math.sin(
        assembleProgress *
        Math.PI
      ) *
      (
        45 +
        i * 4
      );

    const x =
      piece.startX +
      (
        piece.targetX -
        piece.startX
      ) *
      eased;

    const y =
      piece.startY +
      (
        piece.targetY -
        piece.startY
      ) *
      eased -
      lift;

    const rotation =
      piece.startRot *
      (1 - eased);

    ctx.save();

    ctx.translate(
      x,
      y
    );

    ctx.rotate(
      rotation
    );


    // Green magical glow gets stronger
    // while the pieces assemble
    ctx.shadowColor =
      "#84cc16";

    ctx.shadowBlur =
      assembleProgress *
      18;


    // Main piece
    ctx.fillStyle =
      piece.color;

    ctx.strokeStyle =
      "#0b2b22";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.roundRect(
      -piece.w / 2,
      -piece.h / 2,
      piece.w,
      piece.h,
      6
    );

    ctx.fill();
    ctx.stroke();


    // Sandstone plate
    ctx.fillStyle =
      "rgba(190,180,120,0.45)";

    ctx.fillRect(
      -piece.w * 0.28,
      -piece.h * 0.28,
      piece.w * 0.56,
      piece.h * 0.30
    );


    // Green energy line
    ctx.strokeStyle =
      "#84cc16";

    ctx.lineWidth = 2;

    ctx.globalAlpha =
      0.3 +
      assembleProgress *
      0.7;

    ctx.beginPath();

    ctx.moveTo(
      -piece.w * 0.25,
      0
    );

    ctx.lineTo(
      piece.w * 0.25,
      0
    );

    ctx.stroke();

    ctx.restore();
  }


  // ───────────────────────────────────────────────────────────────
  // SMALLER BROKEN PIECES
  // ───────────────────────────────────────────────────────────────

  for (
    let i = 0;
    i < 14;
    i++
  ) {
    const side =
      i % 2 === 0
        ? -1
        : 1;

    const startX =
      targetX +
      side *
      (
        55 +
        (i % 7) * 26
      );

    const startY =
      FLOOR_Y -
      5 -
      (i % 3) * 5;

    const targetPieceX =
      targetX +
      side *
      (
        18 +
        (i % 4) * 15
      );

    const targetPieceY =
      targetY -
      45 +
      (i % 5) * 25;

    const lift =
      Math.sin(
        assembleProgress *
        Math.PI
      ) *
      (
        30 +
        (i % 4) * 10
      );

    const x =
      startX +
      (
        targetPieceX -
        startX
      ) *
      eased;

    const y =
      startY +
      (
        targetPieceY -
        startY
      ) *
      eased -
      lift;

    ctx.save();

    ctx.translate(
      x,
      y
    );

    ctx.rotate(
      (
        i * 0.7 +
        frame * 0.03
      ) *
      (1 - eased)
    );

    ctx.fillStyle =
      i % 3 === 0
        ? "#a39a67"
        : i % 3 === 1
        ? "#315b3d"
        : "#173a2d";

    ctx.strokeStyle =
      "#0b2b22";

    ctx.lineWidth = 2;

    ctx.fillRect(
      -7,
      -5,
      14,
      10
    );

    ctx.strokeRect(
      -7,
      -5,
      14,
      10
    );

    ctx.restore();
  }


  // ───────────────────────────────────────────────────────────────
  // ENERGY STREAMS PULLING PIECES TOGETHER
  // ───────────────────────────────────────────────────────────────

  if (
    assembleProgress > 0 &&
    assembleProgress < 0.95
  ) {
    ctx.save();

    ctx.strokeStyle =
      "#a3e635";

    ctx.shadowColor =
      "#84cc16";

    ctx.shadowBlur = 14;

    ctx.lineWidth = 2;

    ctx.globalAlpha =
      0.25 +
      Math.sin(
        frame * 0.18
      ) *
      0.1;

    for (
      let i = 0;
      i < 8;
      i++
    ) {
      const angle =
        (
          i / 8
        ) *
        Math.PI *
        2 +
        frame *
        0.012;

      const radius =
        115 *
        (
          1 -
          assembleProgress
        ) +
        30;

      const x =
        targetX +
        Math.cos(
          angle
        ) *
        radius;

      const y =
        targetY +
        Math.sin(
          angle
        ) *
        radius *
        0.55;

      ctx.beginPath();

      ctx.moveTo(
        x,
        y
      );

      ctx.lineTo(
        targetX,
        targetY
      );

      ctx.stroke();
    }

    ctx.restore();
  }


  // ───────────────────────────────────────────────────────────────
  // CORE APPEARS NEAR END
  // ───────────────────────────────────────────────────────────────

  if (
    assembleProgress >
    0.58
  ) {
    const coreProgress =
      Math.min(
        1,
        (
          assembleProgress -
          0.58
        ) /
        0.42
      );

    ctx.save();

    ctx.globalAlpha =
      coreProgress;

    ctx.shadowColor =
      "#bef264";

    ctx.shadowBlur =
      15 +
      coreProgress *
      35;

    const core =
      ctx.createRadialGradient(
        targetX,
        targetY - 20,
        2,

        targetX,
        targetY - 20,
        32
      );

    core.addColorStop(
      0,
      "#ffffff"
    );

    core.addColorStop(
      0.22,
      "#ecfccb"
    );

    core.addColorStop(
      0.55,
      "#a3e635"
    );

    core.addColorStop(
      1,
      "rgba(54,83,20,0)"
    );

    ctx.fillStyle =
      core;

    ctx.beginPath();

    ctx.arc(
      targetX,
      targetY - 20,
      31,
      0,
      Math.PI * 2
    );

    ctx.fill();


    // Eye / core slit
    ctx.fillStyle =
      "#f7fee7";

    ctx.fillRect(
      targetX - 5,
      targetY - 38,
      10,
      36
    );

    ctx.restore();
  }


  // ───────────────────────────────────────────────────────────────
  // FINAL POWER-UP
  // ───────────────────────────────────────────────────────────────

  if (
    progress > 0.84
  ) {
    const complete =
      Math.min(
        1,
        (
          progress -
          0.84
        ) /
        0.16
      );

    ctx.save();

    ctx.globalAlpha =
      (
        1 -
        complete
      ) *
      0.45;

    const flash =
      ctx.createRadialGradient(
        targetX,
        targetY,
        10,

        targetX,
        targetY,
        170
      );

    flash.addColorStop(
      0,
      "rgba(236,252,203,0.85)"
    );

    flash.addColorStop(
      0.3,
      "rgba(163,230,53,0.4)"
    );

    flash.addColorStop(
      1,
      "rgba(132,204,22,0)"
    );

    ctx.fillStyle =
      flash;

    ctx.beginPath();

    ctx.arc(
      targetX,
      targetY,
      170,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
  }

  else if (effect === "calamitas_portal") {
    const px = (boss.state.entrancePortalX as number) ?? CANVAS_W * 0.72;
    const py = (boss.state.entrancePortalY as number) ?? FLOOR_Y - 145;
    const open = progress < 0.28
      ? Math.min(1, progress / 0.28)
      : Math.max(0, 1 - Math.max(0, progress - 0.78) / 0.22);

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(Math.max(0.05, open), Math.max(0.05, open));

    const portal = ctx.createRadialGradient(0, 0, 8, 0, 0, 88);
    portal.addColorStop(0, "rgba(5,0,15,0.98)");
    portal.addColorStop(0.55, "rgba(88,28,135,0.88)");
    portal.addColorStop(0.78, "rgba(217,70,239,0.7)");
    portal.addColorStop(1, "rgba(244,114,182,0)");
    ctx.fillStyle = portal;
    ctx.beginPath();
    ctx.ellipse(0, 0, 74, 110, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 5;
    ctx.shadowColor = "#e879f9";
    ctx.shadowBlur = 28;
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = r === 0 ? "#f0abfc" : r === 1 ? "#c026d3" : "#7e22ce";
      ctx.beginPath();
      ctx.ellipse(0, 0, 58 + r * 11, 92 + r * 8, frame * (0.012 + r * 0.004), 0.3, Math.PI * 1.75);
      ctx.stroke();
    }

    for (let i = 0; i < 12; i++) {
      const a = frame * 0.035 + i * Math.PI * 2 / 12;
      const rx = 82 + (i % 3) * 8;
      const ry = 115 + (i % 2) * 10;
      ctx.fillStyle = i % 2 === 0 ? "#f0abfc" : "#a855f7";
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  else if (effect === "lava_rise") {
    const q = Math.max(0, Math.min(1, (progress - 0.08) / 0.75));
    ctx.save();
    ctx.shadowColor = "#ff4500";
    ctx.shadowBlur = 20;
    for (let i = 0; i < 20; i++) {
      const x = cx + (i - 10) * 7;
      const y = FLOOR_Y - Math.sin(q * Math.PI) * (35 + (i % 6) * 9);
      ctx.globalAlpha = 0.25 + (i % 3) * 0.15;
      ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#f97316";
      ctx.beginPath();
      ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  else if (effect === "swamp_rise") {
    ctx.save();
    const q = Math.max(0, Math.min(1, progress / 0.82));
    for (let i = 0; i < 22; i++) {
      const x = cx + Math.sin(i * 1.7) * (25 + (i % 5) * 9);
      const y = FLOOR_Y - ((frame * 0.7 + i * 19) % (70 + q * 40));
      ctx.globalAlpha = 0.15 + q * 0.25;
      ctx.strokeStyle = i % 2 === 0 ? "#a3e635" : "#4ade80";
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 4), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  else if (effect === "blizzard_reveal") {
    ctx.save();
    const fade = 1 - Math.max(0, Math.min(1, (progress - 0.12) / 0.72));
    for (let i = 0; i < 50; i++) {
      const x = (i * 53 + frame * 5.2) % CANVAS_W;
      const y = 40 + (i * 31 + frame * 1.8) % (FLOOR_Y - 30);
      ctx.globalAlpha = 0.18 + fade * 0.5;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30 + (i % 4) * 8, y + 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  else if (effect === "crystal_assemble") {
    const q = Math.max(0, Math.min(1, (progress - 0.08) / 0.78));
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI * 2 / 18 + frame * 0.01;
      const radius = (1 - q) * (180 + (i % 5) * 20) + 35;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius * 0.55;
      ctx.globalAlpha = 0.3 + q * 0.45;
      ctx.fillStyle = i % 2 === 0 ? "#67e8f9" : "#c4b5fd";
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 11);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  else if (effect === "glitch_in") {
    ctx.save();
    const strength = 1 - Math.max(0, Math.min(1, progress / 0.8));
    for (let i = 0; i < 18; i++) {
      const width = 25 + (i % 5) * 18;
      const x = cx - 80 + ((i * 47 + frame * 9) % 160);
      const y = boss.pos.y + ((i * 29 + frame * 3) % Math.max(30, boss.def.h));
      ctx.globalAlpha = 0.15 + strength * 0.45;
      ctx.fillStyle = i % 3 === 0 ? "#22d3ee" : i % 3 === 1 ? "#ef4444" : "#a855f7";
      ctx.fillRect(x, y, width, 3 + (i % 2) * 2);
    }
    ctx.restore();
  }

  else if (effect === "astral_descend") {
    ctx.save();
    const targetX = (boss.state.entranceTargetX as number) + boss.def.w / 2;
    const targetY = (boss.state.entranceTargetY as number) + boss.def.h / 2;
    ctx.strokeStyle = `rgba(250,204,21,${0.35 + pulse * 0.25})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.ellipse(targetX, Math.max(65, targetY - 155), 92 + pulse * 8, 26 + pulse * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const a = i * 2.1 + frame * 0.025;
      ctx.fillStyle = i % 2 === 0 ? "#e879f9" : "#67e8f9";
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(targetX + Math.cos(a) * 110, targetY - 80 + Math.sin(a) * 70, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  else if (effect === "swarm_arrival") {
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const a = frame * 0.04 + i * 1.7;
      const r = 35 + (i % 7) * 10;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a * 1.3) * r * 0.55;
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 2.5, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3f2a08";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x + 3, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  else if (effect === "hell_charge") {
    ctx.save();
    for (let i = 0; i < 15; i++) {
      const x = boss.pos.x - i * 14;
      const y = FLOOR_Y - 8 - Math.abs(Math.sin(frame * 0.16 + i)) * 18;
      ctx.globalAlpha = Math.max(0, 0.55 - i * 0.03);
      ctx.fillStyle = i % 2 === 0 ? "#f97316" : "#dc2626";
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  else if (effect === "sky_drop" || effect === "lightning_drop") {
    ctx.save();
    const alpha = Math.max(0, 1 - progress * 0.7);
    const x = cx;
    ctx.globalAlpha = 0.35 + alpha * 0.45;
    ctx.strokeStyle = effect === "lightning_drop" ? "#e0f2fe" : "#bae6fd";
    ctx.lineWidth = effect === "lightning_drop" ? 5 : 3;
    ctx.shadowColor = "#7dd3fc";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y < Math.min(FLOOR_Y, cy); y += 24) {
      ctx.lineTo(x + Math.sin(y * 0.11 + frame * 0.4) * (effect === "lightning_drop" ? 10 : 4), y);
    }
    ctx.stroke();
    if (progress > 0.72) {
      drawImpactDust(cx, FLOOR_Y, "#dbeafe", Math.min(1, (progress - 0.72) / 0.18));
    }
    ctx.restore();
  }

  else if (effect === "spectral_form") {
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const a = i * 0.7 + frame * 0.03;
      const x = cx + Math.cos(a) * (30 + (i % 5) * 9);
      const y = cy + Math.sin(a * 1.2) * 55 - ((frame + i * 11) % 25);
      ctx.globalAlpha = 0.15 + progress * 0.35;
      ctx.fillStyle = i % 2 === 0 ? "#67e8f9" : "#99f6e4";
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}


// ═════════════════════════════════════════════════════════════════════════════
// BOSS DEATH ANIMATION SYSTEM
// ═════════════════════════════════════════════════════════════════════════════

export function getBossDeathDuration(bossId: string): number {
  const durations: Record<string, number> = {
    ukko: 260,
    sandworm: 250,
    temple_golem: 280,
    ocean_leviathan: 260,
    ignarath: 270,
    dragon_tyrant: 290,
    plague_bringer: 250,
    mirefall: 240,
    frost_titan: 270,
    crystallex: 270,
    shadow_golem: 280,
    void_leviathan: 300,
    zyx: 230,
    arachnia: 250,
    gorgath: 260,
    clawdian: 250,
    scylla: 280,
    eclipse_specter: 260,
    nexus: 250,
    seraphel: 260,
    malachar: 270,
    maledictus: 290,
    vharos: 320,
    cerberus: 300,
    satan: 330,
    obliterator: 360,
    calamitas: 560,
    cateus: 360,
    arceus: 420,
  };

  return durations[bossId] ?? 240;
}

export function drawBossDeathSequence(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number,
  drawSprite: () => void
) {
  const id = boss.def.id;
  const t = boss.deathTimer;
  const duration = getBossDeathDuration(id);

  const cx = boss.pos.x + boss.def.w / 2;
  const cy = boss.pos.y + boss.def.h / 2;

  const clamp01 = (v: number) =>
    Math.max(0, Math.min(1, v));

  const ease = (v: number) => {
    const q = clamp01(v);
    return q * q * (3 - 2 * q);
  };

  const progress = (
    start: number,
    end: number
  ) =>
    ease((t - start) / Math.max(1, end - start));

  const drawTransformed = (opts?: {
    x?: number;
    y?: number;
    rotation?: number;
    scaleX?: number;
    scaleY?: number;
    alpha?: number;
    filter?: string;
  }) => {
    const o = opts ?? {};

    ctx.save();

    ctx.globalAlpha *=
      o.alpha ?? 1;

    if (o.filter) {
      ctx.filter = o.filter;
    }

    ctx.translate(
      cx + (o.x ?? 0),
      cy + (o.y ?? 0)
    );

    ctx.rotate(
      o.rotation ?? 0
    );

    ctx.scale(
      o.scaleX ?? 1,
      o.scaleY ?? 1
    );

    ctx.translate(
      -cx,
      -cy
    );

    drawSprite();

    ctx.restore();
  };

  const scatter = (
    count: number,
    start: number,
    end: number,
    colors: string[],
    speed: number,
    gravity: number,
    size: number,
    riseOnly = false
  ) => {
    if (t < start || t > end) return;

    const p =
      clamp01(
        (t - start) /
        Math.max(1, end - start)
      );

    for (let i = 0; i < count; i++) {
      const a =
        i * 2.399 +
        (i % 4) * 0.21;

      const localSpeed =
        speed *
        (0.55 + (i % 7) * 0.09);

      const x =
        cx +
        Math.cos(a) *
          localSpeed *
          p;

      const y =
        riseOnly
          ? cy -
            p *
              localSpeed *
              (0.7 + (i % 5) * 0.12)
          : cy +
            Math.sin(a) *
              localSpeed *
              p +
            gravity *
              p *
              p;

      ctx.save();

      ctx.globalAlpha =
        Math.max(
          0,
          1 - p
        );

      ctx.fillStyle =
        colors[
          i %
          colors.length
        ];

      ctx.shadowColor =
        ctx.fillStyle;

      ctx.shadowBlur =
        i % 3 === 0
          ? 10
          : 0;

      ctx.translate(
        x,
        y
      );

      ctx.rotate(
        a +
        p *
          (2 + (i % 4))
      );

      const s =
        size +
        (i % 4) * 1.5;

      ctx.fillRect(
        -s / 2,
        -s / 2,
        s,
        s
      );

      ctx.restore();
    }
  };

  const radialFlash = (
    x: number,
    y: number,
    radius: number,
    inner: string,
    outer: string,
    alpha: number
  ) => {
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    const g =
      ctx.createRadialGradient(
        x,
        y,
        0,
        x,
        y,
        radius
      );

    g.addColorStop(
      0,
      inner
    );

    g.addColorStop(
      1,
      outer
    );

    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.arc(
      x,
      y,
      radius,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  };

  const ring = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    alpha: number,
    width = 4
  ) => {
    ctx.save();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;

    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      rx,
      ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    ctx.restore();
  };

  const bolt = (
    x: number,
    topY: number,
    bottomY: number,
    color: string,
    seed: number,
    alpha: number
  ) => {
    ctx.save();

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.moveTo(x, topY);

    const steps = 8;

    for (let i = 1; i <= steps; i++) {
      const q =
        i / steps;

      const y =
        topY +
        (bottomY - topY) *
          q;

      const jitter =
        Math.sin(
          seed * 3.17 +
          i * 2.31 +
          frame * 0.63
        ) *
        13;

      ctx.lineTo(
        x + jitter,
        y
      );
    }

    ctx.stroke();
    ctx.restore();
  };

  // Obliterator already has a bespoke multi-piece death sequence in bosses4.ts.
  // Keep that exact animation and only let this central system own its timing.
  if (id === "obliterator") {
    drawSprite();
    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // UKKO — electrical overload
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "ukko") {
    const overload =
      progress(0, 170);

    if (t < 180) {
      const shake =
        Math.sin(t * 1.35) *
        (2 + overload * 7);

      drawTransformed({
        x: shake,
        y:
          Math.cos(t * 1.1) *
          overload *
          3,
        scaleX:
          1 + Math.sin(t * 0.32) * 0.025 * overload,
        scaleY:
          1 - Math.sin(t * 0.32) * 0.02 * overload,
        filter:
          Math.floor(t / 5) % 2 === 0
            ? "brightness(2.4) saturate(0.5)"
            : "brightness(1.1)"
      });
    }

    if (t < 185) {
      bolt(
        cx - 28,
        Math.max(0, boss.pos.y - 120),
        cy + 40,
        "#dbeafe",
        1,
        0.45 + overload * 0.45
      );

      bolt(
        cx + 34,
        Math.max(0, boss.pos.y - 95),
        cy + 55,
        "#67e8f9",
        2,
        0.4 + overload * 0.4
      );
    }

    if (t >= 165) {
      const p =
        progress(165, 205);

      radialFlash(
        cx,
        cy,
        55 + p * 190,
        "#ffffff",
        "rgba(34,211,238,0)",
        1 - p
      );

      scatter(
        28,
        165,
        245,
        ["#dbeafe", "#67e8f9", "#22d3ee"],
        230,
        110,
        5
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // SANDWORM — violent thrash, then sinks beneath the desert
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "sandworm") {
    const sink =
      progress(45, 190);

    const thrash =
      1 - sink;

    if (t < 200) {
      drawTransformed({
        x:
          Math.sin(t * 0.45) *
          14 *
          thrash,
        y:
          sink *
          (boss.def.h + 70),
        rotation:
          Math.sin(t * 0.22) *
          0.09 *
          thrash,
        alpha:
          1 - progress(170, 205)
      });
    }

    const dustP =
      progress(20, 220);

    for (let i = 0; i < 26; i++) {
      const x =
        cx +
        Math.sin(i * 1.9) *
          (70 + dustP * 150);

      const y =
        FLOOR_Y -
        8 -
        Math.abs(
          Math.sin(
            i * 2.1 +
            t * 0.04
          )
        ) *
          (20 + dustP * 45);

      ctx.save();
      ctx.globalAlpha =
        Math.max(
          0,
          0.5 -
          dustP * 0.35
        );
      ctx.fillStyle =
        i % 2 === 0
          ? "#f59e0b"
          : "#fbbf24";
      ctx.beginPath();
      ctx.arc(
        x,
        y,
        5 + (i % 4) * 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // TEMPLE GOLEM — golden core failure and stone collapse
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "temple_golem") {
    const crack =
      progress(0, 120);

    if (t < 155) {
      drawTransformed({
        x:
          Math.sin(t * 0.72) *
          crack *
          5,
        rotation:
          Math.sin(t * 0.19) *
          crack *
          0.025,
        filter:
          Math.floor(t / 8) % 2 === 0
            ? "brightness(1.7)"
            : undefined
      });
    }

    if (t >= 100) {
      scatter(
        34,
        100,
        245,
        ["#8b521c", "#a65f1b", "#facc15", "#5b3417"],
        190,
        165,
        8
      );
    }

    const coreP =
      progress(105, 180);

    radialFlash(
      cx,
      boss.pos.y + 62,
      25 + coreP * 105,
      "#fff7b2",
      "rgba(245,158,11,0)",
      1 - coreP * 0.75
    );

    if (t >= 145 && t < 210) {
      ring(
        cx,
        FLOOR_Y - 4,
        30 + progress(145, 210) * 170,
        9 + progress(145, 210) * 24,
        "#facc15",
        1 - progress(145, 210)
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // OCEAN LEVIATHAN — loses buoyancy and sinks
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "ocean_leviathan") {
    const sink =
      progress(35, 205);

    if (t < 215) {
      drawTransformed({
        y:
          sink *
          (CANVAS_H - cy + 90),
        rotation:
          sink * 0.24,
        alpha:
          1 - progress(180, 220)
      });
    }

    for (let i = 0; i < 24; i++) {
      const p =
        progress(
          20 + (i % 6) * 5,
          220
        );

      const x =
        cx +
        Math.sin(i * 1.7) *
          (35 + p * 95);

      const y =
        cy +
        70 -
        p *
          (120 + (i % 5) * 20);

      ctx.save();
      ctx.globalAlpha =
        Math.max(0, 0.65 - p * 0.55);
      ctx.strokeStyle =
        "#a5f3fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        x,
        y,
        3 + (i % 4),
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // IGNARATH — magma overload into volcanic rock
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "ignarath") {
    const heat =
      progress(0, 150);

    if (t < 175) {
      drawTransformed({
        x:
          Math.sin(t * 0.5) *
          heat *
          5,
        filter:
          `brightness(${1 + heat * 1.6}) saturate(${1 + heat * 1.4})`
      });
    }

    scatter(
      36,
      90,
      245,
      ["#f97316", "#ef4444", "#facc15", "#431407"],
      220,
      175,
      7
    );

    if (t >= 145) {
      const p =
        progress(145, 205);

      radialFlash(
        cx,
        cy,
        45 + p * 180,
        "#fff7ed",
        "rgba(239,68,68,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // DRAGON TYRANT — wings fail, body crashes, fire leaks out
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "dragon_tyrant") {
    const fall =
      progress(40, 195);

    if (t < 210) {
      drawTransformed({
        x:
          fall * 34,
        y:
          fall *
          Math.max(
            0,
            FLOOR_Y - cy
          ),
        rotation:
          fall * 0.72,
        alpha:
          1 - progress(185, 220)
      });
    }

    scatter(
      30,
      35,
      245,
      ["#fb923c", "#f97316", "#ef4444", "#fde047"],
      180,
      -30,
      5,
      true
    );

    if (t >= 185 && t < 250) {
      ring(
        cx + 25,
        FLOOR_Y - 5,
        40 + progress(185, 250) * 180,
        10 + progress(185, 250) * 30,
        "#fb923c",
        1 - progress(185, 250)
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // PLAGUE BRINGER — toxic rupture
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "plague_bringer") {
    const swell =
      progress(0, 120);

    if (t < 150) {
      const pulse =
        Math.sin(t * 0.22) *
        0.05 *
        swell;

      drawTransformed({
        scaleX:
          1 + swell * 0.18 + pulse,
        scaleY:
          1 + swell * 0.12 - pulse,
        filter:
          `brightness(${1 + swell * 0.5})`
      });
    }

    for (let i = 0; i < 38; i++) {
      const p =
        progress(95, 235);

      const a =
        i * 2.1;

      const r =
        p *
        (55 + (i % 7) * 22);

      ctx.save();
      ctx.globalAlpha =
        Math.max(0, 0.52 - p * 0.36);
      ctx.fillStyle =
        i % 3 === 0
          ? "#bef264"
          : i % 3 === 1
          ? "#84cc16"
          : "#365314";
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a) * r,
        cy + Math.sin(a) * r * 0.65,
        8 + (i % 5) * 3,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // MIREFALL — melts back into the swamp
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "mirefall") {
    const melt =
      progress(20, 185);

    if (t < 200) {
      drawTransformed({
        y:
          melt *
          boss.def.h *
          0.55,
        scaleX:
          1 + melt * 0.55,
        scaleY:
          Math.max(
            0.08,
            1 - melt * 0.92
          ),
        alpha:
          1 - progress(165, 205)
      });
    }

    for (let i = 0; i < 20; i++) {
      const p =
        progress(55, 220);

      const x =
        cx +
        (i - 10) *
          (8 + p * 3);

      const y =
        FLOOR_Y -
        6 +
        Math.sin(
          i * 1.3 +
          frame * 0.04
        ) *
          4;

      ctx.save();
      ctx.globalAlpha =
        0.45 *
        (1 - p * 0.7);
      ctx.fillStyle =
        i % 2 === 0
          ? "#4d7c0f"
          : "#365314";
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        12 + p * 10,
        4 + p * 4,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // FROST TITAN — freezes solid, then shatters
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "frost_titan") {
    const freeze =
      progress(0, 105);

    if (t < 135) {
      drawTransformed({
        filter:
          `brightness(${1 + freeze * 0.8}) saturate(${1 - freeze * 0.65})`,
        x:
          Math.sin(t * 0.55) *
          freeze *
          2
      });
    }

    scatter(
      44,
      110,
      250,
      ["#e0f2fe", "#bae6fd", "#7dd3fc", "#ffffff"],
      230,
      135,
      6
    );

    if (t >= 105) {
      const p =
        progress(105, 185);

      radialFlash(
        cx,
        cy,
        40 + p * 175,
        "#ffffff",
        "rgba(125,211,252,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // CRYSTALLEX — crystalline fracture and shatter
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "crystallex") {
    const charge =
      progress(0, 125);

    if (t < 145) {
      drawTransformed({
        scaleX:
          1 + charge * 0.06,
        scaleY:
          1 + charge * 0.06,
        filter:
          `brightness(${1 + charge * 1.7}) saturate(${1 + charge * 0.4})`
      });
    }

    scatter(
      48,
      120,
      255,
      ["#cffafe", "#67e8f9", "#a5f3fc", "#e0f2fe"],
      255,
      105,
      6
    );

    if (t >= 120) {
      const p =
        progress(120, 190);

      radialFlash(
        cx,
        cy,
        35 + p * 190,
        "#ffffff",
        "rgba(34,211,238,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // SHADOW GOLEM — collapses into a singularity
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "shadow_golem") {
    const collapse =
      progress(35, 205);

    if (t < 215) {
      drawTransformed({
        scaleX:
          Math.max(
            0.04,
            1 - collapse * 0.96
          ),
        scaleY:
          Math.max(
            0.08,
            1 - collapse * 0.92
          ),
        rotation:
          collapse * 1.8,
        alpha:
          1 - progress(185, 215)
      });
    }

    for (let i = 0; i < 5; i++) {
      const p =
        progress(
          35 + i * 12,
          220
        );

      ring(
        cx,
        cy,
        100 * (1 - p) + 10,
        64 * (1 - p) + 7,
        i % 2 === 0
          ? "#a78bfa"
          : "#6d28d9",
        Math.max(0, 0.5 - p * 0.45),
        3
      );
    }

    if (t >= 195) {
      const p =
        progress(195, 235);

      radialFlash(
        cx,
        cy,
        15 + p * 150,
        "#c4b5fd",
        "rgba(76,29,149,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // VOID LEVIATHAN — space folds inward around it
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "void_leviathan") {
    const warp =
      progress(20, 225);

    if (t < 235) {
      drawTransformed({
        scaleX:
          Math.max(
            0.03,
            1 - warp * 0.97
          ),
        scaleY:
          1 + Math.sin(warp * Math.PI) * 0.75,
        rotation:
          Math.sin(t * 0.16) *
          warp *
          0.2,
        alpha:
          1 - progress(205, 240)
      });
    }

    for (let i = 0; i < 7; i++) {
      const p =
        progress(30 + i * 8, 245);

      ring(
        cx,
        cy,
        150 * (1 - p) + 12,
        90 * (1 - p) + 7,
        i % 2 === 0
          ? "#7c3aed"
          : "#c084fc",
        Math.max(0, 0.34 - p * 0.3),
        2
      );
    }

    if (t >= 215) {
      const p =
        progress(215, 270);

      radialFlash(
        cx,
        cy,
        20 + p * 230,
        "#e9d5ff",
        "rgba(88,28,135,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ZYX — wing failure and hive sparks
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "zyx") {
    const fall =
      progress(35, 175);

    if (t < 190) {
      drawTransformed({
        y:
          fall *
          Math.max(
            0,
            FLOOR_Y - cy
          ),
        rotation:
          Math.sin(t * 0.33) *
          (0.12 + fall * 0.22),
        alpha:
          1 - progress(165, 200)
      });
    }

    scatter(
      30,
      20,
      220,
      ["#fde047", "#facc15", "#a3e635", "#78350f"],
      180,
      110,
      4
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ARACHNIA — legs fail and web energy tears apart
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "arachnia") {
    const collapse =
      progress(35, 185);

    if (t < 200) {
      drawTransformed({
        y:
          collapse *
          boss.def.h *
          0.35,
        scaleY:
          Math.max(
            0.18,
            1 - collapse * 0.7
          ),
        rotation:
          Math.sin(t * 0.31) *
          collapse *
          0.08,
        alpha:
          1 - progress(175, 205)
      });
    }

    if (t >= 70 && t < 220) {
      const p =
        progress(70, 220);

      ctx.save();
      ctx.globalAlpha =
        Math.max(0, 0.5 - p * 0.35);
      ctx.strokeStyle = "#5eead4";
      ctx.lineWidth = 2;

      for (let i = 0; i < 14; i++) {
        const a =
          (i / 14) *
          Math.PI *
          2;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
          cx +
            Math.cos(a) *
              (55 + p * 150),
          cy +
            Math.sin(a) *
              (35 + p * 100)
        );
        ctx.stroke();
      }

      ctx.restore();
    }

    scatter(
      24,
      100,
      230,
      ["#5eead4", "#14b8a6", "#115e59"],
      180,
      105,
      4
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // GORGATH — armored guardian collapses
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "gorgath") {
    const fall =
      progress(45, 185);

    if (t < 205) {
      drawTransformed({
        y:
          fall *
          Math.max(
            0,
            FLOOR_Y - cy
          ) *
          0.7,
        rotation:
          -fall * 0.72,
        alpha:
          1 - progress(180, 210)
      });
    }

    scatter(
      26,
      95,
      230,
      ["#78716c", "#a8a29e", "#facc15"],
      170,
      150,
      7
    );

    if (t >= 175 && t < 235) {
      ring(
        cx - 30,
        FLOOR_Y - 4,
        35 + progress(175, 235) * 155,
        9 + progress(175, 235) * 25,
        "#d6d3d1",
        1 - progress(175, 235)
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // CLAWDIAN — shell fractures and body drops
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "clawdian") {
    const crack =
      progress(20, 115);

    const drop =
      progress(105, 190);

    if (t < 200) {
      drawTransformed({
        x:
          Math.sin(t * 0.5) *
          crack *
          4,
        y:
          drop *
          Math.max(
            0,
            FLOOR_Y - cy
          ) *
          0.6,
        rotation:
          drop * 0.5,
        alpha:
          1 - progress(180, 205)
      });
    }

    scatter(
      32,
      95,
      230,
      ["#ef4444", "#b91c1c", "#7f1d1d", "#64748b"],
      190,
      145,
      6
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // SCYLLA — Ceraunus storm discharge
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "scylla") {
    const surge =
      progress(0, 165);

    if (t < 190) {
      drawTransformed({
        x:
          Math.sin(t * 0.8) *
          surge *
          4,
        y:
          Math.cos(t * 0.54) *
          surge *
          2,
        filter:
          Math.floor(t / 6) % 2 === 0
            ? "brightness(2)"
            : undefined,
        alpha:
          1 - progress(165, 200)
      });
    }

    for (let i = 0; i < 4; i++) {
      bolt(
        cx - 55 + i * 36,
        Math.max(0, boss.pos.y - 90),
        FLOOR_Y,
        i % 2 === 0
          ? "#bae6fd"
          : "#facc15",
        i + 3,
        Math.max(
          0,
          0.55 - progress(130, 230) * 0.35
        )
      );
    }

    scatter(
      26,
      110,
      250,
      ["#bae6fd", "#67e8f9", "#facc15"],
      210,
      80,
      4
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ECLIPSE SPECTER — light and shadow tear apart
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "eclipse_specter") {
    const tear =
      progress(15, 190);

    if (t < 205) {
      const flick =
        Math.floor(t / 5) % 2;

      drawTransformed({
        x:
          flick
            ? tear * 7
            : -tear * 7,
        scaleX:
          1 + tear * 0.18,
        scaleY:
          1 - tear * 0.08,
        alpha:
          1 - progress(165, 210),
        filter:
          flick
            ? "brightness(2.4) saturate(0)"
            : "brightness(0.45) saturate(1.4)"
      });
    }

    scatter(
      36,
      70,
      235,
      ["#f8fafc", "#0f172a", "#67e8f9", "#94a3b8"],
      215,
      20,
      5
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // NEXUS — corrupted digital breakup
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "nexus") {
    const glitch =
      progress(0, 165);

    if (t < 175) {
      const slices = 8;

      for (let i = 0; i < slices; i++) {
        const y =
          boss.pos.y +
          (boss.def.h / slices) *
            i;

        const h =
          boss.def.h / slices +
          2;

        const offset =
          Math.sin(
            frame * 0.9 +
            i * 2.4
          ) *
          glitch *
          16;

        ctx.save();
        ctx.beginPath();
        ctx.rect(
          boss.pos.x - 30,
          y,
          boss.def.w + 60,
          h
        );
        ctx.clip();
        ctx.translate(
          offset,
          0
        );
        ctx.globalAlpha =
          1 - glitch * 0.25;
        drawSprite();
        ctx.restore();
      }
    }

    scatter(
      40,
      90,
      235,
      ["#22d3ee", "#ef4444", "#a855f7", "#0f172a"],
      220,
      90,
      4
    );

    if (t >= 155) {
      const p =
        progress(155, 210);

      radialFlash(
        cx,
        cy,
        25 + p * 170,
        "#ffffff",
        "rgba(168,85,247,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // SERAPHEL — dissolves upward into light
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "seraphel") {
    const ascend =
      progress(35, 205);

    if (t < 215) {
      drawTransformed({
        y:
          -ascend * 105,
        scaleX:
          1 - ascend * 0.16,
        scaleY:
          1 + ascend * 0.18,
        alpha:
          1 - progress(135, 215),
        filter:
          `brightness(${1 + ascend * 1.2})`
      });
    }

    scatter(
      42,
      30,
      240,
      ["#fef3c7", "#fde68a", "#facc15", "#ffffff"],
      170,
      0,
      4,
      true
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // MALACHAR — curse pulled into the ground
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "malachar") {
    const drain =
      progress(35, 205);

    if (t < 215) {
      drawTransformed({
        y:
          drain *
          boss.def.h *
          0.8,
        scaleX:
          1 - drain * 0.28,
        scaleY:
          1 + drain * 0.2,
        alpha:
          1 - progress(180, 220)
      });
    }

    for (let i = 0; i < 6; i++) {
      const p =
        progress(25 + i * 7, 225);

      ring(
        cx,
        FLOOR_Y - 4,
        135 * (1 - p) + 12,
        30 * (1 - p) + 5,
        i % 2 === 0
          ? "#e11d48"
          : "#7f1d1d",
        Math.max(
          0,
          0.38 - p * 0.32
        ),
        3
      );
    }

    scatter(
      28,
      70,
      240,
      ["#fb7185", "#be123c", "#881337"],
      170,
      150,
      4
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // MALEDICTUS — cursed emperor loses power and falls
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "maledictus") {
    const stagger =
      progress(0, 110);

    const fall =
      progress(105, 215);

    if (t < 225) {
      drawTransformed({
        x:
          Math.sin(t * 0.31) *
          stagger *
          5,
        y:
          fall *
          Math.max(
            0,
            FLOOR_Y - cy
          ) *
          0.75,
        rotation:
          fall * -0.62,
        alpha:
          1 - progress(200, 230)
      });
    }

    scatter(
      34,
      75,
      255,
      ["#67e8f9", "#34d399", "#d4af37", "#7f1d1d"],
      205,
      135,
      5
    );

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // VHAROS — stars collapse into a miniature galaxy, then burst
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "vharos") {
    const collapse =
      progress(35, 235);

    if (t < 245) {
      drawTransformed({
        scaleX:
          Math.max(
            0.05,
            1 - collapse * 0.95
          ),
        scaleY:
          Math.max(
            0.05,
            1 - collapse * 0.95
          ),
        rotation:
          collapse * 2.2,
        alpha:
          1 - progress(220, 250)
      });
    }

    for (let i = 0; i < 30; i++) {
      const p =
        progress(
          20 + (i % 6) * 5,
          245
        );

      const startR =
        120 + (i % 5) * 16;

      const r =
        startR *
        (1 - p);

      const a =
        i * 2.399 +
        p * 4.5;

      ctx.save();
      ctx.globalAlpha =
        Math.max(
          0,
          0.8 - p * 0.45
        );
      ctx.fillStyle =
        i % 2 === 0
          ? "#22d3ee"
          : "#f472b6";
      ctx.shadowColor =
        ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a) * r,
        cy + Math.sin(a) * r * 0.62,
        2 + (i % 3),
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    if (t >= 230) {
      const p =
        progress(230, 285);

      radialFlash(
        cx,
        cy,
        20 + p * 250,
        "#ffffff",
        "rgba(217,70,239,0)",
        1 - p
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // CERBERUS — hellfire dies head-by-head, then the beast crashes
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "cerberus") {
    const fail =
      progress(0, 145);

    const collapse =
      progress(125, 225);

    if (t < 235) {
      drawTransformed({
        x:
          Math.sin(t * 0.55) *
          fail *
          5,
        y:
          collapse *
          Math.max(
            0,
            FLOOR_Y - cy
          ) *
          0.7,
        rotation:
          collapse * 0.22,
        scaleY:
          1 - collapse * 0.25,
        alpha:
          1 - progress(210, 240)
      });
    }

    scatter(
      42,
      20,
      260,
      ["#f97316", "#ef4444", "#fde047", "#7f1d1d"],
      190,
      100,
      5
    );

    if (t >= 215 && t < 275) {
      ring(
        cx,
        FLOOR_Y - 5,
        45 + progress(215, 275) * 190,
        12 + progress(215, 275) * 32,
        "#f97316",
        1 - progress(215, 275)
      );
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // SATAN — becomes pure hellfire, then collapses to one dying ember
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "satan") {
    const burn =
      progress(0, 205);

    if (t < 220) {
      drawTransformed({
        scaleX:
          1 + burn * 0.15,
        scaleY:
          1 + burn * 0.22,
        alpha:
          1 - progress(185, 225),
        filter:
          `brightness(${1 + burn * 2.3}) saturate(${1 + burn * 1.4})`
      });
    }

    scatter(
      55,
      0,
      270,
      ["#fde047", "#f97316", "#dc2626", "#991b1b"],
      210,
      0,
      5,
      true
    );

    if (t >= 205 && t < 305) {
      const emberP =
        progress(205, 305);

      radialFlash(
        cx,
        FLOOR_Y - 28,
        55 * (1 - emberP) + 5,
        "#fff7ed",
        "rgba(220,38,38,0)",
        1 - emberP * 0.85
      );

      ctx.save();
      ctx.globalAlpha =
        1 - emberP;
      ctx.fillStyle = "#fb923c";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(
        cx,
        FLOOR_Y - 28,
        8 * (1 - emberP) + 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // CALAMITAS — catastrophic final collapse of chaos itself.
  // ───────────────────────────────────────────────────────────────────────────
  if (id === "calamitas") {
    const instability =
      progress(0, 250);

    const rupture =
      progress(180, 330);

    const collapse =
      progress(300, 405);

    const finalBlast =
      progress(405, 485);

    // ── STAGE 1: body violently destabilizes ────────────────────────────────
    if (t < 365) {
      const shakePower =
        3 +
        instability * 15 +
        rupture * 10;

      const stretch =
        Math.sin(t * 0.28) *
        (
          0.03 +
          instability * 0.09
        );

      drawTransformed({
        x:
          Math.sin(t * 1.7) *
          shakePower,

        y:
          Math.cos(t * 1.35) *
          shakePower *
          0.6,

        rotation:
          Math.sin(t * 0.33) *
          instability *
          0.08,

        scaleX:
          1 +
          stretch +
          rupture * 0.06,

        scaleY:
          1 -
          stretch +
          rupture * 0.08,

        filter:
          Math.floor(t / 3) % 2 === 0
            ? `brightness(${1.3 + instability * 2.2}) saturate(${1 + rupture * 1.5})`
            : `brightness(${0.85 + instability * 0.8}) saturate(${1 + rupture})`,

        alpha:
          1 -
          progress(340, 390)
      });
    }

    // ── STAGE 2: boss powers rip out in different colors ───────────────────
    const chaosColors = [
      "#67e8f9",
      "#f59e0b",
      "#facc15",
      "#22d3ee",
      "#f97316",
      "#ef4444",
      "#84cc16",
      "#4d7c0f",
      "#bae6fd",
      "#cffafe",
      "#8b5cf6",
      "#6d28d9",
      "#fde047",
      "#14b8a6",
      "#d6d3d1",
      "#fb7185",
      "#38bdf8",
      "#ffffff",
      "#a855f7",
      "#fde68a",
      "#be123c",
      "#34d399",
      "#f472b6",
      "#dc2626",
      "#fb923c",
      "#a3e635",
    ];

    if (t >= 55 && t <= 420) {
      for (
        let i = 0;
        i < chaosColors.length;
        i++
      ) {
        const delayed =
          clamp01(
            (
              t -
              55 -
              i * 4
            ) /
            240
          );

        if (delayed <= 0) {
          continue;
        }

        const angle =
          i * 2.399 +
          frame * 0.018 *
          (
            1 +
            rupture * 2.2
          );

        const radius =
          34 +
          delayed *
          (
            70 +
            (i % 6) * 15
          ) +
          Math.sin(
            frame * 0.08 +
            i
          ) *
          12;

        const px =
          cx +
          Math.cos(angle) *
          radius;

        const py =
          cy +
          Math.sin(angle) *
          radius *
          0.72;

        ctx.save();

        ctx.globalAlpha =
          Math.max(
            0,
            0.25 +
            delayed * 0.65 -
            collapse * 0.45
          );

        ctx.fillStyle =
          chaosColors[i];

        ctx.shadowColor =
          chaosColors[i];

        ctx.shadowBlur =
          12 +
          delayed * 22;

        ctx.beginPath();

        ctx.arc(
          px,
          py,
          3 +
          (i % 3) +
          delayed * 4,
          0,
          Math.PI * 2
        );

        ctx.fill();

        // Energy tendril back into Calamitas.
        ctx.strokeStyle =
          chaosColors[i];

        ctx.lineWidth =
          1 +
          delayed * 2;

        ctx.globalAlpha *= 0.65;

        ctx.beginPath();

        ctx.moveTo(
          px,
          py
        );

        ctx.lineTo(
          cx,
          cy
        );

        ctx.stroke();

        ctx.restore();
      }
    }

    // ── STAGE 3: nonstop random internal detonations ────────────────────────
    const blastTimes = [
      70, 92, 114, 138, 160,
      182, 203, 225, 246, 265,
      282, 298, 314, 330, 347,
      362, 378, 392
    ];

    for (
      let i = 0;
      i < blastTimes.length;
      i++
    ) {
      const start =
        blastTimes[i];

      if (
        t >= start &&
        t <= start + 34
      ) {
        const p =
          progress(
            start,
            start + 34
          );

        const angle =
          i * 2.17;

        const blastRadius =
          28 +
          (i % 5) * 12;

        const bx =
          cx +
          Math.cos(angle) *
          blastRadius;

        const by =
          cy +
          Math.sin(angle * 1.31) *
          (
            22 +
            (i % 4) * 9
          );

        radialFlash(
          bx,
          by,
          18 +
          p *
          (
            90 +
            (i % 4) * 20
          ),
          "#ffffff",
          i % 3 === 0
            ? "rgba(239,68,68,0)"
            : i % 3 === 1
            ? "rgba(168,85,247,0)"
            : "rgba(249,115,22,0)",
          1 - p
        );

        ring(
          bx,
          by,
          12 + p * 72,
          9 + p * 46,
          chaosColors[
            i %
            chaosColors.length
          ],
          1 - p,
          3
        );
      }
    }

    // ── STAGE 4: whole arena starts reacting ────────────────────────────────
    if (t >= 180 && t <= 430) {
      const storm =
        progress(180, 390);

      for (
        let i = 0;
        i < 28;
        i++
      ) {
        const a =
          (
            i / 28
          ) *
          Math.PI *
          2 +
          frame * 0.025 *
          (
            1 +
            storm * 2.5
          );

        const r =
          110 +
          storm * 210 +
          (i % 5) * 16;

        const x =
          cx +
          Math.cos(a) *
          r;

        const y =
          cy +
          Math.sin(a) *
          r *
          0.58;

        ctx.save();

        ctx.globalAlpha =
          0.18 +
          storm * 0.48;

        ctx.fillStyle =
          chaosColors[
            i %
            chaosColors.length
          ];

        ctx.shadowColor =
          ctx.fillStyle;

        ctx.shadowBlur = 12;

        ctx.fillRect(
          x - 3,
          y - 3,
          6 + (i % 3) * 2,
          6 + (i % 2) * 2
        );

        ctx.restore();
      }

      // Expanding and contracting chaos rings.
      for (
        let i = 0;
        i < 6;
        i++
      ) {
        const p =
          (
            storm +
            i * 0.14
          ) % 1;

        ring(
          cx,
          cy,
          55 +
          p * 260,
          36 +
          p * 155,
          chaosColors[
            (
              i * 4
            ) %
            chaosColors.length
          ],
          (1 - p) * 0.42,
          2 + (i % 3)
        );
      }
    }

    // ── EXTRA CHAOS: arena lightning, reality tears, and false detonations ────
    if (
      t >= 150 &&
      t <= 445
    ) {
      const chaosLevel =
        progress(
          150,
          390
        );

      // Violent lightning webs connecting random points around the arena.
      ctx.save();

      ctx.lineWidth =
        2 +
        chaosLevel * 2;

      ctx.shadowBlur =
        14 +
        chaosLevel * 18;

      for (
        let i = 0;
        i < 9;
        i++
      ) {
        const startX =
          (
            i * 137 +
            frame * (2 + i % 3)
          ) %
          CANVAS_W;

        const startY =
          35 +
          (
            (
              i * 83 +
              frame * (1 + i % 2)
            ) %
            Math.max(
              80,
              FLOOR_Y - 80
            )
          );

        const endX =
          CANVAS_W -
          (
            (
              i * 91 +
              frame * (3 + i % 2)
            ) %
            CANVAS_W
          );

        const endY =
          45 +
          (
            (
              i * 61 +
              frame * (2 + i % 4)
            ) %
            Math.max(
              80,
              FLOOR_Y - 90
            )
          );

        const color =
          chaosColors[
            (
              i * 5 +
              Math.floor(frame / 8)
            ) %
            chaosColors.length
          ];

        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.globalAlpha =
          0.12 +
          chaosLevel * 0.34;

        ctx.beginPath();
        ctx.moveTo(
          startX,
          startY
        );

        const steps = 7;

        for (
          let s = 1;
          s <= steps;
          s++
        ) {
          const q =
            s / steps;

          const jitterX =
            Math.sin(
              frame * 0.52 +
              i * 2.7 +
              s * 1.9
            ) *
            (
              13 +
              chaosLevel * 22
            );

          const jitterY =
            Math.cos(
              frame * 0.41 +
              i * 1.8 +
              s * 2.3
            ) *
            (
              8 +
              chaosLevel * 14
            );

          ctx.lineTo(
            startX +
            (endX - startX) * q +
            jitterX,
            startY +
            (endY - startY) * q +
            jitterY
          );
        }

        ctx.stroke();
      }

      ctx.restore();

      // Rotating chaos lances slicing across the arena.
      ctx.save();

      for (
        let i = 0;
        i < 5;
        i++
      ) {
        const angle =
          frame *
          (
            0.018 +
            i * 0.002
          ) +
          i * 1.27;

        const length =
          220 +
          chaosLevel * 260;

        const color =
          chaosColors[
            (
              i * 6 +
              3
            ) %
            chaosColors.length
          ];

        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur =
          16 +
          chaosLevel * 14;

        ctx.lineWidth =
          3 +
          (i % 2) * 2;

        ctx.globalAlpha =
          0.10 +
          chaosLevel * 0.20;

        ctx.beginPath();

        ctx.moveTo(
          cx -
          Math.cos(angle) *
          length,
          cy -
          Math.sin(angle) *
          length
        );

        ctx.lineTo(
          cx +
          Math.cos(angle) *
          length,
          cy +
          Math.sin(angle) *
          length
        );

        ctx.stroke();
      }

      ctx.restore();

      // Reality-tear strips make the whole screen look unstable.
      if (
        t >= 235 &&
        t <= 425
      ) {
        const tearStrength =
          progress(
            235,
            380
          );

        ctx.save();

        for (
          let i = 0;
          i < 7;
          i++
        ) {
          const stripY =
            (
              i * 73 +
              frame * (2 + i)
            ) %
            Math.max(
              1,
              FLOOR_Y - 20
            );

          const stripH =
            3 +
            (i % 3) * 3;

          const offset =
            Math.sin(
              frame * 0.63 +
              i * 2.1
            ) *
            (
              8 +
              tearStrength * 28
            );

          ctx.globalAlpha =
            0.06 +
            tearStrength * 0.11;

          ctx.fillStyle =
            chaosColors[
              (
                i * 4 +
                Math.floor(frame / 6)
              ) %
              chaosColors.length
            ];

          ctx.fillRect(
            offset,
            stripY,
            CANVAS_W,
            stripH
          );
        }

        ctx.restore();
      }

      // Three "false ending" blasts before the true final detonation.
      const falseBlastTimes =
        [305, 345, 385];

      for (
        let i = 0;
        i <
        falseBlastTimes.length;
        i++
      ) {
        const start =
          falseBlastTimes[i];

        if (
          t >= start &&
          t <= start + 46
        ) {
          const p =
            progress(
              start,
              start + 46
            );

          const angle =
            i * 2.4 +
            0.7;

          const bx =
            cx +
            Math.cos(angle) *
            (35 + i * 18);

          const by =
            cy +
            Math.sin(angle) *
            (28 + i * 12);

          radialFlash(
            bx,
            by,
            45 +
            p *
            (
              180 +
              i * 55
            ),
            "#ffffff",
            i % 2 === 0
              ? "rgba(239,68,68,0)"
              : "rgba(168,85,247,0)",
            0.85 -
            p * 0.65
          );

          for (
            let w = 0;
            w < 3;
            w++
          ) {
            const wave =
              clamp01(
                p -
                w * 0.13
              );

            if (
              wave <= 0
            ) {
              continue;
            }

            ring(
              bx,
              by,
              30 +
              wave * 220,
              18 +
              wave * 130,
              chaosColors[
                (
                  i * 7 +
                  w * 5
                ) %
                chaosColors.length
              ],
              (1 - wave) * 0.75,
              4
            );
          }
        }
      }
    }

    // ── STAGE 5: collapse toward a tiny chaos core ──────────────────────────
    if (
      t >= 300 &&
      t < 420
    ) {
      const p =
        progress(
          300,
          420
        );

      for (
        let i = 0;
        i < 42;
        i++
      ) {
        const a =
          i * 2.399 +
          frame * 0.06;

        const startR =
          220 +
          (i % 7) * 18;

        const r =
          startR *
          (1 - p);

        const color =
          chaosColors[
            i %
            chaosColors.length
          ];

        ctx.save();

        ctx.globalAlpha =
          0.2 +
          p * 0.65;

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;

        ctx.beginPath();

        ctx.arc(
          cx +
          Math.cos(a) *
          r,
          cy +
          Math.sin(a) *
          r *
          0.65,
          3 +
          (i % 3),
          0,
          Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
      }

      const corePulse =
        0.75 +
        Math.sin(
          frame * 0.35
        ) *
        0.25;

      radialFlash(
        cx,
        cy,
        28 +
        p * 72 *
        corePulse,
        "#ffffff",
        "rgba(168,85,247,0)",
        0.45 +
        p * 0.45
      );
    }

    // Brief near-silence: everything compresses to one tiny point.
    if (
      t >= 395 &&
      t < 420
    ) {
      ctx.save();

      ctx.globalAlpha =
        progress(
          395,
          420
        ) * 0.52;

      ctx.fillStyle = "#050008";

      ctx.fillRect(
        0,
        0,
        CANVAS_W,
        CANVAS_H
      );

      ctx.restore();

      radialFlash(
        cx,
        cy,
        12 +
        Math.sin(
          frame * 0.7
        ) * 4,
        "#ffffff",
        "rgba(255,255,255,0)",
        1
      );
    }

    // ── STAGE 6: THE FINAL CHAOS DETONATION ─────────────────────────────────
    if (t >= 420) {
      const p =
        progress(
          420,
          485
        );

      // Massive multi-layer explosion.
      radialFlash(
        cx,
        cy,
        70 +
        p * 520,
        "#ffffff",
        "rgba(168,85,247,0)",
        1 -
        p * 0.62
      );

      radialFlash(
        cx,
        cy,
        45 +
        p * 390,
        "#fff7ed",
        "rgba(239,68,68,0)",
        0.8 -
        p * 0.55
      );

      radialFlash(
        cx,
        cy,
        30 +
        p * 270,
        "#ffffff",
        "rgba(249,115,22,0)",
        0.85 -
        p * 0.7
      );

      // Several enormous shockwaves.
      for (
        let i = 0;
        i < 12;
        i++
      ) {
        const wave =
          clamp01(
            (
              t -
              420 -
              i * 5
            ) /
            75
          );

        if (wave <= 0) {
          continue;
        }

        ring(
          cx,
          cy,
          45 +
          wave * 430,
          28 +
          wave * 250,
          chaosColors[
            (
              i * 3
            ) %
            chaosColors.length
          ],
          (1 - wave) * 0.85,
          7 -
          Math.min(
            4,
            i
          )
        );
      }

      // Huge fragment burst.
      for (
        let i = 0;
        i < 130;
        i++
      ) {
        const a =
          (
            i / 130
          ) *
          Math.PI *
          2 +
          i * 0.21;

        const speed =
          130 +
          (i % 10) * 34;

        const distance =
          p * speed;

        const color =
          chaosColors[
            i %
            chaosColors.length
          ];

        ctx.save();

        ctx.globalAlpha =
          Math.max(
            0,
            1 -
            p * 0.85
          );

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;

        ctx.translate(
          cx +
          Math.cos(a) *
          distance,
          cy +
          Math.sin(a) *
          distance *
          0.72
        );

        ctx.rotate(
          a +
          p * 6
        );

        ctx.fillRect(
          -4,
          -4,
          8 +
          (i % 4) * 2,
          8 +
          (i % 3) * 2
        );

        ctx.restore();
      }

      // Hard white screen flash right at the peak.
      if (
        p > 0.08 &&
        p < 0.38
      ) {
        const flashAlpha =
          Math.sin(
            (
              p - 0.08
            ) /
            0.30 *
            Math.PI
          );

        ctx.save();

        ctx.globalAlpha =
          flashAlpha * 0.92;

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
          0,
          0,
          CANVAS_W,
          CANVAS_H
        );

        ctx.restore();
      }

      // Red/purple after-flash.
      if (
        p >= 0.32 &&
        p < 0.78
      ) {
        const after =
          Math.sin(
            (
              p - 0.32
            ) /
            0.46 *
            Math.PI
          );

        ctx.save();

        ctx.globalAlpha =
          after * 0.20;

        ctx.fillStyle =
          p < 0.55
            ? "#7f1d1d"
            : "#4c1d95";

        ctx.fillRect(
          0,
          0,
          CANVAS_W,
          CANVAS_H
        );

        ctx.restore();
      }
    }

    // ── STAGE 7: aftermath — fading chaos motes after Calamitas is gone ─────
    if (t >= 475) {
      const p =
        progress(
          475,
          560
        );

      for (
        let i = 0;
        i < 32;
        i++
      ) {
        const a =
          i * 2.399 +
          frame * 0.008;

        const r =
          80 +
          (i % 8) * 28 +
          p * 120;

        ctx.save();

        ctx.globalAlpha =
          Math.max(
            0,
            0.42 *
            (1 - p)
          );

        ctx.fillStyle =
          chaosColors[
            i %
            chaosColors.length
          ];

        ctx.beginPath();

        ctx.arc(
          cx +
          Math.cos(a) *
          r,
          cy +
          Math.sin(a) *
          r *
          0.62,
          2 +
          (i % 3),
          0,
          Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
      }
    }

    return;
  }

  // ───────────────────────────────────────────────────────────────────────────
  // FALLBACK — still gives any future boss a proper collapse instead of the
  // old generic 60-frame blinking fade.
  // ───────────────────────────────────────────────────────────────────────────
  const fallback =
    progress(0, duration - 55);

  drawTransformed({
    y:
      fallback * 60,
    rotation:
      fallback * 0.25,
    scaleX:
      1 - fallback * 0.18,
    scaleY:
      1 - fallback * 0.28,
    alpha:
      1 - fallback
  });

  scatter(
    24,
    70,
    duration - 15,
    ["#ffffff", "#94a3b8", "#64748b"],
    170,
    110,
    5
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// BOSS PHASE 2 TRANSFORMATION SYSTEM
// ═════════════════════════════════════════════════════════════════════════════

export function getBossPhase2Duration(bossId: string): number {
  const durations: Record<string, number> = {
    ukko: 180,
    sandworm: 200,
    temple_golem: 190,
    ocean_leviathan: 185,
    ignarath: 195,
    dragon_tyrant: 210,
    plague_bringer: 180,
    mirefall: 175,
    frost_titan: 200,
    crystallex: 195,
    shadow_golem: 210,
    void_leviathan: 220,
    zyx: 175,
    arachnia: 185,
    gorgath: 185,
    clawdian: 185,
    scylla: 205,
    eclipse_specter: 195,
    nexus: 185,
    seraphel: 190,
    malachar: 195,
    maledictus: 205,
    vharos: 220,
    cerberus: 215,
    satan: 235,
    obliterator: 225,
    calamitas: 260,
  };

  return durations[bossId] ?? 180;
}

export function drawBossPhase2Transformation(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number,
  drawSprite: () => void
) {
  const id = boss.def.id;
  const t =
    (boss.state.phaseTransformTimer as number | undefined) ??
    0;

  const duration =
    getBossPhase2Duration(id);

  const cx =
    boss.pos.x +
    boss.def.w / 2;

  const cy =
    boss.pos.y +
    boss.def.h / 2;

  const clamp01 = (v: number) =>
    Math.max(
      0,
      Math.min(1, v)
    );

  const smooth = (v: number) => {
    const q =
      clamp01(v);

    return (
      q *
      q *
      (3 - 2 * q)
    );
  };

  const progress = (
    start: number,
    end: number
  ) =>
    smooth(
      (t - start) /
      Math.max(
        1,
        end - start
      )
    );

  const whole =
    clamp01(
      t / duration
    );

  const drawTransformed = (opts?: {
    x?: number;
    y?: number;
    rotation?: number;
    scaleX?: number;
    scaleY?: number;
    alpha?: number;
    filter?: string;
  }) => {
    const o =
      opts ?? {};

    ctx.save();

    ctx.globalAlpha *=
      o.alpha ?? 1;

    if (o.filter) {
      ctx.filter =
        o.filter;
    }

    ctx.translate(
      cx + (o.x ?? 0),
      cy + (o.y ?? 0)
    );

    ctx.rotate(
      o.rotation ?? 0
    );

    ctx.scale(
      o.scaleX ?? 1,
      o.scaleY ?? 1
    );

    ctx.translate(
      -cx,
      -cy
    );

    drawSprite();

    ctx.restore();
  };

  const ring = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    alpha: number,
    width = 4
  ) => {
    ctx.save();

    ctx.globalAlpha =
      alpha;

    ctx.strokeStyle =
      color;

    ctx.lineWidth =
      width;

    ctx.shadowColor =
      color;

    ctx.shadowBlur =
      16;

    ctx.beginPath();

    ctx.ellipse(
      x,
      y,
      rx,
      ry,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();
    ctx.restore();
  };

  const radialFlash = (
    radius: number,
    inner: string,
    outer: string,
    alpha: number,
    x = cx,
    y = cy
  ) => {
    if (alpha <= 0) {
      return;
    }

    ctx.save();

    ctx.globalAlpha =
      alpha;

    const g =
      ctx.createRadialGradient(
        x,
        y,
        0,
        x,
        y,
        radius
      );

    g.addColorStop(
      0,
      inner
    );

    g.addColorStop(
      1,
      outer
    );

    ctx.fillStyle = g;

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      radius,
      0,
      Math.PI * 2
    );

    ctx.fill();
    ctx.restore();
  };

  const particles = (
    count: number,
    colorA: string,
    colorB: string,
    radius: number,
    speed: number,
    alpha = 0.75,
    upward = false
  ) => {
    for (
      let i = 0;
      i < count;
      i++
    ) {
      const a =
        i * 2.399 +
        frame * speed +
        (i % 3) * 0.2;

      const wobble =
        Math.sin(
          frame * 0.05 +
          i * 1.7
        ) *
        10;

      const r =
        radius *
        (
          0.55 +
          (i % 7) * 0.07
        );

      const x =
        cx +
        Math.cos(a) *
        r;

      const y =
        upward
          ? cy +
            50 -
            (
              (
                frame * 2.2 +
                i * 23
              ) %
              (boss.def.h + 150)
            )
          : cy +
            Math.sin(a) *
            r *
            0.65 +
            wobble;

      ctx.save();

      ctx.globalAlpha =
        alpha;

      ctx.fillStyle =
        i % 2 === 0
          ? colorA
          : colorB;

      ctx.shadowColor =
        ctx.fillStyle;

      ctx.shadowBlur =
        i % 3 === 0
          ? 10
          : 0;

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        2 + (i % 3),
        0,
        Math.PI * 2
      );

      ctx.fill();
      ctx.restore();
    }
  };

  const bolt = (
    x: number,
    color: string,
    seed: number,
    alpha: number
  ) => {
    ctx.save();

    ctx.globalAlpha =
      alpha;

    ctx.strokeStyle =
      color;

    ctx.lineWidth = 3;

    ctx.shadowColor =
      color;

    ctx.shadowBlur = 18;

    ctx.beginPath();

    ctx.moveTo(
      x,
      Math.max(
        0,
        boss.pos.y - 110
      )
    );

    for (
      let i = 1;
      i <= 9;
      i++
    ) {
      const q =
        i / 9;

      const y =
        Math.max(
          0,
          boss.pos.y - 110
        ) +
        (
          FLOOR_Y -
          Math.max(
            0,
            boss.pos.y - 110
          )
        ) *
        q;

      const jitter =
        Math.sin(
          seed * 2.71 +
          i * 2.13 +
          frame * 0.57
        ) *
        15;

      ctx.lineTo(
        x + jitter,
        y
      );
    }

    ctx.stroke();
    ctx.restore();
  };

  const finalBurst = (
    color: string,
    inner = "#ffffff"
  ) => {
    const start =
      duration - 42;

    if (t < start) {
      return;
    }

    const p =
      progress(
        start,
        duration
      );

    radialFlash(
      40 + p * 210,
      inner,
      color,
      1 - p * 0.8
    );

    ring(
      cx,
      cy,
      35 + p * 190,
      22 + p * 115,
      inner,
      1 - p,
      5
    );
  };

  // ── UKKO: storm overload ────────────────────────────────────────────────
  if (id === "ukko") {
    const charge =
      progress(0, 130);

    drawTransformed({
      x:
        Math.sin(t * 0.9) *
        charge *
        5,
      y:
        Math.cos(t * 0.72) *
        charge *
        3,
      filter:
        Math.floor(t / 6) % 2 === 0
          ? "brightness(2.2)"
          : "brightness(1.2)"
    });

    bolt(
      cx - 34,
      "#dbeafe",
      1,
      0.35 + charge * 0.55
    );

    bolt(
      cx + 38,
      "#67e8f9",
      3,
      0.3 + charge * 0.5
    );

    particles(
      24,
      "#dbeafe",
      "#22d3ee",
      90 + charge * 35,
      0.035
    );

    finalBurst(
      "rgba(34,211,238,0)"
    );

    return;
  }

  // ── SANDWORM: sinks, then violently re-emerges ──────────────────────────
  if (id === "sandworm") {
    const sink =
      progress(0, 85);

    const emerge =
      progress(85, 165);

    const yOffset =
      sink *
      boss.def.h *
      0.7 -
      emerge *
      boss.def.h *
      0.7;

    drawTransformed({
      y:
        yOffset,
      rotation:
        Math.sin(t * 0.22) *
        0.08 *
        (1 - emerge * 0.7),
      scaleX:
        1 + emerge * 0.08,
      scaleY:
        1 + emerge * 0.12
    });

    particles(
      34,
      "#f59e0b",
      "#fbbf24",
      125,
      0.016
    );

    ring(
      cx,
      FLOOR_Y - 5,
      45 + whole * 155,
      10 + whole * 28,
      "#fbbf24",
      0.5 * (1 - whole * 0.45)
    );

    finalBurst(
      "rgba(245,158,11,0)",
      "#fff7ed"
    );

    return;
  }

  // ── TEMPLE GOLEM: core ignition and lifted stone ────────────────────────
  if (id === "temple_golem") {
    const charge =
      progress(0, 145);

    drawTransformed({
      x:
        Math.sin(t * 0.55) *
        charge *
        3,
      scaleX:
        1 + charge * 0.04,
      scaleY:
        1 + charge * 0.04,
      filter:
        `brightness(${1 + charge * 0.75})`
    });

    radialFlash(
      35 + charge * 75,
      "#fff7b2",
      "rgba(245,158,11,0)",
      0.45 + charge * 0.3,
      cx,
      boss.pos.y + 62
    );

    particles(
      28,
      "#facc15",
      "#8b521c",
      105,
      0.012,
      0.75,
      true
    );

    finalBurst(
      "rgba(245,158,11,0)",
      "#fff7b2"
    );

    return;
  }

  // ── OCEAN LEVIATHAN: water vortex and pressure surge ────────────────────
  if (id === "ocean_leviathan") {
    const surge =
      progress(0, 145);

    drawTransformed({
      y:
        Math.sin(t * 0.08) *
        (3 + surge * 7),
      scaleX:
        1 + surge * 0.08,
      scaleY:
        1 - surge * 0.03,
      filter:
        `brightness(${1 + surge * 0.45})`
    });

    for (
      let i = 0;
      i < 4;
      i++
    ) {
      const p =
        (
          whole +
          i * 0.17
        ) % 1;

      ring(
        cx,
        FLOOR_Y - 8,
        35 + p * 190,
        9 + p * 35,
        "#67e8f9",
        (1 - p) * 0.45,
        3
      );
    }

    particles(
      30,
      "#cffafe",
      "#22d3ee",
      115,
      0.018
    );

    finalBurst(
      "rgba(34,211,238,0)"
    );

    return;
  }

  // ── IGNARATH: magma armor erupts ─────────────────────────────────────────
  if (id === "ignarath") {
    const heat =
      progress(0, 150);

    drawTransformed({
      x:
        Math.sin(t * 0.62) *
        heat *
        4,
      scaleX:
        1 + heat * 0.06,
      scaleY:
        1 + heat * 0.08,
      filter:
        `brightness(${1 + heat * 1.1}) saturate(${1 + heat * 0.9})`
    });

    particles(
      38,
      "#fde047",
      "#f97316",
      110 + heat * 30,
      0.022,
      0.85,
      true
    );

    radialFlash(
      45 + heat * 95,
      "#fff7ed",
      "rgba(239,68,68,0)",
      0.35 + heat * 0.3
    );

    finalBurst(
      "rgba(239,68,68,0)",
      "#fff7ed"
    );

    return;
  }

  // ── DRAGON TYRANT: wings flare and tyrant roar ──────────────────────────
  if (id === "dragon_tyrant") {
    const power =
      progress(0, 160);

    drawTransformed({
      y:
        -Math.sin(
          whole *
          Math.PI
        ) *
        18,
      scaleX:
        1 + power * 0.13,
      scaleY:
        1 + power * 0.06,
      filter:
        `brightness(${1 + power * 0.55})`
    });

    particles(
      36,
      "#fde047",
      "#ef4444",
      130,
      0.025,
      0.8,
      true
    );

    ring(
      cx,
      cy,
      60 + power * 90,
      40 + power * 55,
      "#fb923c",
      0.45 * (1 - whole * 0.35)
    );

    finalBurst(
      "rgba(239,68,68,0)",
      "#fff7ed"
    );

    return;
  }

  // ── PLAGUE BRINGER: toxic bloom ──────────────────────────────────────────
  if (id === "plague_bringer") {
    const bloom =
      progress(0, 135);

    drawTransformed({
      scaleX:
        1 + bloom * 0.12,
      scaleY:
        1 + bloom * 0.09,
      filter:
        `brightness(${1 + bloom * 0.35}) saturate(${1 + bloom * 0.8})`
    });

    for (
      let i = 0;
      i < 34;
      i++
    ) {
      const a =
        i * 2.1 +
        frame * 0.012;

      const r =
        45 +
        bloom *
        (
          55 +
          (i % 6) * 13
        );

      ctx.save();

      ctx.globalAlpha =
        0.18 +
        bloom * 0.18;

      ctx.fillStyle =
        i % 2 === 0
          ? "#a3e635"
          : "#365314";

      ctx.beginPath();

      ctx.arc(
        cx +
        Math.cos(a) *
        r,
        cy +
        Math.sin(a) *
        r *
        0.65,
        8 + (i % 4) * 3,
        0,
        Math.PI * 2
      );

      ctx.fill();
      ctx.restore();
    }

    finalBurst(
      "rgba(132,204,22,0)",
      "#ecfccb"
    );

    return;
  }

  // ── MIREFALL: absorbs the swamp and reforms ──────────────────────────────
  if (id === "mirefall") {
    const collapse =
      progress(0, 75);

    const reform =
      progress(75, 150);

    drawTransformed({
      y:
        collapse * 28 -
        reform * 28,
      scaleX:
        1 +
        collapse * 0.45 -
        reform * 0.35,
      scaleY:
        1 -
        collapse * 0.42 +
        reform * 0.38,
      filter:
        `brightness(${1 + reform * 0.45})`
    });

    particles(
      28,
      "#84cc16",
      "#3f6212",
      115,
      0.014
    );

    for (
      let i = 0;
      i < 3;
      i++
    ) {
      const p =
        (
          whole +
          i * 0.25
        ) % 1;

      ring(
        cx,
        FLOOR_Y - 4,
        35 + p * 150,
        8 + p * 26,
        "#65a30d",
        (1 - p) * 0.4,
        3
      );
    }

    finalBurst(
      "rgba(101,163,13,0)",
      "#ecfccb"
    );

    return;
  }

  // ── FROST TITAN: flash-freeze armor-up ───────────────────────────────────
  if (id === "frost_titan") {
    const freeze =
      progress(0, 150);

    drawTransformed({
      x:
        Math.sin(t * 0.45) *
        freeze *
        2,
      scaleX:
        1 + freeze * 0.05,
      scaleY:
        1 + freeze * 0.05,
      filter:
        `brightness(${1 + freeze * 0.9}) saturate(${1 - freeze * 0.55})`
    });

    particles(
      42,
      "#ffffff",
      "#7dd3fc",
      120 + freeze * 25,
      0.02
    );

    radialFlash(
      45 + freeze * 110,
      "#ffffff",
      "rgba(125,211,252,0)",
      0.28 + freeze * 0.35
    );

    finalBurst(
      "rgba(125,211,252,0)"
    );

    return;
  }

  // ── CRYSTALLEX: crystalline resonance ────────────────────────────────────
  if (id === "crystallex") {
    const resonance =
      progress(0, 150);

    for (
      let ghost = 2;
      ghost >= 1;
      ghost--
    ) {
      drawTransformed({
        x:
          Math.sin(
            frame * 0.17 +
            ghost
          ) *
          resonance *
          7 *
          ghost,
        alpha:
          0.10 *
          resonance,
        filter:
          "brightness(2)"
      });
    }

    drawTransformed({
      scaleX:
        1 + resonance * 0.07,
      scaleY:
        1 + resonance * 0.07,
      filter:
        `brightness(${1 + resonance * 1.25})`
    });

    particles(
      36,
      "#cffafe",
      "#67e8f9",
      125,
      0.025
    );

    finalBurst(
      "rgba(34,211,238,0)"
    );

    return;
  }

  // ── SHADOW GOLEM: void shell consumes the body ───────────────────────────
  if (id === "shadow_golem") {
    const darkness =
      progress(0, 160);

    drawTransformed({
      scaleX:
        1 -
        Math.sin(
          darkness *
          Math.PI
        ) *
        0.12,
      scaleY:
        1 +
        Math.sin(
          darkness *
          Math.PI
        ) *
        0.16,
      filter:
        `brightness(${1 - darkness * 0.45}) saturate(${1 + darkness * 0.6})`
    });

    for (
      let i = 0;
      i < 5;
      i++
    ) {
      const p =
        (
          whole +
          i * 0.16
        ) % 1;

      ring(
        cx,
        cy,
        145 * (1 - p) + 20,
        90 * (1 - p) + 12,
        i % 2 === 0
          ? "#a78bfa"
          : "#4c1d95",
        (1 - p) * 0.45,
        3
      );
    }

    radialFlash(
      45 + darkness * 70,
      "#c4b5fd",
      "rgba(76,29,149,0)",
      0.35
    );

    finalBurst(
      "rgba(76,29,149,0)",
      "#e9d5ff"
    );

    return;
  }

  // ── VOID LEVIATHAN: body warps through a void aperture ───────────────────
  if (id === "void_leviathan") {
    const warp =
      progress(0, 175);

    drawTransformed({
      scaleX:
        1 -
        Math.sin(
          warp *
          Math.PI
        ) *
        0.55,
      scaleY:
        1 +
        Math.sin(
          warp *
          Math.PI
        ) *
        0.5,
      rotation:
        Math.sin(t * 0.16) *
        warp *
        0.08,
      filter:
        `brightness(${1 + warp * 0.55})`
    });

    for (
      let i = 0;
      i < 7;
      i++
    ) {
      const p =
        (
          whole +
          i * 0.11
        ) % 1;

      ring(
        cx,
        cy,
        165 * (1 - p) + 14,
        95 * (1 - p) + 9,
        i % 2 === 0
          ? "#c084fc"
          : "#7c3aed",
        (1 - p) * 0.42,
        2
      );
    }

    particles(
      30,
      "#c084fc",
      "#4c1d95",
      135,
      0.028
    );

    finalBurst(
      "rgba(88,28,135,0)",
      "#f3e8ff"
    );

    return;
  }

  // ── ZYX: hive swarm frenzy ───────────────────────────────────────────────
  if (id === "zyx") {
    const frenzy =
      progress(0, 130);

    drawTransformed({
      x:
        Math.sin(t * 0.7) *
        frenzy *
        7,
      y:
        Math.cos(t * 0.55) *
        frenzy *
        5,
      scaleX:
        1 + frenzy * 0.08,
      scaleY:
        1 + frenzy * 0.08,
      filter:
        `brightness(${1 + frenzy * 0.6})`
    });

    particles(
      42,
      "#fde047",
      "#a3e635",
      130,
      0.045
    );

    finalBurst(
      "rgba(250,204,21,0)",
      "#fef9c3"
    );

    return;
  }

  // ── ARACHNIA: teal web cocoon tears open ────────────────────────────────
  if (id === "arachnia") {
    const cocoon =
      progress(0, 95);

    const breakOut =
      progress(95, 155);

    drawTransformed({
      scaleX:
        1 -
        cocoon * 0.13 +
        breakOut * 0.18,
      scaleY:
        1 +
        cocoon * 0.18 -
        breakOut * 0.06,
      filter:
        `brightness(${1 + breakOut * 0.6})`
    });

    ctx.save();

    ctx.globalAlpha =
      0.65 *
      (
        1 -
        breakOut
      );

    ctx.strokeStyle =
      "#5eead4";

    ctx.lineWidth = 2;

    for (
      let i = 0;
      i < 16;
      i++
    ) {
      const a =
        (
          i / 16
        ) *
        Math.PI *
        2 +
        frame * 0.006;

      ctx.beginPath();

      ctx.moveTo(
        cx +
        Math.cos(a) *
        25,
        cy +
        Math.sin(a) *
        18
      );

      ctx.lineTo(
        cx +
        Math.cos(a) *
        (95 + cocoon * 25),
        cy +
        Math.sin(a) *
        (70 + cocoon * 18)
      );

      ctx.stroke();
    }

    ctx.restore();

    particles(
      26,
      "#5eead4",
      "#14b8a6",
      115,
      0.03
    );

    finalBurst(
      "rgba(20,184,166,0)",
      "#ccfbf1"
    );

    return;
  }

  // ── GORGATH: temple runes ignite ─────────────────────────────────────────
  if (id === "gorgath") {
    const charge =
      progress(0, 140);

    drawTransformed({
      y:
        -Math.sin(
          whole *
          Math.PI
        ) *
        12,
      scaleX:
        1 + charge * 0.05,
      scaleY:
        1 + charge * 0.05,
      filter:
        `brightness(${1 + charge * 0.65})`
    });

    radialFlash(
      45 + charge * 90,
      "#fff7b2",
      "rgba(250,204,21,0)",
      0.32 + charge * 0.25
    );

    particles(
      28,
      "#facc15",
      "#fde68a",
      115,
      0.018
    );

    finalBurst(
      "rgba(250,204,21,0)",
      "#fff7b2"
    );

    return;
  }

  // ── CLAWDIAN: shell enters rage state ───────────────────────────────────
  if (id === "clawdian") {
    const rage =
      progress(0, 140);

    drawTransformed({
      x:
        Math.sin(t * 0.68) *
        rage *
        5,
      scaleX:
        1 + rage * 0.09,
      scaleY:
        1 + rage * 0.06,
      filter:
        `brightness(${1 + rage * 0.6}) saturate(${1 + rage * 0.8})`
    });

    particles(
      32,
      "#fb7185",
      "#f97316",
      120,
      0.03
    );

    ring(
      cx,
      cy,
      55 + rage * 80,
      42 + rage * 50,
      "#fb7185",
      0.42
    );

    finalBurst(
      "rgba(239,68,68,0)",
      "#ffe4e6"
    );

    return;
  }

  // ── SCYLLA: storm crown overload ─────────────────────────────────────────
  if (id === "scylla") {
    const storm =
      progress(0, 155);

    drawTransformed({
      x:
        Math.sin(t * 0.82) *
        storm *
        4,
      y:
        Math.cos(t * 0.66) *
        storm *
        3,
      filter:
        Math.floor(t / 7) % 2 === 0
          ? "brightness(2)"
          : "brightness(1.1)"
    });

    for (
      let i = 0;
      i < 4;
      i++
    ) {
      bolt(
        cx - 54 + i * 36,
        i % 2 === 0
          ? "#bae6fd"
          : "#facc15",
        i + 5,
        0.3 + storm * 0.45
      );
    }

    particles(
      28,
      "#bae6fd",
      "#facc15",
      120,
      0.026
    );

    finalBurst(
      "rgba(56,189,248,0)"
    );

    return;
  }

  // ── ECLIPSE SPECTER: light and darkness overlap ─────────────────────────
  if (id === "eclipse_specter") {
    const eclipse =
      progress(0, 150);

    const flick =
      Math.floor(t / 6) % 2;

    drawTransformed({
      x:
        flick
          ? eclipse * 5
          : -eclipse * 5,
      scaleX:
        1 + eclipse * 0.06,
      scaleY:
        1 + eclipse * 0.06,
      filter:
        flick
          ? "brightness(2.2) saturate(0)"
          : "brightness(0.45) saturate(1.5)"
    });

    ring(
      cx,
      cy,
      105 - eclipse * 55,
      105 - eclipse * 55,
      "#f8fafc",
      0.55,
      5
    );

    ring(
      cx,
      cy,
      72 + eclipse * 45,
      72 + eclipse * 45,
      "#0f172a",
      0.5,
      7
    );

    particles(
      30,
      "#f8fafc",
      "#334155",
      120,
      0.023
    );

    finalBurst(
      "rgba(15,23,42,0)",
      "#ffffff"
    );

    return;
  }

  // ── NEXUS: corruption spikes and digital desync ─────────────────────────
  if (id === "nexus") {
    const glitch =
      progress(0, 145);

    const slices = 8;

    for (
      let i = 0;
      i < slices;
      i++
    ) {
      const y =
        boss.pos.y +
        (
          boss.def.h /
          slices
        ) *
        i;

      const h =
        boss.def.h /
        slices +
        2;

      const offset =
        Math.sin(
          frame * 0.9 +
          i * 2.4
        ) *
        glitch *
        13;

      ctx.save();

      ctx.beginPath();

      ctx.rect(
        boss.pos.x - 30,
        y,
        boss.def.w + 60,
        h
      );

      ctx.clip();

      ctx.translate(
        offset,
        0
      );

      ctx.globalAlpha =
        0.9;

      drawSprite();

      ctx.restore();
    }

    particles(
      34,
      "#22d3ee",
      "#ef4444",
      125,
      0.035
    );

    finalBurst(
      "rgba(168,85,247,0)"
    );

    return;
  }

  // ── SERAPHEL: radiant ascension flare ───────────────────────────────────
  if (id === "seraphel") {
    const radiant =
      progress(0, 145);

    drawTransformed({
      y:
        -Math.sin(
          whole *
          Math.PI
        ) *
        22,
      scaleX:
        1 + radiant * 0.08,
      scaleY:
        1 + radiant * 0.12,
      filter:
        `brightness(${1 + radiant * 1.1})`
    });

    particles(
      40,
      "#fef3c7",
      "#facc15",
      130,
      0.018,
      0.8,
      true
    );

    radialFlash(
      55 + radiant * 120,
      "#ffffff",
      "rgba(250,204,21,0)",
      0.28 + radiant * 0.28
    );

    finalBurst(
      "rgba(250,204,21,0)"
    );

    return;
  }

  // ── MALACHAR: curse seal breaks ──────────────────────────────────────────
  if (id === "malachar") {
    const curse =
      progress(0, 150);

    drawTransformed({
      x:
        Math.sin(t * 0.52) *
        curse *
        4,
      scaleX:
        1 + curse * 0.05,
      scaleY:
        1 + curse * 0.07,
      filter:
        `brightness(${1 + curse * 0.5}) saturate(${1 + curse * 0.8})`
    });

    for (
      let i = 0;
      i < 5;
      i++
    ) {
      const p =
        (
          whole +
          i * 0.15
        ) % 1;

      ring(
        cx,
        FLOOR_Y - 4,
        150 * (1 - p) + 18,
        35 * (1 - p) + 7,
        i % 2 === 0
          ? "#fb7185"
          : "#881337",
        (1 - p) * 0.45,
        3
      );
    }

    particles(
      30,
      "#fb7185",
      "#881337",
      120,
      0.026
    );

    finalBurst(
      "rgba(190,24,93,0)",
      "#ffe4e6"
    );

    return;
  }

  // ── MALEDICTUS: curse emperor unleashes spectral power ──────────────────
  if (id === "maledictus") {
    const power =
      progress(0, 155);

    drawTransformed({
      y:
        -Math.sin(
          whole *
          Math.PI
        ) *
        24,
      scaleX:
        1 + power * 0.10,
      scaleY:
        1 + power * 0.08,
      filter:
        `brightness(${1 + power * 0.7})`
    });

    ring(
      cx,
      cy,
      55 + power * 95,
      72 + power * 75,
      "#67e8f9",
      0.4,
      4
    );

    particles(
      36,
      "#67e8f9",
      "#34d399",
      135,
      0.03
    );

    finalBurst(
      "rgba(16,185,129,0)",
      "#d9fffb"
    );

    return;
  }

  // ── VHAROS: halo ignites and galaxies accelerate ─────────────────────────
  if (id === "vharos") {
    const cosmic =
      progress(0, 170);

    drawTransformed({
      y:
        -Math.sin(
          whole *
          Math.PI
        ) *
        18,
      scaleX:
        1 + cosmic * 0.07,
      scaleY:
        1 + cosmic * 0.07,
      filter:
        `brightness(${1 + cosmic * 0.65})`
    });

    for (
      let i = 0;
      i < 4;
      i++
    ) {
      ring(
        cx,
        cy,
        55 + i * 25 + cosmic * 30,
        28 + i * 14 + cosmic * 18,
        i % 2 === 0
          ? "#22d3ee"
          : "#f472b6",
        0.32,
        3
      );
    }

    particles(
      42,
      "#22d3ee",
      "#f472b6",
      145,
      0.045
    );

    finalBurst(
      "rgba(217,70,239,0)",
      "#ffffff"
    );

    return;
  }

  // ── CERBERUS: three hellfire hearts ignite ───────────────────────────────
  if (id === "cerberus") {
    const inferno =
      progress(0, 165);

    drawTransformed({
      x:
        Math.sin(t * 0.58) *
        inferno *
        4,
      scaleX:
        1 + inferno * 0.07,
      scaleY:
        1 + inferno * 0.06,
      filter:
        `brightness(${1 + inferno * 0.75}) saturate(${1 + inferno * 0.8})`
    });

    for (
      let i = -1;
      i <= 1;
      i++
    ) {
      radialFlash(
        25 + inferno * 35,
        "#fff7ed",
        "rgba(239,68,68,0)",
        0.35 + inferno * 0.25,
        cx + i * 34,
        boss.pos.y + 32
      );
    }

    particles(
      44,
      "#f97316",
      "#ef4444",
      135,
      0.032,
      0.8,
      true
    );

    finalBurst(
      "rgba(220,38,38,0)",
      "#fff7ed"
    );

    return;
  }

  // ── SATAN: throne-fire coronation ────────────────────────────────────────
  if (id === "satan") {
    const hell =
      progress(0, 180);

    drawTransformed({
      y:
        -Math.sin(
          whole *
          Math.PI
        ) *
        20,
      scaleX:
        1 + hell * 0.10,
      scaleY:
        1 + hell * 0.14,
      filter:
        `brightness(${1 + hell * 1.1}) saturate(${1 + hell * 1.1})`
    });

    particles(
      58,
      "#fde047",
      "#dc2626",
      155,
      0.034,
      0.88,
      true
    );

    radialFlash(
      60 + hell * 130,
      "#fff7ed",
      "rgba(220,38,38,0)",
      0.25 + hell * 0.28
    );

    if (
      t > 120
    ) {
      ctx.save();

      ctx.globalAlpha =
        0.10 +
        hell * 0.08;

      ctx.fillStyle =
        "#7f1d1d";

      ctx.fillRect(
        0,
        0,
        CANVAS_W,
        CANVAS_H
      );

      ctx.restore();
    }

    finalBurst(
      "rgba(220,38,38,0)",
      "#ffffff"
    );

    return;
  }

  // ── OBLITERATOR: halves unseal and core overclocks ──────────────────────
  if (id === "obliterator") {
    const unseal =
      progress(0, 125);

    const relock =
      progress(125, 185);

    const split =
      52 *
      unseal *
      (1 - relock);

    // Left half.
    ctx.save();

    ctx.beginPath();

    ctx.rect(
      0,
      0,
      cx,
      CANVAS_H
    );

    ctx.clip();

    ctx.translate(
      -split,
      0
    );

    drawSprite();

    ctx.restore();

    // Right half.
    ctx.save();

    ctx.beginPath();

    ctx.rect(
      cx,
      0,
      CANVAS_W - cx,
      CANVAS_H
    );

    ctx.clip();

    ctx.translate(
      split,
      0
    );

    drawSprite();

    ctx.restore();

    radialFlash(
      40 + unseal * 120,
      "#ffffff",
      "rgba(132,204,22,0)",
      0.35 + unseal * 0.35,
      cx,
      boss.pos.y + 88
    );

    particles(
      34,
      "#d9f99d",
      "#84cc16",
      125,
      0.028
    );

    finalBurst(
      "rgba(132,204,22,0)",
      "#ffffff"
    );

    return;
  }

  // ── CALAMITAS: chaos energy convergence ─────────────────────────────────
  if (id === "calamitas") {
    const chaos =
      progress(0, 195);

    drawTransformed({
      x:
        Math.sin(t * 0.95) *
        chaos *
        6,
      y:
        Math.cos(t * 0.72) *
        chaos *
        4,
      scaleX:
        1 + chaos * 0.08,
      scaleY:
        1 + chaos * 0.08,
      filter:
        Math.floor(t / 5) % 2 === 0
          ? `brightness(${1.2 + chaos * 1.4})`
          : undefined
    });

    for (
      let i = 0;
      i < 7;
      i++
    ) {
      const a =
        frame * 0.055 +
        i *
        (
          Math.PI * 2 / 7
        );

      const r =
        150 -
        chaos * 85;

      const x =
        cx +
        Math.cos(a) *
        r;

      const y =
        cy +
        Math.sin(a) *
        r *
        0.6;

      radialFlash(
        16 + chaos * 10,
        "#ffffff",
        i % 2 === 0
          ? "rgba(239,68,68,0)"
          : "rgba(168,85,247,0)",
        0.55,
        x,
        y
      );
    }

    particles(
      52,
      "#ef4444",
      "#a855f7",
      155,
      0.04
    );

    if (
      t >= duration - 75
    ) {
      const p =
        progress(
          duration - 75,
          duration
        );

      radialFlash(
        75 + p * 330,
        "#ffffff",
        "rgba(168,85,247,0)",
        0.75 * (1 - p * 0.65)
      );

      if (
        p > 0.32 &&
        p < 0.65
      ) {
        ctx.save();

        ctx.globalAlpha =
          0.38 *
          Math.sin(
            (
              p - 0.32
            ) /
            0.33 *
            Math.PI
          );

        ctx.fillStyle =
          "#ffffff";

        ctx.fillRect(
          0,
          0,
          CANVAS_W,
          CANVAS_H
        );

        ctx.restore();
      }
    }

    return;
  }

  // Generic future-boss fallback.
  const generic =
    progress(
      0,
      duration - 40
    );

  drawTransformed({
    x:
      Math.sin(t * 0.5) *
      generic *
      4,
    y:
      -Math.sin(
        whole *
        Math.PI
      ) *
      14,
    scaleX:
      1 + generic * 0.07,
    scaleY:
      1 + generic * 0.07,
    filter:
      `brightness(${1 + generic * 0.75})`
  });

  particles(
    26,
    "#ffffff",
    boss.def.phases[boss.phase]?.glowColor ?? "#ffffff",
    110,
    0.024
  );

  finalBurst(
    "rgba(255,255,255,0)"
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// ARENA DESTRUCTION + UNIQUE VICTORY AFTERMATHS
//
// Arena destruction is visual-only so it cannot accidentally break collision.
// It ramps up as the boss loses HP. Victory aftermaths appear late in each
// death cinematic and remain visible until the victory screen.
// ═════════════════════════════════════════════════════════════════════════════

export function drawArenaDestruction(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const hpRatio =
    boss.maxHp > 0
      ? Math.max(
          0,
          Math.min(
            1,
            boss.hp / boss.maxHp
          )
        )
      : 0;

  // Nothing happens during the healthy opening portion of the fight.
  const damage =
    Math.max(
      0,
      Math.min(
        1,
        (0.72 - hpRatio) / 0.72
      )
    );

  const deathBoost =
    boss.deathTimer > 0
      ? Math.min(
          1,
          boss.deathTimer / 90
        )
      : 0;

  const intensity =
    Math.max(
      damage,
      deathBoost * 0.75
    );

  if (intensity <= 0.01) {
    return;
  }

  const id = boss.def.id;

  const rubble = (
    count: number,
    colorA: string,
    colorB: string,
    y = FLOOR_Y - 5,
    spread = CANVAS_W
  ) => {
    ctx.save();

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const x =
        (
          i * 97 +
          31
        ) %
        spread;

      const size =
        4 +
        (i % 5) * 2;

      ctx.globalAlpha =
        0.25 +
        intensity * 0.5;

      ctx.fillStyle =
        i % 2 === 0
          ? colorA
          : colorB;

      ctx.save();

      ctx.translate(
        x,
        y -
        (i % 3) * 2
      );

      ctx.rotate(
        (i % 7) * 0.19
      );

      ctx.fillRect(
        -size,
        -size / 2,
        size * 2,
        size
      );

      ctx.restore();
    }

    ctx.restore();
  };

  const sparks = (
    count: number,
    colorA: string,
    colorB: string,
    baseY = FLOOR_Y - 30
  ) => {
    ctx.save();

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const x =
        (
          i * 83 +
          frame *
            (
              0.6 +
              (i % 3) * 0.2
            )
        ) %
        CANVAS_W;

      const rise =
        (
          frame *
            (
              1.2 +
              (i % 4) * 0.35
            ) +
          i * 29
        ) %
        120;

      const y =
        baseY -
        rise;

      ctx.globalAlpha =
        (
          1 -
          rise / 120
        ) *
        intensity *
        0.65;

      ctx.fillStyle =
        i % 2 === 0
          ? colorA
          : colorB;

      ctx.shadowColor =
        ctx.fillStyle;

      ctx.shadowBlur = 8;

      ctx.fillRect(
        x,
        y,
        2 + (i % 2),
        4 + (i % 3)
      );
    }

    ctx.restore();
  };

  const floorCracks = (
    color: string,
    count = 8,
    height = 55
  ) => {
    ctx.save();

    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.lineWidth =
      1.5 +
      intensity * 2;

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const x =
        45 +
        (
          i *
          (
            CANVAS_W -
            90
          ) /
          Math.max(
            1,
            count - 1
          )
        );

      const h =
        height *
        (
          0.5 +
          (i % 4) * 0.16
        ) *
        intensity;

      ctx.globalAlpha =
        0.22 +
        intensity * 0.45;

      ctx.beginPath();

      ctx.moveTo(
        x,
        FLOOR_Y + 3
      );

      ctx.lineTo(
        x +
        Math.sin(
          i * 2.1
        ) *
        9,
        FLOOR_Y - h * 0.35
      );

      ctx.lineTo(
        x +
        Math.cos(
          i * 1.7
        ) *
        15,
        FLOOR_Y - h * 0.7
      );

      ctx.lineTo(
        x +
        Math.sin(
          i * 3.2
        ) *
        17,
        FLOOR_Y - h
      );

      ctx.stroke();
    }

    ctx.restore();
  };

  switch (id) {
    case "ukko": {
      // Forest gets battered: leaves, snapped twigs, and churned earth.
      rubble(
        Math.floor(
          8 +
          intensity * 18
        ),
        "#4a2d16",
        "#6b4423"
      );

      ctx.save();

      for (
        let i = 0;
        i < 22;
        i++
      ) {
        const x =
          (
            i * 61 +
            frame * 0.9
          ) %
          CANVAS_W;

        const y =
          60 +
          (
            (
              i * 43 +
              frame * 0.7
            ) %
            Math.max(
              100,
              FLOOR_Y - 80
            )
          );

        ctx.globalAlpha =
          intensity * 0.38;

        ctx.fillStyle =
          i % 2 === 0
            ? "#84a93d"
            : "#5f7f2b";

        ctx.save();
        ctx.translate(
          x,
          y
        );
        ctx.rotate(
          frame * 0.03 +
          i
        );
        ctx.fillRect(
          -4,
          -2,
          8,
          4
        );
        ctx.restore();
      }

      ctx.restore();
      break;
    }

    case "sandworm": {
      // IMPORTANT: the temple itself NEVER cracks.
      // Destruction is loose sand, falling outer masonry, and sand pouring
      // through existing openings.
      ctx.save();

      const streams = [
        188,
        CANVAS_W / 2,
        CANVAS_W - 188,
      ];

      for (
        let i = 0;
        i < streams.length;
        i++
      ) {
        const x =
          streams[i];

        const width =
          7 +
          intensity * 11 +
          i * 2;

        const grad =
          ctx.createLinearGradient(
            0,
            120,
            0,
            FLOOR_Y
          );

        grad.addColorStop(
          0,
          "rgba(245,158,11,0)"
        );

        grad.addColorStop(
          0.2,
          `rgba(245,158,11,${0.08 + intensity * 0.18})`
        );

        grad.addColorStop(
          1,
          `rgba(180,110,35,${0.16 + intensity * 0.28})`
        );

        ctx.fillStyle = grad;

        ctx.fillRect(
          x -
          width / 2,
          135,
          width,
          FLOOR_Y - 135
        );
      }

      // Loose chunks falling from the top/outer edges only.
      for (
        let i = 0;
        i <
        Math.floor(
          4 +
          intensity * 10
        );
        i++
      ) {
        const edgeSide =
          i % 2 === 0
            ? 1
            : -1;

        const x =
          edgeSide > 0
            ? 55 +
              (i % 4) * 30
            : CANVAS_W -
              55 -
              (i % 4) * 30;

        const fall =
          (
            frame *
              (
                0.6 +
                (i % 3) * 0.18
              ) +
            i * 53
          ) %
          Math.max(
            80,
            FLOOR_Y - 40
          );

        ctx.globalAlpha =
          intensity * 0.55;

        ctx.fillStyle =
          i % 2 === 0
            ? "#b88945"
            : "#d1a765";

        ctx.save();

        ctx.translate(
          x,
          35 + fall
        );

        ctx.rotate(
          frame * 0.02 +
          i
        );

        const s =
          5 +
          (i % 4) * 2;

        ctx.fillRect(
          -s,
          -s,
          s * 2,
          s * 1.4
        );

        ctx.restore();
      }

      ctx.restore();

      rubble(
        Math.floor(
          10 +
          intensity * 20
        ),
        "#b88945",
        "#d1a765"
      );

      break;
    }

    case "temple_golem": {
      rubble(
        Math.floor(
          12 +
          intensity * 26
        ),
        "#8a7864",
        "#b0a08b"
      );

      floorCracks(
        "rgba(245,158,11,0.65)",
        8,
        45
      );
      break;
    }

    case "ocean_leviathan": {
      // Water batters the arena harder as the leviathan weakens.
      ctx.save();

      for (
        let i = 0;
        i < 6;
        i++
      ) {
        const y =
          FLOOR_Y -
          18 -
          i * 10;

        const wave =
          Math.sin(
            frame * 0.07 +
            i * 1.4
          ) *
          (
            8 +
            intensity * 18
          );

        ctx.strokeStyle =
          i % 2 === 0
            ? "rgba(165,243,252,0.45)"
            : "rgba(34,211,238,0.35)";

        ctx.globalAlpha =
          intensity;

        ctx.lineWidth =
          2 +
          (i % 3);

        ctx.beginPath();

        ctx.moveTo(
          0,
          y + wave
        );

        for (
          let x = 0;
          x <= CANVAS_W;
          x += 60
        ) {
          ctx.lineTo(
            x,
            y +
            Math.sin(
              x * 0.025 +
              frame * 0.07 +
              i
            ) *
            (
              4 +
              intensity * 10
            )
          );
        }

        ctx.stroke();
      }

      ctx.restore();
      break;
    }

    case "ignarath": {
      floorCracks(
        "rgba(249,115,22,0.9)",
        10,
        78
      );

      sparks(
        Math.floor(
          14 +
          intensity * 28
        ),
        "#fde047",
        "#f97316"
      );
      break;
    }

    case "dragon_tyrant": {
      floorCracks(
        "rgba(127,29,29,0.75)",
        7,
        50
      );

      sparks(
        Math.floor(
          10 +
          intensity * 22
        ),
        "#fde047",
        "#ef4444"
      );
      break;
    }

    case "plague_bringer": {
      ctx.save();

      for (
        let i = 0;
        i < 9;
        i++
      ) {
        const x =
          50 +
          (
            i *
            (
              CANVAS_W -
              100
            ) /
            8
          );

        const w =
          24 +
          (i % 3) * 16 +
          intensity * 22;

        ctx.globalAlpha =
          0.12 +
          intensity * 0.24;

        ctx.fillStyle =
          i % 2 === 0
            ? "#65a30d"
            : "#365314";

        ctx.beginPath();

        ctx.ellipse(
          x,
          FLOOR_Y - 2,
          w,
          7 +
          intensity * 7,
          0,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }

      ctx.restore();
      break;
    }

    case "mirefall": {
      rubble(
        Math.floor(
          5 +
          intensity * 12
        ),
        "#43381f",
        "#2f3a18"
      );

      ctx.save();

      for (
        let i = 0;
        i < 11;
        i++
      ) {
        const x =
          (
            i * 89 +
            23
          ) %
          CANVAS_W;

        const pulse =
          0.5 +
          Math.sin(
            frame * 0.08 +
            i
          ) *
          0.5;

        ctx.globalAlpha =
          intensity *
          (
            0.12 +
            pulse * 0.15
          );

        ctx.fillStyle =
          "#4d7c0f";

        ctx.beginPath();

        ctx.arc(
          x,
          FLOOR_Y - 4,
          6 +
          pulse * 6,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }

      ctx.restore();
      break;
    }

    case "frost_titan": {
      rubble(
        Math.floor(
          10 +
          intensity * 24
        ),
        "#dbeafe",
        "#7dd3fc"
      );

      ctx.save();

      for (
        let i = 0;
        i < 14;
        i++
      ) {
        const x =
          (
            i * 77 +
            42
          ) %
          CANVAS_W;

        const len =
          9 +
          (i % 5) * 5 +
          intensity * 10;

        ctx.globalAlpha =
          0.25 +
          intensity * 0.45;

        ctx.fillStyle =
          i % 2 === 0
            ? "#e0f2fe"
            : "#93c5fd";

        ctx.beginPath();

        ctx.moveTo(
          x - 4,
          FLOOR_Y
        );

        ctx.lineTo(
          x,
          FLOOR_Y - len
        );

        ctx.lineTo(
          x + 4,
          FLOOR_Y
        );

        ctx.fill();
      }

      ctx.restore();
      break;
    }

    case "crystallex": {
      rubble(
        Math.floor(
          12 +
          intensity * 32
        ),
        "#67e8f9",
        "#cffafe"
      );

      sparks(
        Math.floor(
          8 +
          intensity * 18
        ),
        "#ffffff",
        "#22d3ee"
      );
      break;
    }

    case "shadow_golem": {
      floorCracks(
        "rgba(139,92,246,0.8)",
        9,
        66
      );

      ctx.save();

      ctx.globalAlpha =
        intensity * 0.16;

      ctx.fillStyle =
        "#4c1d95";

      ctx.fillRect(
        0,
        FLOOR_Y - 10,
        CANVAS_W,
        14
      );

      ctx.restore();
      break;
    }

    case "void_leviathan": {
      // Platforms visually fray into void particles.
      ctx.save();

      for (
        let i = 0;
        i < 34;
        i++
      ) {
        const x =
          (
            i * 71 +
            frame *
            (
              0.3 +
              (i % 4) * 0.1
            )
          ) %
          CANVAS_W;

        const y =
          120 +
          (
            (
              i * 47 +
              frame * 0.5
            ) %
            Math.max(
              80,
              FLOOR_Y - 150
            )
          );

        ctx.globalAlpha =
          intensity *
          0.38;

        ctx.fillStyle =
          i % 2 === 0
            ? "#a78bfa"
            : "#4c1d95";

        ctx.fillRect(
          x,
          y,
          2 + (i % 3),
          2 + (i % 2)
        );
      }

      ctx.restore();
      break;
    }

    case "zyx": {
      // Hive cells leak honey and lose pieces.
      ctx.save();

      for (
        let i = 0;
        i < 8;
        i++
      ) {
        const x =
          70 +
          i *
          (
            CANVAS_W -
            140
          ) /
          7;

        ctx.globalAlpha =
          intensity * 0.45;

        ctx.fillStyle =
          "#eab308";

        ctx.fillRect(
          x,
          110 +
          (i % 3) * 35,
          3 +
          (i % 2) * 2,
          60 +
          intensity * 55
        );
      }

      ctx.restore();

      rubble(
        Math.floor(
          6 +
          intensity * 16
        ),
        "#7c5a16",
        "#eab308"
      );
      break;
    }

    case "arachnia": {
      ctx.save();

      ctx.strokeStyle =
        "#5eead4";

      ctx.lineWidth =
        1 +
        intensity * 2;

      ctx.globalAlpha =
        0.18 +
        intensity * 0.42;

      for (
        let i = 0;
        i < 12;
        i++
      ) {
        const x =
          (
            i *
            83
          ) %
          CANVAS_W;

        ctx.beginPath();

        ctx.moveTo(
          x,
          FLOOR_Y
        );

        ctx.lineTo(
          x +
          Math.sin(
            i * 1.9
          ) *
          80,
          FLOOR_Y -
          70 -
          (i % 4) * 20
        );

        ctx.stroke();
      }

      ctx.restore();
      break;
    }

    case "gorgath":
    case "clawdian": {
      rubble(
        Math.floor(
          10 +
          intensity * 24
        ),
        "#a8a29e",
        "#78716c"
      );

      floorCracks(
        "rgba(250,204,21,0.45)",
        6,
        40
      );
      break;
    }

    case "scylla": {
      rubble(
        Math.floor(
          6 +
          intensity * 16
        ),
        "#94a3b8",
        "#cbd5e1"
      );

      floorCracks(
        "rgba(56,189,248,0.7)",
        7,
        45
      );

      sparks(
        Math.floor(
          8 +
          intensity * 18
        ),
        "#bae6fd",
        "#facc15"
      );
      break;
    }

    case "eclipse_specter": {
      ctx.save();

      for (
        let i = 0;
        i < 7;
        i++
      ) {
        const x =
          80 +
          i *
          (
            CANVAS_W -
            160
          ) /
          6;

        const h =
          20 +
          (i % 4) * 18 +
          intensity * 35;

        ctx.globalAlpha =
          intensity * 0.24;

        ctx.fillStyle =
          i % 2 === 0
            ? "#f8fafc"
            : "#0f172a";

        ctx.fillRect(
          x,
          FLOOR_Y - h,
          7,
          h
        );
      }

      ctx.restore();
      break;
    }

    case "nexus": {
      sparks(
        Math.floor(
          16 +
          intensity * 32
        ),
        "#22d3ee",
        "#ef4444",
        FLOOR_Y - 45
      );

      ctx.save();

      for (
        let i = 0;
        i < 8;
        i++
      ) {
        const x =
          35 +
          i *
          (
            CANVAS_W -
            70
          ) /
          7;

        ctx.globalAlpha =
          intensity * 0.35;

        ctx.fillStyle =
          i % 2 === 0
            ? "#0f172a"
            : "#334155";

        ctx.fillRect(
          x,
          FLOOR_Y - 18,
          18 +
          (i % 3) * 8,
          14
        );
      }

      ctx.restore();
      break;
    }

    case "seraphel": {
      ctx.save();

      for (
        let i = 0;
        i < 26;
        i++
      ) {
        const x =
          (
            i * 73 +
            frame * 0.5
          ) %
          CANVAS_W;

        const y =
          (
            i * 51 +
            frame * 0.35
          ) %
          Math.max(
            100,
            FLOOR_Y - 30
          );

        ctx.globalAlpha =
          intensity * 0.3;

        ctx.fillStyle =
          "#fde68a";

        ctx.save();
        ctx.translate(
          x,
          y
        );
        ctx.rotate(
          frame * 0.02 +
          i
        );
        ctx.fillRect(
          -5,
          -1,
          10,
          2
        );
        ctx.restore();
      }

      ctx.restore();
      break;
    }

    case "malachar": {
      floorCracks(
        "rgba(190,24,93,0.65)",
        8,
        52
      );

      sparks(
        Math.floor(
          8 +
          intensity * 16
        ),
        "#fb7185",
        "#881337"
      );
      break;
    }

    case "maledictus": {
      rubble(
        Math.floor(
          10 +
          intensity * 22
        ),
        "#64748b",
        "#94a3b8"
      );

      floorCracks(
        "rgba(52,211,153,0.55)",
        7,
        46
      );
      break;
    }

    case "vharos": {
      ctx.save();

      for (
        let i = 0;
        i < 24;
        i++
      ) {
        const x =
          (
            i * 101 +
            frame * 1.2
          ) %
          CANVAS_W;

        const y =
          (
            i * 47 +
            frame * 0.7
          ) %
          Math.max(
            100,
            FLOOR_Y - 40
          );

        ctx.globalAlpha =
          intensity * 0.4;

        ctx.fillStyle =
          i % 2 === 0
            ? "#22d3ee"
            : "#f472b6";

        ctx.beginPath();
        ctx.arc(
          x,
          y,
          1 + (i % 3),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.restore();
      break;
    }

    case "cerberus": {
      rubble(
        Math.floor(
          10 +
          intensity * 24
        ),
        "#57534e",
        "#7f1d1d"
      );

      sparks(
        Math.floor(
          16 +
          intensity * 30
        ),
        "#fde047",
        "#ef4444"
      );
      break;
    }

    case "satan": {
      rubble(
        Math.floor(
          12 +
          intensity * 26
        ),
        "#44403c",
        "#7f1d1d"
      );

      floorCracks(
        "rgba(239,68,68,0.8)",
        9,
        70
      );

      sparks(
        Math.floor(
          20 +
          intensity * 36
        ),
        "#fde047",
        "#dc2626"
      );
      break;
    }

    case "obliterator": {
      rubble(
        Math.floor(
          12 +
          intensity * 28
        ),
        "#918d5b",
        "#686744"
      );

      floorCracks(
        "rgba(132,204,22,0.55)",
        8,
        44
      );

      sparks(
        Math.floor(
          8 +
          intensity * 20
        ),
        "#d9f99d",
        "#84cc16"
      );
      break;
    }

    case "arceus": {
      sparks(
        Math.floor(
          24 +
          intensity * 44
        ),
        "#fde047",
        "#ffffff",
        FLOOR_Y - 20
      );

      rubble(
        Math.floor(
          8 +
          intensity * 18
        ),
        "#fef3c7",
        "#f59e0b"
      );

      break;
    }

    case "cateus": {
      rubble(
        Math.floor(
          10 +
          intensity * 24
        ),
        "#fef3c7",
        "#c084fc"
      );

      sparks(
        Math.floor(
          16 +
          intensity * 30
        ),
        "#fde047",
        "#ffffff",
        FLOOR_Y - 10
      );

      break;
    }

    case "calamitas": {
      // The chaos arena visually tears apart around the fight.
      floorCracks(
        "rgba(239,68,68,0.75)",
        11,
        90
      );

      sparks(
        Math.floor(
          18 +
          intensity * 42
        ),
        "#ef4444",
        "#a855f7",
        FLOOR_Y - 20
      );

      ctx.save();

      for (
        let i = 0;
        i < 9;
        i++
      ) {
        const y =
          40 +
          i *
          (
            FLOOR_Y - 80
          ) /
          8;

        const offset =
          Math.sin(
            frame * 0.35 +
            i * 1.7
          ) *
          25 *
          intensity;

        ctx.globalAlpha =
          intensity * 0.12;

        ctx.fillStyle =
          i % 2 === 0
            ? "#7f1d1d"
            : "#4c1d95";

        ctx.fillRect(
          offset,
          y,
          CANVAS_W,
          3 +
          (i % 3)
        );
      }

      ctx.restore();
      break;
    }
  }
}

export function drawBossVictoryAftermath(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  if (boss.deathTimer <= 0) {
    return;
  }

  const duration =
    getBossDeathDuration(
      boss.def.id
    );

  // Remnants appear late enough not to cover the main death animation.
  const start =
    duration * 0.60;

  if (
    boss.deathTimer <
    start
  ) {
    return;
  }

  const p =
    Math.max(
      0,
      Math.min(
        1,
        (
          boss.deathTimer -
          start
        ) /
        Math.max(
          1,
          duration - start
        )
      )
    );

  const cx =
    boss.pos.x +
    boss.def.w / 2;

  const remnantY =
    Math.min(
      FLOOR_Y - 8,
      boss.pos.y +
      boss.def.h
    );

  const glow = (
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha = 0.65
  ) => {
    ctx.save();

    const g =
      ctx.createRadialGradient(
        x,
        y,
        0,
        x,
        y,
        radius
      );

    g.addColorStop(
      0,
      color
    );

    g.addColorStop(
      1,
      "rgba(0,0,0,0)"
    );

    ctx.globalAlpha =
      alpha;

    ctx.fillStyle = g;

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      radius,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  };

  const pile = (
    x: number,
    y: number,
    count: number,
    a: string,
    b: string,
    spread = 70
  ) => {
    ctx.save();

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const px =
        x +
        (
          (
            i * 37
          ) %
          spread
        ) -
        spread / 2;

      const py =
        y -
        (i % 4) * 3;

      const s =
        4 +
        (i % 5) * 2;

      ctx.globalAlpha =
        0.45 +
        p * 0.45;

      ctx.fillStyle =
        i % 2 === 0
          ? a
          : b;

      ctx.save();
      ctx.translate(
        px,
        py
      );
      ctx.rotate(
        i * 0.41
      );
      ctx.fillRect(
        -s,
        -s / 2,
        s * 2,
        s
      );
      ctx.restore();
    }

    ctx.restore();
  };

  switch (
    boss.def.id
  ) {
    case "ukko": {
      pile(
        cx,
        FLOOR_Y - 6,
        18,
        "#4a2d16",
        "#2f1d0f",
        95
      );

      glow(
        cx,
        FLOOR_Y - 16,
        38,
        "rgba(103,232,249,0.45)",
        0.35 *
        (
          1 -
          p * 0.5
        )
      );
      break;
    }

    case "sandworm": {
      // A collapsed sand mound / sinkhole. The temple remains intact.
      ctx.save();

      ctx.globalAlpha =
        0.75;

      ctx.fillStyle =
        "#c8903f";

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 4,
        92 +
        p * 18,
        20 +
        p * 4,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.fillStyle =
        "#6b3f16";

      ctx.globalAlpha =
        0.55;

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 7,
        35,
        8,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      // One tooth left in the sand.
      ctx.fillStyle =
        "#fef3c7";

      ctx.globalAlpha =
        0.85;

      ctx.beginPath();

      ctx.moveTo(
        cx + 34,
        FLOOR_Y - 8
      );

      ctx.lineTo(
        cx + 43,
        FLOOR_Y - 28
      );

      ctx.lineTo(
        cx + 49,
        FLOOR_Y - 7
      );

      ctx.fill();

      ctx.restore();
      break;
    }

    case "temple_golem": {
      pile(
        cx,
        FLOOR_Y - 8,
        28,
        "#8a7864",
        "#b0a08b",
        120
      );

      glow(
        cx,
        FLOOR_Y - 28,
        34,
        "rgba(245,158,11,0.35)",
        0.38 *
        (
          1 - p * 0.65
        )
      );
      break;
    }

    case "ocean_leviathan": {
      ctx.save();

      for (
        let i = 0;
        i < 5;
        i++
      ) {
        const q =
          (
            p +
            i * 0.16
          ) % 1;

        ctx.globalAlpha =
          (1 - q) * 0.4;

        ctx.strokeStyle =
          "#a5f3fc";

        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.ellipse(
          cx,
          FLOOR_Y - 15,
          30 + q * 120,
          8 + q * 28,
          0,
          0,
          Math.PI * 2
        );

        ctx.stroke();
      }

      ctx.restore();
      break;
    }

    case "ignarath": {
      ctx.save();

      ctx.fillStyle =
        "#1c0a00";

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 4,
        76,
        18,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      glow(
        cx,
        FLOOR_Y - 9,
        62,
        "rgba(249,115,22,0.55)",
        0.5 *
        (
          1 -
          p * 0.5
        )
      );

      ctx.restore();
      break;
    }

    case "dragon_tyrant": {
      pile(
        cx,
        FLOOR_Y - 7,
        16,
        "#451a03",
        "#7f1d1d",
        110
      );

      glow(
        cx,
        FLOOR_Y - 15,
        55,
        "rgba(249,115,22,0.45)",
        0.4 *
        (
          1 - p * 0.55
        )
      );
      break;
    }

    case "plague_bringer": {
      ctx.save();

      ctx.globalAlpha =
        0.5 *
        (
          1 -
          p * 0.35
        );

      ctx.fillStyle =
        "#65a30d";

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 3,
        74,
        12,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
      break;
    }

    case "mirefall": {
      ctx.save();

      ctx.globalAlpha =
        0.58;

      ctx.fillStyle =
        "#365314";

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 4,
        88,
        15,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
      break;
    }

    case "frost_titan": {
      pile(
        cx,
        FLOOR_Y - 7,
        30,
        "#dbeafe",
        "#7dd3fc",
        125
      );

      glow(
        cx,
        FLOOR_Y - 24,
        42,
        "rgba(186,230,253,0.45)",
        0.35
      );
      break;
    }

    case "crystallex": {
      pile(
        cx,
        FLOOR_Y - 7,
        32,
        "#67e8f9",
        "#cffafe",
        128
      );

      glow(
        cx + 8,
        FLOOR_Y - 25,
        35,
        "rgba(255,255,255,0.55)",
        0.45 *
        (
          1 -
          p * 0.4
        )
      );
      break;
    }

    case "shadow_golem": {
      glow(
        cx,
        FLOOR_Y - 10,
        78,
        "rgba(76,29,149,0.55)",
        0.45 *
        (
          1 -
          p * 0.55
        )
      );

      ctx.save();

      ctx.globalAlpha =
        0.38;

      ctx.fillStyle =
        "#0f0718";

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 4,
        68,
        13,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
      break;
    }

    case "void_leviathan": {
      glow(
        cx,
        remnantY - 35,
        66,
        "rgba(139,92,246,0.50)",
        0.5 *
        (
          1 -
          p * 0.5
        )
      );

      ctx.save();

      ctx.globalAlpha =
        0.7 *
        (
          1 -
          p * 0.65
        );

      ctx.strokeStyle =
        "#c084fc";

      ctx.lineWidth = 3;

      ctx.beginPath();

      ctx.ellipse(
        cx,
        remnantY - 35,
        22 +
        p * 8,
        44 -
        p * 18,
        0,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "zyx": {
      pile(
        cx,
        FLOOR_Y - 7,
        16,
        "#7c5a16",
        "#eab308",
        85
      );

      ctx.save();

      ctx.globalAlpha = 0.7;

      ctx.strokeStyle =
        "#fde047";

      ctx.lineWidth = 4;

      ctx.beginPath();

      ctx.ellipse(
        cx - 22,
        FLOOR_Y - 23,
        28,
        10,
        -0.45,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "arachnia": {
      ctx.save();

      ctx.globalAlpha =
        0.6;

      ctx.strokeStyle =
        "#5eead4";

      ctx.lineWidth = 2;

      for (
        let i = 0;
        i < 14;
        i++
      ) {
        const a =
          (
            i / 14
          ) *
          Math.PI *
          2;

        ctx.beginPath();

        ctx.moveTo(
          cx,
          FLOOR_Y - 16
        );

        ctx.lineTo(
          cx +
          Math.cos(a) * 65,
          FLOOR_Y -
          16 +
          Math.sin(a) * 25
        );

        ctx.stroke();
      }

      ctx.restore();
      break;
    }

    case "gorgath": {
      pile(
        cx,
        FLOOR_Y - 7,
        22,
        "#78716c",
        "#a8a29e",
        105
      );

      // Broken weapon shaft.
      ctx.save();

      ctx.strokeStyle =
        "#d6d3d1";

      ctx.lineWidth = 6;

      ctx.globalAlpha = 0.8;

      ctx.beginPath();

      ctx.moveTo(
        cx - 38,
        FLOOR_Y - 11
      );

      ctx.lineTo(
        cx + 44,
        FLOOR_Y - 31
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "clawdian": {
      pile(
        cx,
        FLOOR_Y - 7,
        18,
        "#7f1d1d",
        "#64748b",
        95
      );

      ctx.save();

      ctx.globalAlpha =
        0.8;

      ctx.strokeStyle =
        "#fb7185";

      ctx.lineWidth = 5;

      ctx.beginPath();

      ctx.arc(
        cx + 25,
        FLOOR_Y - 22,
        18,
        -0.8,
        0.8
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "scylla": {
      pile(
        cx,
        FLOOR_Y - 6,
        14,
        "#94a3b8",
        "#cbd5e1",
        90
      );

      glow(
        cx,
        FLOOR_Y - 30,
        42,
        "rgba(56,189,248,0.45)",
        0.42 *
        (
          1 - p * 0.6
        )
      );
      break;
    }

    case "eclipse_specter": {
      glow(
        cx - 20,
        remnantY - 30,
        48,
        "rgba(248,250,252,0.38)",
        0.38 *
        (
          1 - p * 0.5
        )
      );

      glow(
        cx + 20,
        remnantY - 30,
        48,
        "rgba(15,23,42,0.65)",
        0.5 *
        (
          1 - p * 0.45
        )
      );
      break;
    }

    case "nexus": {
      pile(
        cx,
        FLOOR_Y - 7,
        20,
        "#0f172a",
        "#334155",
        100
      );

      glow(
        cx,
        FLOOR_Y - 24,
        38,
        "rgba(34,211,238,0.42)",
        0.35 *
        (
          1 - p * 0.6
        )
      );
      break;
    }

    case "seraphel": {
      ctx.save();

      for (
        let i = 0;
        i < 18;
        i++
      ) {
        const a =
          (
            i / 18
          ) *
          Math.PI *
          2;

        const r =
          22 +
          p * 55;

        ctx.globalAlpha =
          (1 - p) * 0.6;

        ctx.fillStyle =
          "#fde68a";

        ctx.fillRect(
          cx +
          Math.cos(a) * r,
          remnantY -
          45 +
          Math.sin(a) * r * 0.5,
          3,
          3
        );
      }

      ctx.restore();
      break;
    }

    case "malachar": {
      glow(
        cx,
        FLOOR_Y - 12,
        62,
        "rgba(190,24,93,0.45)",
        0.42 *
        (
          1 - p * 0.55
        )
      );

      ctx.save();

      ctx.strokeStyle =
        "#fb7185";

      ctx.lineWidth = 2;

      ctx.globalAlpha =
        0.5;

      ctx.beginPath();

      ctx.arc(
        cx,
        FLOOR_Y - 7,
        42,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "maledictus": {
      pile(
        cx,
        FLOOR_Y - 7,
        18,
        "#64748b",
        "#7f1d1d",
        95
      );

      ctx.save();

      ctx.strokeStyle =
        "#67e8f9";

      ctx.lineWidth = 5;

      ctx.globalAlpha =
        0.65;

      ctx.beginPath();

      ctx.moveTo(
        cx - 45,
        FLOOR_Y - 8
      );

      ctx.lineTo(
        cx + 35,
        FLOOR_Y - 42
      );

      ctx.moveTo(
        cx + 38,
        FLOOR_Y - 8
      );

      ctx.lineTo(
        cx - 30,
        FLOOR_Y - 38
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "vharos": {
      glow(
        cx,
        remnantY - 45,
        70,
        "rgba(217,70,239,0.38)",
        0.42 *
        (
          1 - p * 0.5
        )
      );

      ctx.save();

      ctx.strokeStyle =
        "#22d3ee";

      ctx.lineWidth = 3;

      ctx.globalAlpha =
        0.6 *
        (
          1 - p * 0.35
        );

      ctx.beginPath();

      ctx.ellipse(
        cx,
        remnantY - 45,
        48,
        18,
        0,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.restore();
      break;
    }

    case "cerberus": {
      pile(
        cx,
        FLOOR_Y - 7,
        20,
        "#57534e",
        "#7f1d1d",
        110
      );

      for (
        let i = -1;
        i <= 1;
        i++
      ) {
        glow(
          cx + i * 28,
          FLOOR_Y - 18,
          26,
          "rgba(249,115,22,0.45)",
          0.35 *
          (
            1 -
            p * 0.6
          )
        );
      }
      break;
    }

    case "satan": {
      glow(
        cx,
        FLOOR_Y - 24,
        42,
        "rgba(249,115,22,0.55)",
        0.48 *
        (
          1 - p
        )
      );

      ctx.save();

      ctx.globalAlpha =
        0.7 *
        (
          1 - p
        );

      ctx.fillStyle =
        "#fb923c";

      ctx.beginPath();

      ctx.arc(
        cx,
        FLOOR_Y - 23,
        5 +
        (1 - p) * 5,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
      break;
    }

    case "obliterator": {
      pile(
        cx,
        FLOOR_Y - 7,
        30,
        "#918d5b",
        "#686744",
        140
      );

      glow(
        cx,
        FLOOR_Y - 30,
        38,
        "rgba(132,204,22,0.50)",
        0.42 *
        (
          1 - p * 0.75
        )
      );

      ctx.save();

      ctx.fillStyle =
        "#365314";

      ctx.globalAlpha =
        0.8;

      ctx.beginPath();

      ctx.arc(
        cx,
        FLOOR_Y - 30,
        9,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
      break;
    }

    case "arceus": {
      // The true final god leaves a giant golden celestial seal.
      glow(
        cx,
        FLOOR_Y - 38,
        130,
        "rgba(253,224,71,0.52)",
        0.52 *
        (
          1 -
          p * 0.42
        )
      );

      ctx.save();
      ctx.translate(
        cx,
        FLOOR_Y - 42
      );
      ctx.rotate(
        frame * 0.004
      );
      ctx.globalAlpha =
        0.72 *
        (
          1 -
          p * 0.30
        );
      ctx.strokeStyle = "#fde047";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 24;
      ctx.lineWidth = 6;

      for (let ring = 0; ring < 3; ring++) {
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          22 + ring * 18,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      ctx.restore();
      break;
    }

    case "cateus": {
      // A glowing paw sigil remains after the arena's god falls.
      glow(
        cx,
        FLOOR_Y - 28,
        92,
        "rgba(253,224,71,0.45)",
        0.46 *
        (
          1 -
          p * 0.45
        )
      );

      ctx.save();

      ctx.globalAlpha =
        0.60 *
        (
          1 -
          p * 0.25
        );

      ctx.fillStyle = "#fde047";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 22;

      ctx.beginPath();
      ctx.ellipse(
        cx,
        FLOOR_Y - 17,
        26,
        17,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      for (
        let i = 0;
        i < 4;
        i++
      ) {
        const tx =
          cx - 31 + i * 20;

        const ty =
          FLOOR_Y -
          44 -
          Math.abs(
            1.5 - i
          ) * 3;

        ctx.beginPath();
        ctx.arc(
          tx,
          ty,
          9,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.restore();
      break;
    }

    case "calamitas": {
      // A permanent-looking chaos scar remains after the massive explosion.
      glow(
        cx,
        FLOOR_Y - 12,
        110,
        "rgba(168,85,247,0.45)",
        0.38 *
        (
          1 - p * 0.35
        )
      );

      ctx.save();

      ctx.globalAlpha =
        0.55;

      ctx.fillStyle =
        "#130019";

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 4,
        94,
        17,
        0,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.strokeStyle =
        "#ef4444";

      ctx.lineWidth = 2;

      ctx.globalAlpha =
        0.5 *
        (
          1 - p * 0.55
        );

      ctx.beginPath();

      ctx.ellipse(
        cx,
        FLOOR_Y - 5,
        68 +
        Math.sin(frame * 0.08) * 6,
        11,
        0,
        0,
        Math.PI * 2
      );

      ctx.stroke();

      ctx.restore();
      break;
    }
  }
}


// ═════════════════════════════════════════════════════════════════════════════
// BETTER BOSS DAMAGE STATES
//
// 75% HP: first visible cracks/scars
// 50% HP: brighter internal damage + particles
// 25% HP: major fractures, missing-looking edge chips, sparks/leaks
//
// This system is drawn over the existing boss art, so it works across the
// entire roster without rewriting every individual boss renderer.
// ═════════════════════════════════════════════════════════════════════════════

export function drawBossDamageState(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  if (
    boss.hp <= 0 ||
    boss.maxHp <= 0
  ) {
    return;
  }

  const hpRatio =
    boss.hp /
    boss.maxHp;

  const tier =
    hpRatio <= 0.25
      ? 3
      : hpRatio <= 0.50
      ? 2
      : hpRatio <= 0.75
      ? 1
      : 0;

  if (tier === 0) {
    return;
  }

  const x =
    boss.pos.x;

  const y =
    boss.pos.y;

  const w =
    boss.def.w;

  const h =
    boss.def.h;

  const cx =
    x + w / 2;

  const cy =
    y + h / 2;

  type DamageStyle =
    | "stone"
    | "fire"
    | "ice"
    | "crystal"
    | "void"
    | "organic"
    | "poison"
    | "electric"
    | "machine"
    | "holy"
    | "chaos";

  const styles:
    Record<
      string,
      {
        crack: string;
        glow: string;
        particle: string;
        style: DamageStyle;
      }
    > = {
      ukko: {
        crack: "#2b160d",
        glow: "#84cc16",
        particle: "#65a30d",
        style: "organic",
      },

      sandworm: {
        crack: "#4b2a12",
        glow: "#f59e0b",
        particle: "#d6a54a",
        style: "organic",
      },

      temple_golem: {
        crack: "#3f3429",
        glow: "#facc15",
        particle: "#a08b72",
        style: "stone",
      },

      ocean_leviathan: {
        crack: "#164e63",
        glow: "#22d3ee",
        particle: "#67e8f9",
        style: "organic",
      },

      ignarath: {
        crack: "#431407",
        glow: "#f97316",
        particle: "#fde047",
        style: "fire",
      },

      dragon_tyrant: {
        crack: "#450a0a",
        glow: "#ef4444",
        particle: "#fb923c",
        style: "fire",
      },

      plague_bringer: {
        crack: "#1a2e05",
        glow: "#84cc16",
        particle: "#bef264",
        style: "poison",
      },

      mirefall: {
        crack: "#263313",
        glow: "#65a30d",
        particle: "#84cc16",
        style: "poison",
      },

      frost_titan: {
        crack: "#075985",
        glow: "#e0f2fe",
        particle: "#7dd3fc",
        style: "ice",
      },

      crystallex: {
        crack: "#155e75",
        glow: "#ffffff",
        particle: "#67e8f9",
        style: "crystal",
      },

      shadow_golem: {
        crack: "#1e1035",
        glow: "#8b5cf6",
        particle: "#c084fc",
        style: "void",
      },

      void_leviathan: {
        crack: "#2e1065",
        glow: "#c084fc",
        particle: "#8b5cf6",
        style: "void",
      },

      zyx: {
        crack: "#422006",
        glow: "#fde047",
        particle: "#facc15",
        style: "organic",
      },

      arachnia: {
        crack: "#134e4a",
        glow: "#5eead4",
        particle: "#14b8a6",
        style: "organic",
      },

      gorgath: {
        crack: "#292524",
        glow: "#facc15",
        particle: "#a8a29e",
        style: "stone",
      },

      clawdian: {
        crack: "#450a0a",
        glow: "#fb7185",
        particle: "#f87171",
        style: "stone",
      },

      scylla: {
        crack: "#082f49",
        glow: "#38bdf8",
        particle: "#facc15",
        style: "electric",
      },

      eclipse_specter: {
        crack: "#18181b",
        glow: "#f8fafc",
        particle: "#94a3b8",
        style: "void",
      },

      nexus: {
        crack: "#111827",
        glow: "#a855f7",
        particle: "#22d3ee",
        style: "machine",
      },

      seraphel: {
        crack: "#713f12",
        glow: "#fde68a",
        particle: "#ffffff",
        style: "holy",
      },

      malachar: {
        crack: "#4c0519",
        glow: "#fb7185",
        particle: "#be123c",
        style: "chaos",
      },

      maledictus: {
        crack: "#164e63",
        glow: "#34d399",
        particle: "#67e8f9",
        style: "machine",
      },

      vharos: {
        crack: "#312e81",
        glow: "#f472b6",
        particle: "#22d3ee",
        style: "void",
      },

      cerberus: {
        crack: "#450a0a",
        glow: "#f97316",
        particle: "#fde047",
        style: "fire",
      },

      satan: {
        crack: "#450a0a",
        glow: "#dc2626",
        particle: "#fb923c",
        style: "fire",
      },

      obliterator: {
        crack: "#2f3b1b",
        glow: "#a3e635",
        particle: "#d9f99d",
        style: "machine",
      },

      calamitas: {
        crack: "#450a0a",
        glow: "#ef4444",
        particle: "#a855f7",
        style: "chaos",
      },

      cateus: {
        crack: "#713f12",
        glow: "#fde047",
        particle: "#c084fc",
        style: "holy",
      },

      arceus: {
        crack: "#78350f",
        glow: "#ffffff",
        particle: "#fde047",
        style: "holy",
      },
    };

  const style =
    styles[boss.def.id] ?? {
      crack: "#111827",
      glow: "#f87171",
      particle: "#ffffff",
      style: "stone" as DamageStyle,
    };

  const crackCount =
    tier === 1
      ? 3
      : tier === 2
      ? 6
      : 10;

  ctx.save();

  // ── Cracks / scars ───────────────────────────────────────────────────────
  for (
    let i = 0;
    i < crackCount;
    i++
  ) {
    const seed =
      i * 1.713 +
      boss.def.id.length * 0.37;

    const startX =
      x +
      w *
      (
        0.18 +
        (
          (
            i * 37
          ) %
          64
        ) /
        100
      );

    const startY =
      y +
      h *
      (
        0.15 +
        (
          (
            i * 29
          ) %
          68
        ) /
        100
      );

    const length =
      (
        12 +
        (i % 4) * 6
      ) *
      (
        0.85 +
        tier * 0.25
      );

    ctx.strokeStyle =
      tier >= 2 &&
      i % 2 === 0
        ? style.glow
        : style.crack;

    ctx.lineWidth =
      tier === 3
        ? 2.2
        : 1.4;

    ctx.globalAlpha =
      tier >= 2 &&
      i % 2 === 0
        ? 0.65
        : 0.75;

    ctx.shadowColor =
      style.glow;

    ctx.shadowBlur =
      tier >= 2 &&
      i % 2 === 0
        ? 8 +
          tier * 4
        : 0;

    ctx.beginPath();

    ctx.moveTo(
      startX,
      startY
    );

    for (
      let step = 1;
      step <= 3;
      step++
    ) {
      const q =
        step / 3;

      ctx.lineTo(
        startX +
        Math.sin(
          seed +
          step * 2.4
        ) *
        length *
        0.35 +
        q *
        length *
        (
          i % 2 === 0
            ? 0.55
            : -0.45
        ),

        startY +
        q *
        length
      );
    }

    ctx.stroke();

    // Small branching crack.
    if (
      tier >= 2 &&
      i % 2 === 0
    ) {
      ctx.beginPath();

      ctx.moveTo(
        startX +
        2,
        startY +
        length * 0.5
      );

      ctx.lineTo(
        startX +
        (
          i % 3 - 1
        ) *
        10,
        startY +
        length * 0.7
      );

      ctx.stroke();
    }
  }

  // ── Missing-looking edge chips at critical HP ────────────────────────────
  if (tier === 3) {
    for (
      let i = 0;
      i < 6;
      i++
    ) {
      const side =
        i % 2;

      const chipY =
        y +
        h *
        (
          0.16 +
          (
            (
              i * 19
            ) %
            68
          ) /
          100
        );

      const chipX =
        side === 0
          ? x + 2
          : x + w - 2;

      const s =
        5 +
        (i % 3) * 3;

      ctx.globalAlpha =
        0.48;

      ctx.fillStyle =
        "rgba(0,0,0,0.85)";

      ctx.beginPath();

      ctx.moveTo(
        chipX,
        chipY - s
      );

      ctx.lineTo(
        chipX +
        (
          side === 0
            ? s * 1.7
            : -s * 1.7
        ),
        chipY - s * 0.25
      );

      ctx.lineTo(
        chipX +
        (
          side === 0
            ? s
            : -s
        ),
        chipY + s
      );

      ctx.lineTo(
        chipX,
        chipY + s * 0.55
      );

      ctx.closePath();
      ctx.fill();
    }
  }

  // ── Internal glow leaks at 50% / 25% ─────────────────────────────────────
  if (tier >= 2) {
    const pulse =
      0.65 +
      Math.sin(
        frame * 0.18
      ) *
      0.35;

    const glowRadius =
      Math.min(
        w,
        h
      ) *
      (
        tier === 2
          ? 0.22
          : 0.34
      );

    const g =
      ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        glowRadius
      );

    g.addColorStop(
      0,
      style.glow
    );

    g.addColorStop(
      1,
      "rgba(0,0,0,0)"
    );

    ctx.globalAlpha =
      (
        tier === 2
          ? 0.13
          : 0.24
      ) *
      pulse;

    ctx.fillStyle = g;

    ctx.beginPath();

    ctx.arc(
      cx,
      cy,
      glowRadius,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  // ── Boss-specific damage behavior ────────────────────────────────────────
  const particleCount =
    tier === 1
      ? 2
      : tier === 2
      ? 6
      : 11;

  const emitParticle = (
    px: number,
    py: number,
    size: number,
    color = style.particle,
    alpha = 0.7
  ) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur =
      tier >= 2
        ? 8
        : 0;

    ctx.fillRect(
      px,
      py,
      size,
      size
    );
  };

  if (
    style.style === "fire"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const rise =
        (
          frame *
          (
            1.1 +
            (i % 4) * 0.3
          ) +
          i * 27
        ) %
        Math.max(
          30,
          h * 0.8
        );

      emitParticle(
        x +
        (
          (
            i * 31
          ) %
          Math.max(
            8,
            w - 10
          )
        ),
        y +
        h * 0.85 -
        rise,
        2 +
        (i % 3),
        i % 2 === 0
          ? style.particle
          : style.glow,
        0.35 +
        tier * 0.12
      );
    }
  }
  else if (
    style.style === "ice" ||
    style.style === "crystal"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const a =
        i * 2.399 +
        frame * 0.012;

      const r =
        Math.max(
          w,
          h
        ) *
        (
          0.36 +
          (i % 4) * 0.05
        );

      emitParticle(
        cx +
        Math.cos(a) * r,
        cy +
        Math.sin(a) * r * 0.6,
        2 +
        (i % 3),
        style.particle,
        0.35 +
        tier * 0.13
      );
    }
  }
  else if (
    style.style === "void" ||
    style.style === "chaos"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const a =
        i * 2.1 +
        frame *
        (
          0.025 +
          tier * 0.006
        );

      const r =
        Math.max(
          w,
          h
        ) *
        (
          0.42 +
          (i % 3) * 0.08
        );

      emitParticle(
        cx +
        Math.cos(a) * r,
        cy +
        Math.sin(a) * r * 0.65,
        2 +
        (i % 2),
        i % 2 === 0
          ? style.glow
          : style.particle,
        0.3 +
        tier * 0.14
      );
    }

    if (
      tier === 3 &&
      Math.floor(
        frame / 5
      ) %
      2 === 0
    ) {
      ctx.globalAlpha =
        0.15;

      ctx.fillStyle =
        style.glow;

      for (
        let i = 0;
        i < 3;
        i++
      ) {
        const stripY =
          y +
          (
            (
              frame * 3 +
              i * 31
            ) %
            Math.max(
              8,
              h
            )
          );

        ctx.fillRect(
          x -
          5 +
          Math.sin(
            frame * 0.5 +
            i
          ) *
          7,
          stripY,
          w + 10,
          2 + i
        );
      }
    }
  }
  else if (
    style.style === "electric"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const px =
        x +
        (
          (
            i * 41
          ) %
          Math.max(
            10,
            w
          )
        );

      const py =
        y +
        (
          (
            i * 29 +
            frame * 2
          ) %
          Math.max(
            10,
            h
          )
        );

      ctx.strokeStyle =
        i % 2 === 0
          ? style.glow
          : style.particle;

      ctx.lineWidth = 2;

      ctx.globalAlpha =
        0.35 +
        tier * 0.13;

      ctx.shadowColor =
        ctx.strokeStyle;

      ctx.shadowBlur = 9;

      ctx.beginPath();

      ctx.moveTo(
        px,
        py
      );

      ctx.lineTo(
        px +
        Math.sin(
          frame * 0.7 +
          i
        ) * 8,
        py + 7
      );

      ctx.lineTo(
        px +
        Math.cos(
          frame * 0.55 +
          i
        ) * 12,
        py + 15
      );

      ctx.stroke();
    }
  }
  else if (
    style.style === "machine"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const rise =
        (
          frame *
          (
            1.4 +
            (i % 3) * 0.4
          ) +
          i * 23
        ) %
        Math.max(
          25,
          h
        );

      emitParticle(
        x +
        (
          (
            i * 37
          ) %
          Math.max(
            10,
            w
          )
        ),
        y +
        h -
        rise,
        2 +
        (i % 2),
        i % 3 === 0
          ? "#ffffff"
          : style.particle,
        0.35 +
        tier * 0.14
      );
    }

    if (
      boss.def.id ===
        "nexus" &&
      tier >= 2
    ) {
      for (
        let i = 0;
        i < 4;
        i++
      ) {
        const gy =
          y +
          (
            (
              frame * 2 +
              i * 23
            ) %
            Math.max(
              8,
              h
            )
          );

        ctx.globalAlpha =
          0.16 +
          tier * 0.05;

        ctx.fillStyle =
          i % 2 === 0
            ? "#22d3ee"
            : "#ef4444";

        ctx.fillRect(
          x +
          Math.sin(
            frame * 0.4 +
            i
          ) *
          7,
          gy,
          w,
          3
        );
      }
    }
  }
  else if (
    style.style === "poison"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const drip =
        (
          frame *
          (
            0.8 +
            (i % 3) * 0.2
          ) +
          i * 17
        ) %
        Math.max(
          20,
          h * 0.7
        );

      emitParticle(
        x +
        (
          (
            i * 43
          ) %
          Math.max(
            8,
            w
          )
        ),
        y +
        h * 0.35 +
        drip,
        3 +
        (i % 2),
        style.particle,
        0.28 +
        tier * 0.13
      );
    }
  }
  else if (
    style.style === "holy"
  ) {
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const rise =
        (
          frame *
          1.1 +
          i * 31
        ) %
        Math.max(
          30,
          h * 1.2
        );

      emitParticle(
        x +
        (
          (
            i * 53
          ) %
          Math.max(
            10,
            w
          )
        ),
        y +
        h -
        rise,
        2 +
        (i % 2),
        style.particle,
        0.3 +
        tier * 0.12
      );
    }
  }
  else {
    // Stone / organic: small chips, bark, dust, scales, shell fragments.
    for (
      let i = 0;
      i < particleCount;
      i++
    ) {
      const fall =
        (
          frame *
          (
            0.7 +
            (i % 3) * 0.16
          ) +
          i * 29
        ) %
        Math.max(
          25,
          h * 0.9
        );

      emitParticle(
        x +
        (
          (
            i * 47
          ) %
          Math.max(
            10,
            w
          )
        ),
        y +
        fall,
        2 +
        (i % 3),
        style.particle,
        0.28 +
        tier * 0.12
      );
    }
  }

  // Sandworm specifically sheds sand/scales; no temple effect here.
  if (
    boss.def.id ===
      "sandworm" &&
    tier >= 2
  ) {
    for (
      let i = 0;
      i < 8;
      i++
    ) {
      const fall =
        (
          frame *
          (
            0.9 +
            i * 0.05
          ) +
          i * 31
        ) %
        Math.max(
          30,
          h
        );

      emitParticle(
        x +
        (
          (
            i * 29
          ) %
          Math.max(
            10,
            w
          )
        ),
        y + fall,
        2 +
        (i % 3),
        "#d6a54a",
        0.45
      );
    }
  }

  // Critical HP pulse is subtle but makes the final stretch readable.
  if (tier === 3) {
    const pulse =
      0.5 +
      Math.sin(
        frame * 0.22
      ) *
      0.5;

    ctx.globalAlpha =
      0.05 +
      pulse * 0.07;

    ctx.fillStyle =
      style.glow;

    ctx.fillRect(
      x - 4,
      y - 4,
      w + 8,
      h + 8
    );
  }

  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
// CATEUS — CELESTIAL HALO ARENA
// A sky-high divine battlefield: moving cloud layers, a huge golden halo,
// distant light pillars, and a cloud sea far below.
// ═════════════════════════════════════════════════════════════════════════════
export function drawCateusArenaBackground(
  ctx: CanvasRenderingContext2D,
  frame: number,
  phase: number
) {
  const phasePower =
    Math.max(
      0,
      Math.min(
        1,
        phase / 3
      )
    );

  // High-altitude sky.
  const sky =
    ctx.createLinearGradient(
      0,
      0,
      0,
      CANVAS_H
    );

  sky.addColorStop(
    0,
    phase >= 3
      ? "#16002f"
      : "#1e3a8a"
  );

  sky.addColorStop(
    0.38,
    phase >= 2
      ? "#6d28d9"
      : "#60a5fa"
  );

  sky.addColorStop(
    0.72,
    "#dbeafe"
  );

  sky.addColorStop(
    1,
    "#fff7d6"
  );

  ctx.fillStyle = sky;

  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    CANVAS_H
  );

  // Soft sun glow behind the halo.
  const sun =
    ctx.createRadialGradient(
      CANVAS_W / 2,
      94,
      8,
      CANVAS_W / 2,
      94,
      330
    );

  sun.addColorStop(
    0,
    "rgba(255,255,255,0.92)"
  );

  sun.addColorStop(
    0.16,
    "rgba(254,240,138,0.60)"
  );

  sun.addColorStop(
    0.48,
    "rgba(250,204,21,0.17)"
  );

  sun.addColorStop(
    1,
    "rgba(255,255,255,0)"
  );

  ctx.fillStyle = sun;

  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    CANVAS_H
  );

  // Giant golden halo above the arena.
  ctx.save();

  ctx.translate(
    CANVAS_W / 2,
    86
  );

  ctx.rotate(
    Math.sin(
      frame * 0.003
    ) * 0.04
  );

  ctx.shadowColor =
    "#fde047";

  ctx.shadowBlur =
    42 +
    phasePower * 35;

  ctx.strokeStyle =
    "#facc15";

  ctx.lineWidth =
    16 +
    phasePower * 4;

  ctx.globalAlpha =
    0.82;

  ctx.beginPath();

  ctx.ellipse(
    0,
    0,
    270,
    63,
    0,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  // Inner white-gold ring.
  ctx.strokeStyle =
    "#fff7cc";

  ctx.lineWidth = 5;

  ctx.globalAlpha =
    0.92;

  ctx.beginPath();

  ctx.ellipse(
    0,
    0,
    232,
    48,
    0,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  // Orbiting sigils on the halo.
  for (
    let i = 0;
    i < 12;
    i++
  ) {
    const a =
      (
        i / 12
      ) *
      Math.PI *
      2 +
      frame * 0.006;

    const x =
      Math.cos(a) *
      270;

    const y =
      Math.sin(a) *
      63;

    ctx.fillStyle =
      i % 3 === 0
        ? "#ffffff"
        : "#fde047";

    ctx.globalAlpha =
      0.65 +
      Math.sin(
        frame * 0.07 +
        i
      ) *
      0.18;

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      4 +
      (
        i % 3
      ),
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.restore();

  // Distant vertical rays from heaven.
  ctx.save();

  ctx.globalCompositeOperation =
    "screen";

  for (
    let i = 0;
    i < 8;
    i++
  ) {
    const x =
      80 +
      i * 122 +
      Math.sin(
        frame * 0.004 +
        i
      ) *
      28;

    const width =
      26 +
      (
        i % 3
      ) *
      14;

    const ray =
      ctx.createLinearGradient(
        x,
        0,
        x,
        CANVAS_H
      );

    ray.addColorStop(
      0,
      "rgba(255,255,255,0.20)"
    );

    ray.addColorStop(
      1,
      "rgba(255,244,180,0)"
    );

    ctx.fillStyle = ray;

    ctx.beginPath();

    ctx.moveTo(
      x - width,
      0
    );

    ctx.lineTo(
      x + width,
      0
    );

    ctx.lineTo(
      x + width * 3,
      CANVAS_H
    );

    ctx.lineTo(
      x - width * 3,
      CANVAS_H
    );

    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  function cloud(
    x: number,
    y: number,
    scale: number,
    alpha: number,
    warm = false
  ) {
    ctx.save();

    ctx.globalAlpha =
      alpha;

    ctx.fillStyle =
      warm
        ? "#fff7d6"
        : "#ffffff";

    ctx.shadowColor =
      warm
        ? "#fde68a"
        : "#dbeafe";

    ctx.shadowBlur =
      20 * scale;

    ctx.beginPath();

    ctx.ellipse(
      x,
      y,
      54 * scale,
      24 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.ellipse(
      x - 38 * scale,
      y + 3 * scale,
      38 * scale,
      21 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.ellipse(
      x + 42 * scale,
      y + 5 * scale,
      44 * scale,
      22 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.ellipse(
      x - 4 * scale,
      y - 18 * scale,
      37 * scale,
      29 * scale,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  }

  // Back cloud layer: slow drift.
  for (
    let i = 0;
    i < 8;
    i++
  ) {
    const width =
      CANVAS_W + 280;

    const x =
      (
        i * 173 +
        frame *
        (
          0.10 +
          (i % 3) * 0.025
        )
      ) %
      width -
      140;

    const y =
      180 +
      (
        (
          i * 71
        ) %
        205
      );

    cloud(
      x,
      y,
      0.62 +
      (
        i % 4
      ) * 0.09,
      0.33,
      i % 4 === 0
    );
  }

  // Front cloud wisps.
  for (
    let i = 0;
    i < 6;
    i++
  ) {
    const width =
      CANVAS_W + 360;

    const x =
      width -
      (
        (
          i * 227 +
          frame *
          (
            0.18 +
            (i % 2) * 0.045
          )
        ) %
        width
      ) -
      180;

    const y =
      300 +
      (
        (
          i * 83
        ) %
        145
      );

    cloud(
      x,
      y,
      0.88 +
      (
        i % 3
      ) * 0.12,
      0.46,
      true
    );
  }

  // Infinite cloud sea below the combat space.
  const cloudSea =
    ctx.createLinearGradient(
      0,
      CANVAS_H - 140,
      0,
      CANVAS_H
    );

  cloudSea.addColorStop(
    0,
    "rgba(255,255,255,0)"
  );

  cloudSea.addColorStop(
    0.35,
    "rgba(255,255,255,0.56)"
  );

  cloudSea.addColorStop(
    1,
    "rgba(255,248,220,0.98)"
  );

  ctx.fillStyle =
    cloudSea;

  ctx.fillRect(
    0,
    CANVAS_H - 160,
    CANVAS_W,
    160
  );

  for (
    let i = 0;
    i < 10;
    i++
  ) {
    cloud(
      35 +
      i * 105 +
      Math.sin(
        frame * 0.006 +
        i
      ) *
      12,
      CANVAS_H -
      38 +
      Math.sin(
        frame * 0.013 +
        i * 1.7
      ) *
      8,
      1.15,
      0.78,
      true
    );
  }

  // Phase escalation: gold motes become violet/white near Phase 4.
  const moteCount =
    22 +
    phase * 12;

  for (
    let i = 0;
    i < moteCount;
    i++
  ) {
    const x =
      (
        i * 149 +
        frame *
        (
          0.22 +
          (i % 5) * 0.04
        )
      ) %
      CANVAS_W;

    const y =
      (
        i * 83 +
        frame *
        (
          0.12 +
          (i % 4) * 0.025
        )
      ) %
      (
        CANVAS_H -
        80
      );

    ctx.globalAlpha =
      0.25 +
      (
        i % 4
      ) * 0.10;

    ctx.fillStyle =
      phase >= 3 &&
      i % 3 === 0
        ? "#c084fc"
        : i % 2 === 0
        ? "#fde047"
        : "#ffffff";

    ctx.fillRect(
      x,
      y,
      2 +
      (
        i % 3
      ),
      2 +
      (
        i % 3
      )
    );
  }

  ctx.globalAlpha = 1;

  // No ground platform: both combatants float here.
}

// ═════════════════════════════════════════════════════════════════════════════
// ARCEUS — GOLDEN HEAVEN
// True-final arena: no floor and no platforms. The player and ARCEUS float
// between cloud layers while huge divine rings turn around a golden sun.
// ═════════════════════════════════════════════════════════════════════════════
export function drawArceusArenaBackground(
  ctx: CanvasRenderingContext2D,
  frame: number,
  phase: number
) {
  const power =
    Math.max(
      0,
      Math.min(
        1,
        phase / 3
      )
    );

  const sky = ctx.createLinearGradient(
    0,
    0,
    0,
    CANVAS_H
  );

  sky.addColorStop(
    0,
    phase >= 3
      ? "#120817"
      : "#2b1a03"
  );
  sky.addColorStop(
    0.35,
    phase >= 2
      ? "#5b3207"
      : "#8a5a13"
  );
  sky.addColorStop(
    0.68,
    "#d99b2b"
  );
  sky.addColorStop(
    1,
    "#fff7d6"
  );

  ctx.fillStyle = sky;
  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    CANVAS_H
  );

  // Giant divine sun.
  const sunX = CANVAS_W / 2;
  const sunY = 92;

  const sun = ctx.createRadialGradient(
    sunX,
    sunY,
    0,
    sunX,
    sunY,
    310
  );

  sun.addColorStop(0, "rgba(255,255,255,1)");
  sun.addColorStop(0.10, "rgba(255,247,204,0.96)");
  sun.addColorStop(0.28, "rgba(253,224,71,0.68)");
  sun.addColorStop(0.58, "rgba(245,158,11,0.20)");
  sun.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = sun;
  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    CANVAS_H
  );

  // Massive rotating rings.
  ctx.save();
  ctx.translate(sunX, sunY);

  for (let ring = 0; ring < 4; ring++) {
    ctx.save();
    ctx.rotate(
      frame *
      (0.0028 + ring * 0.0013) *
      (ring % 2 === 0 ? 1 : -1)
    );

    ctx.globalAlpha =
      0.82 - ring * 0.10;
    ctx.strokeStyle =
      ring % 2 === 0
        ? "#fde047"
        : "#ffffff";
    ctx.lineWidth =
      13 - ring * 2;
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur =
      34 + power * 34;

    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      245 + ring * 55,
      54 + ring * 18,
      ring * 0.28,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // Ring runes / stars.
    for (let i = 0; i < 10; i++) {
      const a =
        (i / 10) *
        Math.PI * 2 +
        ring * 0.17;

      const x =
        Math.cos(a) *
        (245 + ring * 55);
      const y =
        Math.sin(a) *
        (54 + ring * 18);

      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha =
        0.55 +
        Math.sin(
          frame * 0.07 +
          i +
          ring
        ) * 0.22;
      ctx.beginPath();
      ctx.arc(
        x,
        y,
        3 + ring,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.restore();

  function cloud(
    x: number,
    y: number,
    scale: number,
    alpha: number
  ) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fffaf0";
    ctx.shadowColor = "#fde68a";
    ctx.shadowBlur = 18 * scale;

    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      62 * scale,
      25 * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.ellipse(
      x - 46 * scale,
      y + 4 * scale,
      40 * scale,
      21 * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.ellipse(
      x + 48 * scale,
      y + 5 * scale,
      43 * scale,
      22 * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.ellipse(
      x,
      y - 20 * scale,
      39 * scale,
      30 * scale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  // Clouds at multiple depths — still no actual floor/platform collision.
  for (let i = 0; i < 9; i++) {
    const span = CANVAS_W + 320;
    const x =
      (
        i * 181 +
        frame *
        (0.11 + (i % 3) * 0.025)
      ) % span -
      160;

    const y =
      205 +
      ((i * 67) % 225);

    cloud(
      x,
      y,
      0.62 + (i % 4) * 0.10,
      0.28 + (i % 3) * 0.08
    );
  }

  for (let i = 0; i < 7; i++) {
    const span = CANVAS_W + 420;
    const x =
      span -
      (
        (
          i * 229 +
          frame *
          (0.19 + (i % 2) * 0.04)
        ) % span
      ) -
      210;

    const y =
      320 +
      ((i * 79) % 145);

    cloud(
      x,
      y,
      0.90 + (i % 3) * 0.13,
      0.40
    );
  }

  // Gold motes and falling light streaks intensify by phase.
  const motes =
    30 + phase * 18;

  for (let i = 0; i < motes; i++) {
    const x =
      (
        i * 149 +
        frame *
        (0.22 + (i % 5) * 0.05)
      ) % CANVAS_W;

    const y =
      (
        i * 91 +
        frame *
        (0.20 + (i % 4) * 0.04)
      ) % CANVAS_H;

    ctx.globalAlpha =
      0.28 +
      (i % 4) * 0.10;

    ctx.fillStyle =
      i % 4 === 0
        ? "#ffffff"
        : "#fde047";

    ctx.fillRect(
      x,
      y,
      2 + (i % 3),
      6 + (i % 4) * 3
    );
  }

  ctx.globalAlpha = 1;
}


