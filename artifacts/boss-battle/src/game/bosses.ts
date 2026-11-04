import { BossDefinition, BossState, Player, Projectile } from "./types";
export type { BossDefinition };
import { CANVAS_W, FLOOR_Y } from "./constants";

let nextId = 1000;
function pid() { return nextId++; }

// ─────────────────────────────────────────────
// Helper: spawn a projectile aimed at player
// ─────────────────────────────────────────────
function aimAtPlayer(
  bx: number, by: number,
  player: Player,
  speed: number,
  damage: number,
  color: string,
  radius: number,
  type: Projectile["type"],
  projectiles: Projectile[]
) {
  const dx = (player.pos.x + 14) - bx;
  const dy = (player.pos.y + 28) - by;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  projectiles.push({
    id: pid(), pos: { x: bx, y: by },
    vel: { x: (dx / dist) * speed, y: (dy / dist) * speed },
    radius, damage, color, fromBoss: true, life: 240, type,
  });
}

function spreadShot(
  bx: number, by: number,
  count: number, spread: number, speed: number,
  damage: number, color: string, radius: number,
  type: Projectile["type"],
  projectiles: Projectile[]
) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI) + (i - (count - 1) / 2) * spread;
    projectiles.push({
      id: pid(), pos: { x: bx, y: by },
      vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
      radius, damage, color, fromBoss: true, life: 200, type,
    });
  }
}

// ─────────────────────────────────────────────
// THE SANDWORM
// ─────────────────────────────────────────────
const sandwormDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const segments = 9;
  // Keep a curved, separated body even after the burrow "emerged" flag is set.
  // The former (1 - emerged) spacing collapsed every segment behind the head.
  const bend = pos.x > CANVAS_W / 2 ? -1 : 1;
  const baseY = Math.min(FLOOR_Y + 18, pos.y + 174);
  const baseX = pos.x + bend * 100;
  ctx.save();
  // The buried portion belongs below the sand, not over the floor or HUD.
  ctx.beginPath();
  ctx.rect(0, 0, CANVAS_W, FLOOR_Y);
  ctx.clip();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 12;

  for (let i = segments; i >= 1; i--) {
    const t = i / segments;
    const sway = Math.sin(frame * 0.06 + t * 3) * 8 * Math.sin(t * Math.PI);
    const segX = pos.x + bend * Math.sin(t * Math.PI / 2) * 100 + sway;
    const segY = pos.y + 16 + (baseY - pos.y - 16) * t;
    const r = 29 - t * 7;
    const grad = ctx.createRadialGradient(segX - 7, segY - 8, 2, segX, segY, r);
    grad.addColorStop(0, phase.glowColor);
    grad.addColorStop(0.55, phase.color);
    grad.addColorStop(1, "#451a03");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(segX, segY, r, r * 0.86, -bend * t * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(30,10,0,0.65)";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Raised armor rings make the exposed body read as connected segments.
    ctx.strokeStyle = "rgba(254,243,199,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(segX - 2, segY - 2, r * 0.72, Math.PI * 1.08, Math.PI * 1.78);
    ctx.stroke();
  }

  // Sand piles hide the base of the last segment at the ground opening.
  if (pos.y < FLOOR_Y && baseY >= FLOOR_Y) {
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#b77916";
    ctx.beginPath();
    ctx.ellipse(baseX, FLOOR_Y - 2, 38, 9, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    for (let i = 0; i < 7; i++) {
      const x = baseX - 32 + i * 10;
      ctx.beginPath();
      ctx.ellipse(x, FLOOR_Y - 3 - Math.abs(Math.sin(i * 2 + frame * 0.04)) * 4, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Head
  ctx.shadowBlur = 30;
  const headGrad = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 36);
  headGrad.addColorStop(0, "#fef3c7");
  headGrad.addColorStop(0.4, phase.glowColor);
  headGrad.addColorStop(1, phase.color);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y, 36, 34, Math.sin(frame * 0.05) * 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Big open mouth
  const mouthOpen = 0.55 + Math.sin(frame * 0.12) * 0.12; // animates open/close
  const mouthCX = pos.x;
  const mouthCY = pos.y + 6;
  const mouthRX = 26;
  const mouthRY = 22 * mouthOpen;

  // Mouth cavity (dark)
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#1a0000";
  ctx.beginPath();
  ctx.ellipse(mouthCX, mouthCY, mouthRX, mouthRY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Throat glow
  const throatGrad = ctx.createRadialGradient(mouthCX, mouthCY, 0, mouthCX, mouthCY, mouthRX * 0.7);
  throatGrad.addColorStop(0, "#dc2626cc");
  throatGrad.addColorStop(1, "transparent");
  ctx.fillStyle = throatGrad;
  ctx.beginPath();
  ctx.ellipse(mouthCX, mouthCY, mouthRX * 0.7, mouthRY * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Teeth — evenly spaced around the mouth rim
  ctx.shadowColor = "#fef3c7";
  ctx.shadowBlur = 4;
  ctx.fillStyle = "#fef3c7";
  const toothCount = 10;
  for (let t = 0; t < toothCount; t++) {
    const ang = (t / toothCount) * Math.PI * 2;
    const tx = mouthCX + Math.cos(ang) * mouthRX;
    const ty = mouthCY + Math.sin(ang) * mouthRY;
    const innerTX = mouthCX + Math.cos(ang) * (mouthRX - 10);
    const innerTY = mouthCY + Math.sin(ang) * (mouthRY - 8);
    const toothW = 5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(innerTX - Math.sin(ang) * toothW, innerTY + Math.cos(ang) * toothW);
    ctx.lineTo(innerTX + Math.sin(ang) * toothW, innerTY - Math.cos(ang) * toothW);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
};

export const sandworm: BossDefinition = {
  id: "sandworm",
  name: "Sandworm",
  subtitle: "Terror of the Deep",
  lore: "A colossal worm that has tunneled through stone for millennia. Its roar shakes the earth.",
  introText: "You hear a rumble beneath your feet, and the ground erupts as a massive sandworm emerges from the desert sands.",
  maxHp: 1200,
  w: 72, h: 80,
  bgGradient: ["#78350f", "#1c0a00"],
  arena: "desert",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#92400e", glowColor: "#fbbf24",
      speed: 1.8,
      attacks: [
        {
          name: "sandBlast",
          duration: 60, cooldown: 80, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              aimAtPlayer(boss.pos.x, boss.pos.y, player, 5 + i * 0.4, 8, "#fbbf24", 7, "sand", projectiles);
            }
          },
        },
        {
          name: "burrow",
          duration: 90, cooldown: 200, lastUsed: -999,
          execute(boss, _player, _projectiles) {
            boss.state.burrowing = true;
            boss.state.burrowTimer = 0;
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#7c2d12", glowColor: "#f97316",
      speed: 2.8,
      attacks: [
        {
          name: "sandStorm",
          duration: 80, cooldown: 80, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 6; i++) {
              aimAtPlayer(boss.pos.x, boss.pos.y, player, 5 + i * 0.4, 8, "#f97316", 8, "sand", projectiles);
            }
          },
        },
        {
          name: "groundSlam",
          duration: 340, cooldown: 220, lastUsed: -999,
          execute(boss) {
            boss.state.slamming = true;
            boss.state.slamPhase = "center";
            boss.state.slamTimer = 0;
            boss.state.shockwave = null;
          },
        },
        {
          name: "burrow",
          duration: 60, cooldown: 140, lastUsed: -999,
          execute(boss) {
            boss.state.burrowing = true;
            boss.state.burrowTimer = 0;
          },
        },
      ],
    },
  ],
  drawBoss: sandwormDraw,
};

// ─────────────────────────────────────────────
// THE DRAGON TYRANT
// ─────────────────────────────────────────────
function drawDragonHead(
  ctx: CanvasRenderingContext2D,
  hx: number, hy: number,
  phase: { color: string; glowColor: string },
  frame: number,
  breathActive: boolean,
  scale = 1.0,
) {
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 18 * scale;

  // Head
  ctx.fillStyle = phase.color;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 22 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horns
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(hx - 9 * scale, hy - 18 * scale);
  ctx.lineTo(hx - 17 * scale, hy - 38 * scale);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx + 9 * scale, hy - 18 * scale);
  ctx.lineTo(hx + 17 * scale, hy - 38 * scale);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.ellipse(hx - 8 * scale, hy - 5 * scale, 5 * scale, 5 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(hx + 8 * scale, hy - 5 * scale, 5 * scale, 5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.ellipse(hx - 8 * scale, hy - 5 * scale, 2 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(hx + 8 * scale, hy - 5 * scale, 2 * scale, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fire breath stream when attacking
  if (breathActive) {
    const breathLen = 80 + Math.sin(frame * 0.3) * 20;
    const breathDir = hx < 500 ? -1 : 1; // away from center
    const breathGrad = ctx.createLinearGradient(hx, hy, hx + breathDir * breathLen, hy + 10);
    breathGrad.addColorStop(0, "#fef08a");
    breathGrad.addColorStop(0.5, "#f97316");
    breathGrad.addColorStop(1, "transparent");
    ctx.fillStyle = breathGrad;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 5);
    ctx.lineTo(hx + breathDir * breathLen, hy + 18);
    ctx.lineTo(hx + breathDir * breathLen, hy - 6);
    ctx.lineTo(hx, hy - 5);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

const dragonDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const wingFlap = Math.sin(frame * 0.15) * 25;
  const cx = pos.x + def.w / 2;
  const breathActive = boss.currentAttack === "tripleFireBreath" || boss.currentAttack === "fireBreath";
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 22;

  // Wings
  ctx.fillStyle = phase.color + "bb";
  ctx.beginPath();
  ctx.moveTo(pos.x + 10, pos.y + 10);
  ctx.bezierCurveTo(pos.x - 70, pos.y - 30 + wingFlap, pos.x - 100, pos.y + 40, pos.x - 35, pos.y + 60);
  ctx.bezierCurveTo(pos.x - 10, pos.y + 40, pos.x, pos.y + 30, pos.x + 10, pos.y + 10);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w - 10, pos.y + 10);
  ctx.bezierCurveTo(pos.x + def.w + 70, pos.y - 30 + wingFlap, pos.x + def.w + 100, pos.y + 40, pos.x + def.w + 35, pos.y + 60);
  ctx.bezierCurveTo(pos.x + def.w + 10, pos.y + 40, pos.x + def.w, pos.y + 30, pos.x + def.w - 10, pos.y + 10);
  ctx.fill();

  // Body
  const bGrad = ctx.createRadialGradient(cx, pos.y + def.h / 2, 0, cx, pos.y + def.h / 2, 70);
  bGrad.addColorStop(0, phase.glowColor + "cc");
  bGrad.addColorStop(1, phase.color);
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + def.h / 2, def.w / 2, def.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly scales
  ctx.fillStyle = "rgba(255,200,100,0.25)";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, pos.y + 35 + i * 12, 14 - i * 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Neck connectors to side heads
  ctx.strokeStyle = phase.color;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(cx - 12, pos.y + 10);
  ctx.quadraticCurveTo(cx - 40, pos.y - 20, cx - 52, pos.y - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 12, pos.y + 10);
  ctx.quadraticCurveTo(cx + 40, pos.y - 20, cx + 52, pos.y - 10);
  ctx.stroke();

  // Three heads: left, center, right
  const headScale = boss.phase >= 1 ? 1.0 : 0.85; // side heads slightly smaller in phase 1
  drawDragonHead(ctx, cx - 52, pos.y - 10, phase, frame, breathActive && boss.phase >= 1, headScale * 0.85);
  drawDragonHead(ctx, cx, pos.y - 10, phase, frame, breathActive, 1.0);
  drawDragonHead(ctx, cx + 52, pos.y - 10, phase, frame, breathActive && boss.phase >= 1, headScale * 0.85);

  ctx.restore();
};

function fireBreathTick(boss: BossState, player: Player, projectiles: Projectile[], _frame: number, fromHeads: boolean) {
  if (boss.attackTimer % 5 !== 0) return;
  const cx = boss.pos.x + boss.def.w / 2;
  const cy = boss.pos.y + boss.def.h * 0.3;
  const heads = fromHeads ? [-52, 0, 52] : [0];
  for (const offset of heads) {
    const hx = cx + offset;
    const hy = cy;
    const tx = player.pos.x + player.w / 2;
    const ty = player.pos.y + player.h / 2 + 80; // bias downward
    const dx = tx - hx;
    const dy = ty - hy;
    const dist = Math.hypot(dx, dy) || 1;
    const spd = 4.5; // slower so player can dodge
    const vx = (dx / dist) * spd;
    const vy = (dy / dist) * spd;
    for (let i = -1; i <= 1; i++) {
      projectiles.push({
        id: pid(),
        pos: { x: hx, y: hy },
        vel: { x: vx + i * 0.9, y: vy + i * 0.4 },
        radius: 18, damage: 12, color: i === 0 ? "#f97316" : "#fb923c",
        fromBoss: true, life: 65, type: "fire", // short life = limited range
      });
    }
  }
}

export const dragonTyrant: BossDefinition = {
  id: "dragon_tyrant",
  name: "Dragon Tyrant",
  subtitle: "Sovereign of Ash and Flame",
  lore: "A dragon who rules entire kingdoms through fear. Its breath reduces cities to cinder.",
  introText: "The ground trembles as a colossal dragon descends from the skies.",
  maxHp: 1500,
  w: 80, h: 90,
  bgGradient: ["#3b0a0a", "#0c0402"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#991b1b", glowColor: "#fb923c",
      speed: 1.5,
      attacks: [
        {
          name: "fireBreath",
          duration: 180, cooldown: 600, lastUsed: -999,
          execute(_boss, _player, _projs) { /* continuous via tick */ },
          tick(boss, player, projectiles, frame) {
            fireBreathTick(boss, player, projectiles, frame, false);
          },
        },
        {
          name: "swoop",
          duration: 80, cooldown: 200, lastUsed: -999,
          execute(boss, _player, projectiles) {
            spreadShot(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h, 5, 0.3, 5, 10, "#ef4444", 8, "fire", projectiles);
            boss.state.swooping = true;
          },
        },
      ],
    },
    {
      hpThreshold: 0.45,
      color: "#7f1d1d", glowColor: "#dc2626",
      speed: 2.6,
      attacks: [
        {
          name: "tripleFireBreath",
          duration: 180, cooldown: 600, lastUsed: -999,
          execute(_boss, _player, _projs) { /* continuous via tick */ },
          tick(boss, player, projectiles, frame) {
            fireBreathTick(boss, player, projectiles, frame, true);
          },
        },
        {
          name: "infernoRain",
          duration: 120, cooldown: 70, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 7; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: (Math.random() - 0.5) * 6, y: Math.random() * 4 + 3 },
                radius: 11, damage: 14, color: "#dc2626", fromBoss: true, life: 200, type: "fire",
              });
            }
          },
        },
        {
          name: "dragonRoar",
          duration: 60, cooldown: 100, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 14; i++) {
              const angle = (i / 14) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 7, y: Math.sin(angle) * 7 },
                radius: 9, damage: 10, color: "#f97316", fromBoss: true, life: 120, type: "fire",
              });
            }
          },
        },
      ],
    },
  ],
  drawBoss: dragonDraw,
};

// ─────────────────────────────────────────────
// THE SHADOW GOLEM
// ─────────────────────────────────────────────
const shadowGolemDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const pulse = 0.85 + Math.sin(frame * 0.08) * 0.15;

  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 28;

  // Void tendrils
  ctx.strokeStyle = phase.glowColor + "88";
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    const angle = frame * 0.04 + (i / 5) * Math.PI * 2;
    const len = 50 + Math.sin(frame * 0.1 + i) * 20;
    ctx.beginPath();
    ctx.moveTo(pos.x + def.w / 2, pos.y + def.h / 2);
    ctx.lineTo(
      pos.x + def.w / 2 + Math.cos(angle) * len,
      pos.y + def.h / 2 + Math.sin(angle) * len,
    );
    ctx.stroke();
  }

  // Body (dark void)
  const bodyGrad = ctx.createRadialGradient(pos.x + def.w / 2, pos.y + def.h / 2, 0, pos.x + def.w / 2, pos.y + def.h / 2, def.w / 2 * pulse);
  bodyGrad.addColorStop(0, phase.glowColor + "cc");
  bodyGrad.addColorStop(0.5, phase.color + "dd");
  bodyGrad.addColorStop(1, "#000000");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2, pos.y + def.h / 2, def.w / 2 * pulse, def.h / 2 * pulse, frame * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (two bright orbs)
  ctx.shadowBlur = 20;
  ctx.fillStyle = phase.glowColor;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2 - 18, pos.y + def.h / 2 - 10, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2 + 18, pos.y + def.h / 2 - 10, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0f0f23";
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2 - 18, pos.y + def.h / 2 - 10, 4, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(pos.x + def.w / 2 + 18, pos.y + def.h / 2 - 10, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.strokeStyle = phase.color;
  ctx.lineWidth = 10;
  const armL = Math.sin(frame * 0.1) * 15;
  ctx.beginPath();
  ctx.moveTo(pos.x + 8, pos.y + def.h / 2);
  ctx.lineTo(pos.x - 30, pos.y + def.h / 2 + armL);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w - 8, pos.y + def.h / 2);
  ctx.lineTo(pos.x + def.w + 30, pos.y + def.h / 2 - armL);
  ctx.stroke();

  ctx.restore();
};

export const shadowGolem: BossDefinition = {
  id: "shadow_golem",
  name: "Shadow Golem",
  subtitle: "Darkness Incarnate",
  lore: "Born from the darkness between dimensions. It devours light and warps reality around it.",
  introText: "You enter the arena, and the shadows coalesce into a figure of darkness.",
  maxHp: 1350,
  w: 76, h: 84,
  bgGradient: ["#1e1b4b", "#020617"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#312e81", glowColor: "#818cf8",
      speed: 1.4,
      attacks: [
        {
          name: "voidOrbs",
          duration: 70, cooldown: 85, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) {
              aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 5 + i * 0.6, 11, "#818cf8", 9, "normal", projectiles);
            }
          },
        },
        {
          name: "darkPulse",
          duration: 50, cooldown: 130, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              const angle = (i / 10) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 5, y: Math.sin(angle) * 5 },
                radius: 8, damage: 12, color: "#6366f1", fromBoss: true, life: 150, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#1e1b4b", glowColor: "#a78bfa",
      speed: 2.4,
      attacks: [
        {
          name: "shadowRain",
          duration: 100, cooldown: 70, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 8; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: (Math.random() - 0.5) * 8, y: Math.random() * 5 + 2 },
                radius: 8, damage: 13, color: "#a78bfa", fromBoss: true, life: 200, type: "normal",
              });
            }
          },
        },
        {
          name: "teleportStrike",
          duration: 40, cooldown: 100, lastUsed: -999,
          execute(boss, player, projectiles) {
            boss.state.teleporting = true;
            boss.state.teleportTarget = { x: player.pos.x + 100, y: player.pos.y - 50 };
            spreadShot(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, 6, 0.45, 7, 13, "#a78bfa", 8, "normal", projectiles);
          },
        },
        {
          name: "voidExplosion",
          duration: 500, cooldown: 1200, lastUsed: -999,
          execute(boss) {
            boss.state.doingVoidBurst = true;
            boss.state.voidBurstPhase = "center";
            boss.state.voidBurstTimer = 0;
          },
        },
      ],
    },
  ],
  drawBoss: shadowGolemDraw,
};

// ─────────────────────────────────────────────
// THE FROST TITAN
// ─────────────────────────────────────────────
const frostTitanDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 18;

  // Crystalline body
  const bGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  bGrad.addColorStop(0, "#bfdbfe");
  bGrad.addColorStop(0.5, phase.color);
  bGrad.addColorStop(1, "#1e3a5f");
  ctx.fillStyle = bGrad;
  // Main torso
  ctx.beginPath();
  ctx.roundRect(pos.x + 8, pos.y + 20, def.w - 16, def.h - 20, 8);
  ctx.fill();
  ctx.strokeStyle = "#7dd3fc";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Ice crystals (decoration)
  ctx.fillStyle = "#e0f2fe";
  ctx.globalAlpha = 0.7;
  for (let i = 0; i < 5; i++) {
    const cx = pos.x + 14 + i * (def.w - 28) / 4;
    const cy = pos.y + 25 + Math.sin(i * 1.3) * 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 4, cy);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - 4, cy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Head (helmet-like)
  ctx.fillStyle = phase.color;
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2, pos.y + 10, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ice crown spikes
  ctx.fillStyle = "#bfdbfe";
  for (let i = -2; i <= 2; i++) {
    const sx = pos.x + def.w / 2 + i * 12;
    const sy = pos.y - 6;
    const sh = 16 + Math.abs(i) * (-3);
    ctx.beginPath();
    ctx.moveTo(sx - 4, sy);
    ctx.lineTo(sx, sy - sh);
    ctx.lineTo(sx + 4, sy);
    ctx.closePath();
    ctx.fill();
  }

  // Eyes (cold blue glow)
  ctx.fillStyle = "#7dd3fc";
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2 - 11, pos.y + 6, 7, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(pos.x + def.w / 2 + 11, pos.y + 6, 7, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0c4a6e";
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2 - 11, pos.y + 6, 3, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(pos.x + def.w / 2 + 11, pos.y + 6, 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  const armSway = Math.sin(frame * 0.07) * 8;
  ctx.fillStyle = phase.color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.roundRect(pos.x - 18, pos.y + 22 + armSway, 22, def.h - 50, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(pos.x + def.w - 4, pos.y + 22 - armSway, 22, def.h - 50, 6);
  ctx.fill();

  ctx.restore();
};

export const frostTitan: BossDefinition = {
  id: "frost_titan",
  name: "Frostbane",
  subtitle: "Lord of the Eternal Winter",
  lore: "An ancient giant frozen in ice for an age. Now thawed and furious, it seeks to freeze the world.",
  introText: "A chilling wind sweeps through the arena as a towering frost titan emerges from the ice.",
  maxHp: 1560,
  w: 78, h: 96,
  bgGradient: ["#0c2444", "#020c1b"],
  arena: "blizzard_peak",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#1e40af", glowColor: "#7dd3fc",
      speed: 1.2,
      attacks: [
        {
          name: "iceBeam",
          duration: 100, cooldown: 80, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: player.pos.x < boss.pos.x ? -9 - i * 0.3 : 9 + i * 0.3, y: (i - 2) * 1.2 },
                radius: 9, damage: 10, color: "#7dd3fc", fromBoss: true, life: 180, type: "ice",
              });
            }
          },
        },
        {
          name: "iceShards",
          duration: 60, cooldown: 110, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 8; i++) {
              const angle = (i / 8) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 5.5, y: Math.sin(angle) * 5.5 },
                radius: 7, damage: 9, color: "#bae6fd", fromBoss: true, life: 160, type: "ice",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#1d4ed8", glowColor: "#38bdf8",
      speed: 2.0,
      attacks: [
        {
          name: "blizzard",
          duration: 140, cooldown: 60, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 10; i++) {
              aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 6 + Math.random() * 2, 11, "#38bdf8", 8, "ice", projectiles);
            }
          },
        },
        {
          name: "glacierStomp",
          duration: 80, cooldown: 120, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 6; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2 + (i - 3) * 60, y: boss.pos.y + boss.def.h },
                vel: { x: (i - 3) * 1.5, y: 3 },
                radius: 12, damage: 14, color: "#93c5fd", fromBoss: true, life: 120, type: "ice",
              });
            }
          },
        },
      ],
    },
  ],
  drawBoss: frostTitanDraw,
};

// ─────────────────────────────────────────────
// THE PLAGUE BRINGER
// ─────────────────────────────────────────────
const plagueDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const bob = Math.sin(frame * 0.07) * 5;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 20;

  // Miasma cloud (aura)
  ctx.globalAlpha = 0.2 + Math.sin(frame * 0.06) * 0.08;
  for (let i = 0; i < 5; i++) {
    const angle = frame * 0.03 + i * Math.PI * 2 / 5;
    const r = 55 + Math.sin(frame * 0.05 + i) * 10;
    ctx.fillStyle = phase.glowColor;
    ctx.beginPath();
    ctx.arc(pos.x + def.w / 2 + Math.cos(angle) * r * 0.5, pos.y + def.h / 2 + Math.sin(angle) * r * 0.3, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Robes / body
  ctx.fillStyle = "#1a2e0a";
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w / 2, pos.y + bob);
  ctx.bezierCurveTo(pos.x + def.w + 10, pos.y + 30 + bob, pos.x + def.w, pos.y + def.h + bob, pos.x + def.w / 2, pos.y + def.h + bob);
  ctx.bezierCurveTo(pos.x, pos.y + def.h + bob, pos.x - 10, pos.y + 30 + bob, pos.x + def.w / 2, pos.y + bob);
  ctx.fill();
  ctx.strokeStyle = phase.glowColor + "55";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Glowing vials / body pattern
  ctx.fillStyle = phase.glowColor + "88";
  ctx.shadowBlur = 12;
  for (let i = 0; i < 4; i++) {
    const vx = pos.x + def.w / 2 - 18 + i * 12;
    const vy = pos.y + 30 + bob + Math.sin(frame * 0.1 + i) * 4;
    ctx.beginPath();
    ctx.roundRect(vx, vy, 8, 16, 3);
    ctx.fill();
  }

  // Head (skull-like)
  const headGrad = ctx.createRadialGradient(pos.x + def.w / 2, pos.y - 8 + bob, 0, pos.x + def.w / 2, pos.y - 8 + bob, 26);
  headGrad.addColorStop(0, "#4d7c0f");
  headGrad.addColorStop(0.7, phase.color);
  headGrad.addColorStop(1, "#000");
  ctx.fillStyle = headGrad;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2, pos.y - 8 + bob, 26, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (hollow skull eyes)
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w / 2 - 10, pos.y - 10 + bob, 6, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(pos.x + def.w / 2 + 10, pos.y - 10 + bob, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Staff
  ctx.strokeStyle = "#3d6e0e";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w + 10, pos.y - 20 + bob);
  ctx.lineTo(pos.x + def.w + 10, pos.y + def.h + bob);
  ctx.stroke();
  // Orb on staff
  ctx.fillStyle = phase.glowColor;
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(pos.x + def.w + 10, pos.y - 26 + bob, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

export const plagueBringer: BossDefinition = {
  id: "plague_bringer",
  name: "Plague Bringer",
  subtitle: "Harbinger of the Final Rot",
  lore: "A necromancer who unleashed a pestilence that consumed three empires. Death follows in its wake.",
  introText: "The air grows thick with disease and decay, and from above the tower descends the Plague Bringer.",
  maxHp: 1440,
  w: 70, h: 88,
  bgGradient: ["#1a2e00", "#020a00"],
  arena: "witch_tower_top",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#3f6212", glowColor: "#84cc16",
      speed: 1.3,
      attacks: [
        {
          name: "poisonBlob",
          duration: 60, cooldown: 75, lastUsed: -999,
          execute(boss, player, projectiles) {
            aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 5, 13, "#84cc16", 12, "poison", projectiles);
            aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 4, 10, "#65a30d", 9, "poison", projectiles);
          },
        },
        {
          name: "miasmaCloud",
          duration: 90, cooldown: 130, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 9; i++) {
              const angle = (i / 9) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 3.5, y: Math.sin(angle) * 3.5 },
                radius: 11, damage: 10, color: "#a3e635", fromBoss: true, life: 220, type: "poison",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.45,
      color: "#1a4002", glowColor: "#4ade80",
      speed: 2.0,
      attacks: [
        {
          name: "deathRain",
          duration: 120, cooldown: 65, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 8; i++) {
              aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 5 + Math.random() * 3, 12, "#4ade80", 10, "poison", projectiles);
            }
          },
        },
        {
          name: "cursedBurst",
          duration: 50, cooldown: 90, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 14; i++) {
              const angle = (i / 14) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 6.5, y: Math.sin(angle) * 6.5 },
                radius: 8, damage: 11, color: "#86efac", fromBoss: true, life: 160, type: "poison",
              });
            }
          },
        },
      ],
    },
  ],
  drawBoss: plagueDraw,
};

// ─────────────────────────────────────────────
// THE VOID LEVIATHAN
// ─────────────────────────────────────────────
const leviDrawBoss = (
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];

  const cx = pos.x + def.w / 2;
  const cy = pos.y + def.h / 2;

  const pulse =
    1 + Math.sin(frame * 0.07) * 0.06;

  ctx.save();

  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 18;

  // ── Outer void distortion ───────────────────────────────────────
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = "#14071f";

  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy,
    82 * pulse,
    72 * pulse,
    frame * 0.01,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.globalAlpha = 1;

  // ── Dark tentacles ──────────────────────────────────────────────
  ctx.strokeStyle = "#09090b";
  ctx.lineWidth = 8;

  for (let i = 0; i < 6; i++) {
    const baseAngle =
      frame * 0.04 +
      (i / 6) * Math.PI * 2;

    const len =
      55 +
      Math.sin(
        frame * 0.08 + i * 1.2
      ) * 20;

    const cx1 =
      cx +
      Math.cos(baseAngle + 0.5) *
        len *
        0.5;

    const cy1 =
      cy +
      Math.sin(baseAngle + 0.5) *
        len *
        0.5;

    const ex =
      cx +
      Math.cos(baseAngle) * len;

    const ey =
      cy +
      Math.sin(baseAngle) * len;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(
      cx1,
      cy1,
      ex,
      ey
    );
    ctx.stroke();

    // Dim purple tips
    ctx.fillStyle = "#2e1065";

    ctx.beginPath();
    ctx.arc(
      ex,
      ey,
      5,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // ── Black body / core ───────────────────────────────────────────
  const coreGrad =
    ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      42 * pulse
    );

  coreGrad.addColorStop(
    0,
    "#050507"
  );

  coreGrad.addColorStop(
    0.25,
    "#0a0a0d"
  );

  coreGrad.addColorStop(
    0.55,
    "#12081c"
  );

  coreGrad.addColorStop(
    0.82,
    "#24103a"
  );

  coreGrad.addColorStop(
    1,
    "#000000"
  );

  ctx.fillStyle = coreGrad;
  ctx.shadowBlur = 24;

  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy,
    42 * pulse,
    38 * pulse,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Subtle outline
  ctx.strokeStyle =
    "rgba(168,85,247,0.18)";

  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy,
    45 * pulse,
    40 * pulse,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  // ── Void eye ────────────────────────────────────────────────────
  ctx.fillStyle = "#000000";

  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy,
    17,
    21,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Dim purple eye
  ctx.fillStyle =
    phase.glowColor;

  ctx.globalAlpha = 0.75;
  ctx.shadowBlur = 12;

  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy,
    6,
    8,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Tiny eye highlight
  ctx.globalAlpha = 1;
  ctx.fillStyle =
    "rgba(255,255,255,0.18)";

  ctx.beginPath();
  ctx.arc(
    cx - 2,
    cy - 3,
    1.5,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
};

export const voidLeviathan: BossDefinition = {
  id: "void_leviathan",
  name: "The Void Leviathan",
  subtitle: "End of All Things",
  lore: "A cosmic entity that consumes entire dimensions. The final challenge — defeat it to end the nightmare.",
  introText: "You leap into the void, and when you land, a dark monster rises from the darkness.",
  maxHp: 1800,
  w: 90, h: 90,
  bgGradient: ["#0f0121", "#000005"],
  arena: "void",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#14091f", glowColor: "#8b5cf6",
      speed: 1.8,
      attacks: [
        {
          name: "voidBeam",
          duration: 80, cooldown: 70, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) {
              aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 7 + i * 0.5, 13, "#c084fc", 10, "laser", projectiles);
            }
          },
        },
        {
          name: "tentacleSlam",
          duration: 70, cooldown: 100, lastUsed: -999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              const angle = (i / 10) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 6, y: Math.sin(angle) * 6 },
                radius: 9, damage: 11, color: "#a855f7", fromBoss: true, life: 160, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.6,
      color: "#0f0618", glowColor: "#a855f7",
      speed: 2.3,
      attacks: [
        {
          name: "cosmicBarrage",
          duration: 100, cooldown: 60, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 7; i++) {
              aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 6 + Math.random() * 3, 12, "#e879f9", 9, "normal", projectiles);
            }
          },
        },
        {
          name: "spiralAttack",
          duration: 90, cooldown: 80, lastUsed: -999,
          execute(boss, _player, projectiles, frame) {
            for (let i = 0; i < 5; i++) {
              const angle = frame * 0.3 + i * Math.PI * 2 / 5;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 7, y: Math.sin(angle) * 7 },
                radius: 8, damage: 10, color: "#d946ef", fromBoss: true, life: 140, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.3,
      color: "#1a0030", glowColor: "#f0abfc",
      speed: 3.2,
      attacks: [
        {
          name: "voidCollapse",
          duration: 60, cooldown: 45, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 16; i++) {
              const angle = (i / 16) * Math.PI * 2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 8, y: Math.sin(angle) * 8 },
                radius: 8, damage: 13, color: "#f0abfc", fromBoss: true, life: 130, type: "laser",
              });
            }
          },
        },
        {
          name: "realityTear",
          duration: 100, cooldown: 70, lastUsed: -999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 12; i++) {
              aimAtPlayer(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, player, 8 + Math.random() * 2, 15, "#c026d3", 10, "laser", projectiles);
            }
          },
        },
      ],
    },
  ],
  drawBoss: leviDrawBoss,
};

import {
  ukko,
  oceanLeviathan,
  ignarath,
  seraphel,
  malachar,
  zyx,
  crystallex,
  mirefall,
  nexus,
  gorgath,
  eclipseSpecter,
  arachnia,
} from "./bosses2";
import { cerberus, satan, calamitas } from "./bosses3";
import { maledictus, scylla, vharos, templeGolem, clawdian, obliterator } from "./bosses4";

export const ALL_BOSSES: BossDefinition[] = [
  ukko,
  sandworm,
  templeGolem,
  oceanLeviathan,
  ignarath,
  dragonTyrant,
  plagueBringer,
  mirefall,
  frostTitan,
  crystallex,
  shadowGolem,
  voidLeviathan,
  zyx,
  arachnia,
  gorgath,
  clawdian,
  scylla,
  eclipseSpecter,
  nexus,
  seraphel,
  malachar,
  maledictus,
  vharos,
  cerberus,
  satan,
  obliterator,
  calamitas,
];

export function createBossState(def: BossDefinition): BossState {
  // Deep-clone phases so each fight gets its own lastUsed counters
  // (BossDefinition objects are module singletons — mutating lastUsed directly
  //  would carry over to future fights when the frame counter resets to 0)
  const ownDef: BossDefinition = {
    ...def,
    phases: def.phases.map(phase => ({
      ...phase,
      attacks: phase.attacks.map(atk => ({ ...atk, lastUsed: -999 })),
    })),
  };
  return {
    def: ownDef,
    pos: { x: CANVAS_W - def.w - 80, y: FLOOR_Y - def.h },
    vel: { x: 0, y: 0 },
    hp: def.maxHp,
    maxHp: def.maxHp,
    phase: 0,
    actionTimer: 90,
    actionCooldown: 90,
    currentAttack: null,
    attackTimer: 0,
    iframes: 0,
    deathTimer: 0,
    state: {},
  };
}
