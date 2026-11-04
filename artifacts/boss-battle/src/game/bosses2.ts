import { BossDefinition, BossState, Player, Projectile } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y } from "./constants";

let _id = 3000;
function pid() { return _id++; }

function aim(bx: number, by: number, player: Player, spd: number, dmg: number, color: string, r: number, type: Projectile["type"], projs: Projectile[]) {
  const dx = (player.pos.x + 14) - bx, dy = (player.pos.y + 28) - by;
  const dist = Math.hypot(dx, dy) || 1;
  projs.push({ id: pid(), pos: { x: bx, y: by }, vel: { x: (dx/dist)*spd, y: (dy/dist)*spd }, radius: r, damage: dmg, color, fromBoss: true, life: 220, type });
}
function burst(bx: number, by: number, count: number, spd: number, dmg: number, color: string, r: number, type: Projectile["type"], projs: Projectile[], angleOffset = 0) {
  for (let i = 0; i < count; i++) {
    const a = (i/count)*Math.PI*2 + angleOffset;
    projs.push({ id: pid(), pos: { x: bx, y: by }, vel: { x: Math.cos(a)*spd, y: Math.sin(a)*spd }, radius: r, damage: dmg, color, fromBoss: true, life: 190, type });
  }
}

// ─────────────────────────────────────────────────────────────────
// 1. FOREST GUARDIAN
// ─────────────────────────────────────────────────────────────────
const ukkoDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const sway = Math.sin(frame * 0.04) * 3;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 16;

  // Roots
  ctx.strokeStyle = "#5c3d1a";
  ctx.lineWidth = 8;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(pos.x + def.w/2 + i*18, pos.y + def.h);
    ctx.quadraticCurveTo(pos.x + def.w/2 + i*40, pos.y + def.h + 20, pos.x + def.w/2 + i*60, pos.y + def.h + 10);
    ctx.stroke();
  }

  // Trunk
  const tGrad = ctx.createLinearGradient(pos.x + 10, 0, pos.x + def.w - 10, 0);
  tGrad.addColorStop(0, "#5c3d1a");
  tGrad.addColorStop(0.5, "#8b5e2a");
  tGrad.addColorStop(1, "#5c3d1a");
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x + 14, pos.y + 30, def.w - 28, def.h - 20, 6);
  ctx.fill();
  // Bark lines
  ctx.strokeStyle = "#4a3010";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const ly = pos.y + 50 + i * 22;
    ctx.beginPath();
    ctx.moveTo(pos.x + 18, ly);
    ctx.bezierCurveTo(pos.x + def.w*0.4, ly + 5, pos.x + def.w*0.6, ly - 5, pos.x + def.w - 18, ly);
    ctx.stroke();
  }

  // Canopy (3 layers)
  const colors = [phase.color, "#2d6a1e", "#1e4d10"];
  const sizes = [[70, 55], [85, 65], [65, 50]];
  const yOff = [0, -40, -70];
  const xSwayMulti = [sway, sway * 1.2, sway * 0.8];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = colors[i] + "ee";
    ctx.shadowBlur = i === 0 ? 20 : 10;
    ctx.beginPath();
    ctx.ellipse(pos.x + def.w/2 + xSwayMulti[i], pos.y + 20 + yOff[i], sizes[i][0], sizes[i][1], 0, 0, Math.PI*2);
    ctx.fill();
  }

  // Face on trunk
  ctx.fillStyle = "#e2c084";
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + 50, 22, 20, 0, 0, Math.PI*2);
  ctx.fill();
  // Eyes
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2 - 8, pos.y + 46, 5, 6, 0, 0, Math.PI*2);
  ctx.ellipse(pos.x + def.w/2 + 8, pos.y + 46, 5, 6, 0, 0, Math.PI*2);
  ctx.fill();
  // Angry brow
  ctx.strokeStyle = "#5c3d1a"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2 - 14, pos.y + 40); ctx.lineTo(pos.x + def.w/2 - 4, pos.y + 44);
  ctx.moveTo(pos.x + def.w/2 + 14, pos.y + 40); ctx.lineTo(pos.x + def.w/2 + 4, pos.y + 44);
  ctx.stroke();
  // Mouth
  ctx.strokeStyle = "#5c3d1a"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pos.x + def.w/2, pos.y + 54, 8, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.restore();
};

export const ukko: BossDefinition = {
  id: "ukko",
  name: "Forest Guardian",
  subtitle: "Voice of the Ancient Wood",
  lore: "A millennia-old tree spirit who guards the primordial forest. Its roots reach the world's core, and its rage shakes the earth.",
  introText:"The trees whisper secrets as the forest guardian awakens.",
  maxHp: 600,
  w: 100, h: 260,
  bgGradient: ["#0d3a0d", "#061406"],
  arena: "forest",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#3a7d1e", glowColor: "#86efac",
      speed: 0, // stationary
      attacks: [
        {
          name: "minionSummon",
          duration: 80, cooldown: 1200, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            // Spawn 2 mini tree monsters that chase the player
            for (let i = 0; i < 2; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + (i === 0 ? -80 : 80), y: FLOOR_Y - 50 },
                vel: { x: i === 0 ? -1 : 1, y: 0 },
                radius: 22, damage: 12, color: "#5c9e3a", fromBoss: true, life: 3600, type: "normal",
                minionHp: 50, minionMaxHp: 50,
              });
            }
          },
        },
        {
          name: "branchWhip",
          duration: 60, cooldown: 180, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 40, player, 5 + i*0.5, 9, "#86efac", 8, "normal", projectiles);
            }
          },
        },
        {
          name: "acornBarrage",
          duration: 80, cooldown: 220, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 8; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + (Math.random()-0.5)*60, y: boss.pos.y },
                vel: { x: (Math.random()-0.5)*4, y: 4 + Math.random()*3 },
                radius: 7, damage: 8, color: "#a3840a", fromBoss: true, life: 180, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#1c5c0a", glowColor: "#4ade80",
      speed: 0,
      attacks: [
        {
          name: "minionSummon",
          duration: 80, cooldown: 1000, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 3; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + (i-1)*100, y: FLOOR_Y - 50 },
                vel: { x: (i-1) === 0 ? -1.5 : (i-1)*1.5, y: 0 },
                radius: 22, damage: 14, color: "#3d7a22", fromBoss: true, life: 3600, type: "normal",
                minionHp: 50, minionMaxHp: 50,
              });
            }
          },
        },
        {
          name: "branchWhip",
          duration: 60, cooldown: 140, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 7; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 40, player, 6 + i*0.4, 10, "#4ade80", 9, "normal", projectiles);
            }
          },
        },
        {
          name: "arenaSlam",
          duration: 400, cooldown: 1400, lastUsed: -9999,
          execute(boss) {
            boss.state.ukkoSlamming = true;
            boss.state.ukkoSlamPhase = "descend";
            boss.state.ukkoSlamTimer = 0;
            boss.state.ukkoOriginY = boss.pos.y;
          },
        },
      ],
    },
  ],
  drawBoss: ukkoDraw,
};

// ─────────────────────────────────────────────────────────────────
// 2. THE OCEAN LEVIATHAN
// ─────────────────────────────────────────────────────────────────
const oceanLeviDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const wave = Math.sin(frame * 0.06) * 8;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 24;

  // Body segments (serpentine)
  const segs = 5;
  for (let i = segs; i >= 0; i--) {
    const sx = pos.x + def.w/2 + Math.sin(frame*0.07 + i*0.6) * (i*12);
    const sy = pos.y + def.h/2 + wave + i * 20;
    const r = 28 - i * 2;
    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    grad.addColorStop(0, phase.glowColor + "aa");
    grad.addColorStop(1, phase.color);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(sx, sy, r, r * 0.8, Math.sin(frame*0.04 + i)*0.3, 0, Math.PI*2);
    ctx.fill();
  }

  // Head
  ctx.shadowBlur = 32;
  const hGrad = ctx.createRadialGradient(pos.x + def.w/2, pos.y + def.h/2 + wave, 0, pos.x + def.w/2, pos.y + def.h/2 + wave, 38);
  hGrad.addColorStop(0, "#e0f2fe");
  hGrad.addColorStop(0.4, phase.glowColor);
  hGrad.addColorStop(1, phase.color);
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + def.h/2 + wave, 38, 32, 0, 0, Math.PI*2);
  ctx.fill();

  // Fins
  ctx.fillStyle = phase.color + "bb";
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2 - 10, pos.y + def.h/2 + wave);
  ctx.bezierCurveTo(pos.x + def.w/2 - 50, pos.y + def.h/2 - 30 + wave, pos.x + def.w/2 - 70, pos.y + def.h/2 + wave, pos.x + def.w/2 - 30, pos.y + def.h/2 + 20 + wave);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2 + 10, pos.y + def.h/2 + wave);
  ctx.bezierCurveTo(pos.x + def.w/2 + 50, pos.y + def.h/2 - 30 + wave, pos.x + def.w/2 + 70, pos.y + def.h/2 + wave, pos.x + def.w/2 + 30, pos.y + def.h/2 + 20 + wave);
  ctx.fill();

  // Glowing eyes
  ctx.fillStyle = "#fef08a";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2 - 14, pos.y + def.h/2 - 6 + wave, 7, 8, 0, 0, Math.PI*2);
  ctx.ellipse(pos.x + def.w/2 + 14, pos.y + def.h/2 - 6 + wave, 7, 8, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = "#0c4a6e";
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2 - 14, pos.y + def.h/2 - 6 + wave, 3, 5, 0, 0, Math.PI*2);
  ctx.ellipse(pos.x + def.w/2 + 14, pos.y + def.h/2 - 6 + wave, 3, 5, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const oceanLeviathan: BossDefinition = {
  id: "ocean_leviathan",
  name: "The Ocean Leviathan",
  subtitle: "Deep Beast of the Abyss",
  lore: "An ancient serpent coiled around the ocean floor. Its roar creates tsunamis. The sea itself obeys its will.",
  introText: "Below the waves, a shadow stirs. The Ocean Leviathan rises from the depths.",
  maxHp: 1950,
  w: 80, h: 80,
  bgGradient: ["#0a2540", "#010d1a"],
  arena: "ocean",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#0e4f7a", glowColor: "#38bdf8",
      speed: 2.0,
      attacks: [
        {
          name: "bubbleBarrage",
          duration: 80, cooldown: 70, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 6; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 5 + i*0.3, 10, "#7dd3fc", 9, "normal", projectiles);
            }
          },
        },
        {
          name: "whirlpool",
          duration: 90, cooldown: 140, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 12, 5, 9, "#0ea5e9", 8, "normal", projectiles);
          },
        },
        {
          name: "tidalLunge",
          duration: 60, cooldown: 160, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 3; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 },
                vel: { x: player.pos.x < boss.pos.x ? -12 - i : 12 + i, y: (i-1)*1.5 },
                radius: 13, damage: 14, color: "#38bdf8", fromBoss: true, life: 120, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#0a3a5e", glowColor: "#7dd3fc",
      speed: 3.2,
      attacks: [
        {
          name: "tidalWave",
          duration: 100, cooldown: 100, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            // Spawn a wall with a clear 120px navigable gap so the player can dodge
            const gapCenter = 80 + Math.floor(Math.random() * 5) * 76; // gap snaps to one of 5 rows
            const gapHalf = 60; // 120px opening (player h = 44)
            const dir = boss.pos.x > CANVAS_W / 2 ? -6 : 6;
            const ox = boss.pos.x > CANVAS_W / 2 ? boss.pos.x : boss.pos.x + boss.def.w;
            for (let y = 50; y < CANVAS_H - 60; y += 56) {
              if (Math.abs(y + 28 - gapCenter) < gapHalf) continue; // skip gap rows
              projectiles.push({
                id: pid(),
                pos: { x: ox, y },
                vel: { x: dir, y: 0 },
                radius: 10, damage: 12, color: "#0ea5e9", fromBoss: true, life: 160, type: "normal",
              });
            }
          },
        },
        {
          name: "depthCharge",
          duration: 80, cooldown: 110, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 6; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 6 + Math.random()*1.5, 10, "#bae6fd", 8, "normal", projectiles);
            }
          },
        },
        {
          name: "tentacleSlash",
          duration: 60, cooldown: 90, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 10, 7, 11, "#38bdf8", 9, "normal", projectiles);
          },
        },
      ],
    },
  ],
  drawBoss: oceanLeviDraw,
};

// ─────────────────────────────────────────────────────────────────
// 3. IGNARATH, THE MAGMA TITAN
// ─────────────────────────────────────────────────────────────────
const ignarathDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 22;

  // Rocky body
  const bGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  bGrad.addColorStop(0, "#292524");
  bGrad.addColorStop(0.5, "#44403c");
  bGrad.addColorStop(1, "#1c1917");
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x + 6, pos.y + 20, def.w - 12, def.h - 20, 10);
  ctx.fill();

  // Lava cracks
  const lavaColors = [phase.glowColor, "#fbbf24", "#f97316"];
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = lavaColors[i % 3];
    ctx.globalAlpha = 0.7 + Math.sin(frame * 0.1 + i) * 0.3;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    const sx = pos.x + 10 + (i * 12) % (def.w - 20);
    ctx.moveTo(sx, pos.y + 30);
    ctx.lineTo(sx + 8, pos.y + 50);
    ctx.lineTo(sx - 4, pos.y + 70);
    ctx.lineTo(sx + 6, pos.y + 90);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Head (rocky)
  ctx.fillStyle = "#44403c";
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + 10, 32, 28, 0, 0, Math.PI*2);
  ctx.fill();
  // Lava eyes
  ctx.fillStyle = phase.glowColor;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2 - 12, pos.y + 6, 8, 9, 0, 0, Math.PI*2);
  ctx.ellipse(pos.x + def.w/2 + 12, pos.y + 6, 8, 9, 0, 0, Math.PI*2);
  ctx.fill();
  // Rocky horns
  ctx.fillStyle = "#292524";
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2 - 16, pos.y - 4);
  ctx.lineTo(pos.x + def.w/2 - 8, pos.y - 22);
  ctx.lineTo(pos.x + def.w/2 - 4, pos.y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2 + 16, pos.y - 4);
  ctx.lineTo(pos.x + def.w/2 + 8, pos.y - 22);
  ctx.lineTo(pos.x + def.w/2 + 4, pos.y - 4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
};

export const ignarath: BossDefinition = {
  id: "ignarath",
  arena: "volcano",
  name: "Ignarath",
  subtitle: "Titan of the World's Core",
  lore: "Born from a volcanic eruption that split a continent. Its touch melts steel and its footsteps ignite the ground.",
  introText: "The ground shakes as Ignarath emerges from the core.",
  maxHp: 1650,
  w: 74, h: 92,
  bgGradient: ["#431407", "#1c0a00"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#7c2d12", glowColor: "#fb923c",
      speed: 1.6,
      attacks: [
        {
          name: "lavaToss",
          duration: 70, cooldown: 85, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 3; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 20, player, 6 + i, 13, "#fb923c", 11, "fire", projectiles);
            }
          },
        },
        {
          name: "magmaStomp",
          duration: 70, cooldown: 160, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = -3; i <= 3; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + i * 70, y: FLOOR_Y - 20 },
                vel: { x: 0, y: -5 },
                radius: 14, damage: 14, color: "#f97316", fromBoss: true, life: 80, type: "fire",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.45,
      color: "#9a3412", glowColor: "#f97316",
      speed: 2.4,
      attacks: [
        {
          name: "eruption",
          duration: 120, cooldown: 90, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + (Math.random()-0.5)*60, y: boss.pos.y + boss.def.h/2 },
                vel: { x: (Math.random()-0.5)*5, y: -8 - Math.random()*4 },
                radius: 10, damage: 12, color: "#ef4444", fromBoss: true, life: 200, type: "fire",
              });
            }
          },
        },
        {
          name: "infernoWave",
          duration: 80, cooldown: 120, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 8; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 7 + Math.random()*2, 13, "#fbbf24", 10, "fire", projectiles);
            }
          },
        },
        {
          name: "lavaBurst",
          duration: 60, cooldown: 80, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 14, 7, 11, "#f97316", 9, "fire", projectiles);
          },
        },
      ],
    },
  ],
  drawBoss: ignarathDraw,
};

// ─────────────────────────────────────────────────────────────────
// 4. SERAPHEL, THE FALLEN ANGEL
// ─────────────────────────────────────────────────────────────────
const serephelDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const wingFlap = Math.sin(frame * 0.12) * 20;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 28;

  // Dark wings
  ctx.fillStyle = phase.color + "cc";
  ctx.beginPath();
  ctx.moveTo(pos.x + 14, pos.y + 20);
  ctx.bezierCurveTo(pos.x - 60, pos.y - 10 + wingFlap, pos.x - 80, pos.y + 50, pos.x - 20, pos.y + 70);
  ctx.bezierCurveTo(pos.x + 5, pos.y + 50, pos.x + 10, pos.y + 35, pos.x + 14, pos.y + 20);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w - 14, pos.y + 20);
  ctx.bezierCurveTo(pos.x + def.w + 60, pos.y - 10 + wingFlap, pos.x + def.w + 80, pos.y + 50, pos.x + def.w + 20, pos.y + 70);
  ctx.bezierCurveTo(pos.x + def.w - 5, pos.y + 50, pos.x + def.w - 10, pos.y + 35, pos.x + def.w - 14, pos.y + 20);
  ctx.fill();
  // Wing feathers (corrupted)
  ctx.strokeStyle = phase.glowColor + "66";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(pos.x + 14, pos.y + 20 + i*8);
    ctx.lineTo(pos.x - 40 - i*8, pos.y + 40 + i*6 + wingFlap * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x + def.w - 14, pos.y + 20 + i*8);
    ctx.lineTo(pos.x + def.w + 40 + i*8, pos.y + 40 + i*6 + wingFlap * 0.5);
    ctx.stroke();
  }

  // Body
  const bGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y + def.h);
  bGrad.addColorStop(0, phase.glowColor + "cc");
  bGrad.addColorStop(1, phase.color);
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x + 16, pos.y + 20, def.w - 32, def.h - 10, 8);
  ctx.fill();

  // Broken halo
  ctx.strokeStyle = phase.glowColor;
  ctx.lineWidth = 3;
  ctx.shadowBlur = 18;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.arc(pos.x + def.w/2, pos.y - 8, 24, 0.2, Math.PI * 1.8);
  ctx.stroke();
  ctx.setLineDash([]);

  // Face
  ctx.fillStyle = "#f1e4d5";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + 10, 20, 22, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2 - 7, pos.y + 8, 4, 5, 0, 0, Math.PI*2);
  ctx.ellipse(pos.x + def.w/2 + 7, pos.y + 8, 4, 5, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const seraphel: BossDefinition = {
  id: "seraphel",
  name: "Seraphel",
  subtitle: "Fallen Angel of Grace",
  lore: "Once the mightiest guardian of the heavens. Cast out for refusing a divine order, now consumed by corrupted holy power.",
  introText: "A blinding light descends from the sky, revealing Seraphel, the fallen angel.",
  arena: "standard",
  maxHp: 1500,
  w: 68, h: 88,
  bgGradient: ["#1e1240", "#05020f"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#4a1d96", glowColor: "#e9d5ff",
      speed: 1.8,
      attacks: [
        {
          name: "holyBolt",
          duration: 60, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 20, player, 6 + i*0.5, 11, "#e9d5ff", 8, "laser", projectiles);
            }
          },
        },
        {
          name: "radiantBurst",
          duration: 70, cooldown: 130, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 12, 6, 10, "#ddd6fe", 8, "laser", projectiles);
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#3b0764", glowColor: "#c4b5fd",
      speed: 2.8,
      attacks: [
        {
          name: "divineRain",
          duration: 110, cooldown: 80, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 8; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: Math.random() * CANVAS_W, y: 0 },
                vel: { x: (Math.random()-0.5)*2, y: 7 },
                radius: 9, damage: 12, color: "#c4b5fd", fromBoss: true, life: 180, type: "laser",
              });
            }
          },
        },
        {
          name: "judgmentBeam",
          duration: 80, cooldown: 110, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 12; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 8 + Math.random()*2, 13, "#a78bfa", 9, "laser", projectiles);
            }
          },
        },
        {
          name: "wrathNova",
          duration: 60, cooldown: 100, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 18, 9, 11, "#e9d5ff", 8, "laser", projectiles);
          },
        },
      ],
    },
  ],
  drawBoss: serephelDraw,
};

// ─────────────────────────────────────────────────────────────────
// 5. MALACHAR, THE LICH KING
// ─────────────────────────────────────────────────────────────────
const malacharDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const bob = Math.sin(frame * 0.06) * 6;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 20;

  // Robe
  ctx.fillStyle = "#1a0a2a";
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2, pos.y + 28 + bob);
  ctx.bezierCurveTo(pos.x + def.w + 6, pos.y + 40 + bob, pos.x + def.w - 2, pos.y + def.h + bob, pos.x + def.w/2, pos.y + def.h + bob);
  ctx.bezierCurveTo(pos.x + 2, pos.y + def.h + bob, pos.x - 6, pos.y + 40 + bob, pos.x + def.w/2, pos.y + 28 + bob);
  ctx.fill();
  ctx.strokeStyle = phase.glowColor + "44";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Skull head
  ctx.fillStyle = "#d1cdc7";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + 10 + bob, 26, 28, 0, 0, Math.PI*2);
  ctx.fill();
  // Jaw
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + 28 + bob, 16, 10, 0, 0, Math.PI);
  ctx.fill();
  // Eye sockets
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2 - 10, pos.y + 8 + bob, 6, 8, 0, 0, Math.PI*2);
  ctx.ellipse(pos.x + def.w/2 + 10, pos.y + 8 + bob, 6, 8, 0, 0, Math.PI*2);
  ctx.fill();
  // Floating crown
  ctx.fillStyle = "#fbbf24";
  ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 12;
  for (let i = 0; i < 5; i++) {
    const cx = pos.x + def.w/2 - 20 + i * 10;
    ctx.beginPath();
    ctx.moveTo(cx, pos.y - 14 + bob);
    ctx.lineTo(cx + 5, pos.y - 28 + bob + Math.sin(frame*0.05 + i)*3);
    ctx.lineTo(cx + 10, pos.y - 14 + bob);
    ctx.closePath();
    ctx.fill();
  }

  // Staff
  ctx.strokeStyle = "#4a1d96";
  ctx.lineWidth = 5; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w + 8, pos.y - 24 + bob);
  ctx.lineTo(pos.x + def.w + 8, pos.y + def.h + bob);
  ctx.stroke();
  ctx.fillStyle = phase.glowColor;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(pos.x + def.w + 8, pos.y - 30 + bob, 14, 0, Math.PI*2);
  ctx.fill();
  // Orbiting orb
  const orbA = frame * 0.07;
  ctx.beginPath();
  ctx.arc(pos.x + def.w + 8 + Math.cos(orbA)*20, pos.y - 30 + bob + Math.sin(orbA)*10, 5, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const malachar: BossDefinition = {
  id: "malachar",
  name: "Malachar",
  subtitle: "King of the Undying",
  lore: "Once a great king, he defied death itself through dark necromancy. Now an immortal specter, he commands legions of the dead.",
  introText: "A chill runs down your spine as Malachar, the Lich King, rises from his tomb.",
  maxHp: 1740,
  w: 70, h: 90,
  bgGradient: ["#120820", "#02000d"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#3b1060", glowColor: "#a78bfa",
      speed: 1.3,
      attacks: [
        {
          name: "boneSpear",
          duration: 70, cooldown: 80, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              aim(boss.pos.x + boss.def.w + 8, boss.pos.y + 20, player, 7 + i*0.3, 12, "#d8b4fe", 7, "normal", projectiles);
            }
          },
        },
        {
          name: "soulDrain",
          duration: 80, cooldown: 150, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 10, 5.5, 10, "#7c3aed", 8, "normal", projectiles);
          },
        },
      ],
    },
    {
      hpThreshold: 0.45,
      color: "#1e0840", glowColor: "#c084fc",
      speed: 2.2,
      attacks: [
        {
          name: "deathCoil",
          duration: 100, cooldown: 70, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 8; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 6 + Math.random()*2, 12, "#c084fc", 9, "normal", projectiles);
            }
          },
        },
        {
          name: "lichNova",
          duration: 60, cooldown: 95, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 20, 8, 11, "#a855f7", 7, "normal", projectiles);
          },
        },
        {
          name: "spiritBomb",
          duration: 90, cooldown: 120, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 6; i++) {
              const angle = (i/6) * Math.PI*2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + Math.cos(angle)*60, y: boss.pos.y + boss.def.h/2 + Math.sin(angle)*40 },
                vel: { x: player.pos.x < boss.pos.x ? -6 : 6, y: 0 },
                radius: 10, damage: 13, color: "#e9d5ff", fromBoss: true, life: 150, type: "normal",
              });
            }
          },
        },
      ],
    },
  ],
  drawBoss: malacharDraw,
};

// ─────────────────────────────────────────────────────────────────
// 6. ZYX, THE SWARM QUEEN
// ─────────────────────────────────────────────────────────────────
const zyxDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 16;

  // Abdomen
  const aGrad = ctx.createRadialGradient(pos.x + def.w/2, pos.y + def.h * 0.7, 0, pos.x + def.w/2, pos.y + def.h * 0.7, 35);
  aGrad.addColorStop(0, phase.glowColor + "99");
  aGrad.addColorStop(1, phase.color);
  ctx.fillStyle = aGrad;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + def.h * 0.7, 30, 35, Math.sin(frame*0.04)*0.1, 0, Math.PI*2);
  ctx.fill();
  // Abdomen stripes
  ctx.strokeStyle = "#000a";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(pos.x + def.w/2, pos.y + def.h * 0.7, 28, 10 + i*6, 0, 0, Math.PI*2);
    ctx.stroke();
  }

  // Thorax
  ctx.fillStyle = phase.color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + def.h * 0.35, 24, 22, 0, 0, Math.PI*2);
  ctx.fill();

  // 6 legs (animated)
  ctx.strokeStyle = phase.glowColor;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const legSway = Math.sin(frame * 0.1 + i * 1.2) * 12;
    ctx.beginPath();
    ctx.moveTo(pos.x + def.w/2 - 6, pos.y + def.h * 0.35);
    ctx.lineTo(pos.x + def.w/2 - 30 - i*12, pos.y + def.h * 0.35 + legSway + i * 8);
    ctx.lineTo(pos.x + def.w/2 - 50 - i*10, pos.y + def.h * 0.35 + 30 + legSway);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x + def.w/2 + 6, pos.y + def.h * 0.35);
    ctx.lineTo(pos.x + def.w/2 + 30 + i*12, pos.y + def.h * 0.35 - legSway + i * 8);
    ctx.lineTo(pos.x + def.w/2 + 50 + i*10, pos.y + def.h * 0.35 + 30 - legSway);
    ctx.stroke();
  }

  // Head with compound eyes
  ctx.fillStyle = "#1c1c1c";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.ellipse(pos.x + def.w/2, pos.y + 12, 20, 18, 0, 0, Math.PI*2);
  ctx.fill();
  // Compound eyes (multi-facet)
  for (let i = -1; i <= 1; i += 2) {
    ctx.fillStyle = phase.glowColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(pos.x + def.w/2 + i*12, pos.y + 10, 9, 10, 0, 0, Math.PI*2);
    ctx.fill();
    // Facets
    for (let j = 0; j < 4; j++) {
      const fa = (j/4)*Math.PI*2;
      ctx.fillStyle = "#000a";
      ctx.beginPath();
      ctx.arc(pos.x + def.w/2 + i*12 + Math.cos(fa)*4, pos.y + 10 + Math.sin(fa)*4, 2, 0, Math.PI*2);
      ctx.fill();
    }
  }
  // Mandibles
  ctx.strokeStyle = "#44403c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2 - 8, pos.y + 22);
  ctx.lineTo(pos.x + def.w/2 - 18, pos.y + 34);
  ctx.moveTo(pos.x + def.w/2 + 8, pos.y + 22);
  ctx.lineTo(pos.x + def.w/2 + 18, pos.y + 34);
  ctx.stroke();

  ctx.restore();
};

export const zyx: BossDefinition = {
  id: "zyx",
  arena: "hive",
  name: "Zyx",
  subtitle: "Queen of the Hive",
  lore: "An Royal insect queen who has evolved beyond nature's limits. Her hive mind controls every creature in a hundred-mile radius.",
  introText: "You step into the arena. A swarm of insects move out of the way, revealing Zyx, Queen of the Hive.",
  maxHp: 1350,
  w: 70, h: 86,
  bgGradient: ["#1a0e00", "#0a0500"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#78350f", glowColor: "#fcd34d",
      speed: 2.0,
      attacks: [
        {
          name: "acidSpit",
          duration: 60, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 22, player, 6 + i*0.4, 11, "#84cc16", 9, "poison", projectiles);
            }
          },
        },
        {
          name: "swarmLaunch",
          duration: 90, cooldown: 130, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 16; i++) {
              const angle = (i/16)*Math.PI*2 + Math.random()*0.2;
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 },
                vel: { x: Math.cos(angle)*5, y: Math.sin(angle)*5 },
                radius: 5, damage: 7, color: "#fbbf24", fromBoss: true, life: 160, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#92400e", glowColor: "#f59e0b",
      speed: 3.0,
      attacks: [
        {
          name: "swarmFrenzy",
          duration: 120, cooldown: 80, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 20; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 5 + Math.random()*3, 8, "#fcd34d", 6, "poison", projectiles);
            }
          },
        },
        {
          name: "venomBurst",
          duration: 70, cooldown: 95, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 16, 8, 12, "#a3e635", 8, "poison", projectiles);
          },
        },
        {
          name: "divingSwarm",
          duration: 100, cooldown: 120, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: Math.random() * CANVAS_W, y: 20 },
                vel: { x: (Math.random()-0.5)*3, y: 6 },
                radius: 6, damage: 9, color: "#fbbf24", fromBoss: true, life: 160, type: "normal",
              });
            }
          },
        },
      ],
    },
  ],
  drawBoss: zyxDraw,
};

// ─────────────────────────────────────────────────────────────────
// 7. CRYSTALLEX, THE CRYSTAL COLOSSUS
// ─────────────────────────────────────────────────────────────────
const crystallexDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 24;

  // Crystal body (faceted polygon)
  const cx = pos.x + def.w/2, cy = pos.y + def.h/2;
  const rot = Math.sin(frame * 0.03) * 0.05;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const bGrad = ctx.createLinearGradient(-def.w/2, -def.h/2, def.w/2, def.h/2);
  bGrad.addColorStop(0, "#e0f2fe");
  bGrad.addColorStop(0.3, phase.glowColor);
  bGrad.addColorStop(0.7, phase.color);
  bGrad.addColorStop(1, "#0ea5e9");
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  const pts: [number,number][] = [
    [0, -def.h/2], [def.w/3, -def.h/3], [def.w/2, 0],
    [def.w/3, def.h/3], [0, def.h/2], [-def.w/3, def.h/3],
    [-def.w/2, 0], [-def.w/3, -def.h/3],
  ];
  pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Internal facets
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;
  for (let i = 0; i < pts.length; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  ctx.restore();

  // Crystal eyes
  ctx.fillStyle = "#fff";
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.ellipse(cx - 12, cy - 8, 7, 9, 0, 0, Math.PI*2);
  ctx.ellipse(cx + 12, cy - 8, 7, 9, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = phase.color;
  ctx.beginPath();
  ctx.ellipse(cx - 12, cy - 8, 3, 5, 0, 0, Math.PI*2);
  ctx.ellipse(cx + 12, cy - 8, 3, 5, 0, 0, Math.PI*2);
  ctx.fill();

  // Orbiting shards
  ctx.fillStyle = phase.glowColor + "bb";
  for (let i = 0; i < 4; i++) {
    const a = frame * 0.06 + (i/4)*Math.PI*2;
    const sr = 55;
    ctx.save();
    ctx.translate(cx + Math.cos(a)*sr, cy + Math.sin(a)*sr*0.5);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(4, 0); ctx.lineTo(0, 8); ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
};

export const crystallex: BossDefinition = {
  id: "crystallex",
  arena: "crystal_cavern",
  name: "Crystallex",
  subtitle: "Heart of the Mountain",
  lore: "A living crystalline entity formed over eons in the earth's mantle. Its facets refract light into deadly beams.",
  introText: "When you enter the arena, A giant crystal emits cold air as Crystallex awakens.",
  maxHp: 1590,
  w: 72, h: 88,
  bgGradient: ["#0c2240", "#010810"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#075985", glowColor: "#7dd3fc",
      speed: 1.5,
      attacks: [
        {
          name: "crystalShard",
          duration: 70, cooldown: 80, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 7 + i*0.3, 11, "#7dd3fc", 8, "ice", projectiles);
            }
          },
        },
        {
          name: "prismBurst",
          duration: 80, cooldown: 130, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 14, 6, 10, "#bae6fd", 7, "ice", projectiles);
          },
        },
      ],
    },
    {
      hpThreshold: 0.45,
      color: "#0e7490", glowColor: "#22d3ee",
      speed: 2.2,
      attacks: [
        {
          name: "crystalStorm",
          duration: 120, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 10; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 7 + Math.random()*2, 12, "#22d3ee", 9, "ice", projectiles);
            }
          },
        },
        {
          name: "shardRain",
          duration: 100, cooldown: 90, lastUsed: -9999,
          execute(_boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: Math.random() * CANVAS_W, y: 20 },
                vel: { x: (Math.random()-0.5)*3, y: 6 },
                radius: 8, damage: 11, color: "#7dd3fc", fromBoss: true, life: 170, type: "ice",
              });
            }
          },
        },
        {
          name: "refractBeam",
          duration: 60, cooldown: 100, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 20, 9, 12, "#e0f2fe", 7, "ice", projectiles, 0.1);
          },
        },
      ],
    },
  ],
  drawBoss: crystallexDraw,
};

// ─────────────────────────────────────────────────────────────────
// 8. MIREFALL, THE BOG WITCH
// ─────────────────────────────────────────────────────────────────
const mirefallDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const bob = Math.sin(frame * 0.07) * 4;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 18;

  // Cloak
  ctx.fillStyle = "#1a2f0a";
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w/2, pos.y + 24 + bob);
  ctx.bezierCurveTo(pos.x + def.w + 8, pos.y + 38 + bob, pos.x + def.w + 4, pos.y + def.h + bob, pos.x + def.w/2, pos.y + def.h + bob);
  ctx.bezierCurveTo(pos.x - 4, pos.y + def.h + bob, pos.x - 8, pos.y + 38 + bob, pos.x + def.w/2, pos.y + 24 + bob);
  ctx.fill();

  // Bubbling aura
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 4; i++) {
    const ba = frame * 0.04 + i * 1.5;
    ctx.fillStyle = phase.glowColor;
    ctx.beginPath();
    ctx.arc(pos.x + def.w/2 + Math.cos(ba)*38, pos.y + def.h*0.6 + Math.sin(ba)*20 + bob, 8 + Math.sin(frame*0.1+i)*4, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Head with pointed hat
  const hx = pos.x + def.w/2, hy = pos.y + 10 + bob;
  ctx.fillStyle = "#1a2f0a";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(hx, hy - 36);
  ctx.lineTo(hx + 24, hy + 4);
  ctx.lineTo(hx - 24, hy + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = phase.glowColor + "88"; ctx.lineWidth = 1.5;
  ctx.stroke();
  // Hat brim
  ctx.fillStyle = "#2d4a18";
  ctx.beginPath();
  ctx.ellipse(hx, hy + 5, 30, 6, 0, 0, Math.PI*2);
  ctx.fill();
  // Face
  ctx.fillStyle = "#a0b080";
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(hx, hy + 16, 18, 20, 0, 0, Math.PI*2);
  ctx.fill();
  // Eyes
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(hx - 7, hy + 13, 4, 5, 0, 0, Math.PI*2);
  ctx.ellipse(hx + 7, hy + 13, 4, 5, 0, 0, Math.PI*2);
  ctx.fill();

  // Cauldron staff
  ctx.strokeStyle = "#2d4a18"; ctx.lineWidth = 4; ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(pos.x - 8, hy - 10);
  ctx.lineTo(pos.x - 8, pos.y + def.h + bob);
  ctx.stroke();
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.ellipse(pos.x - 8, hy - 10, 10, 8, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = phase.glowColor + "cc";
  ctx.beginPath();
  ctx.ellipse(pos.x - 8, hy - 14, 8, 5, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const mirefall: BossDefinition = {
  id: "mirefall",
  arena: "swamp",
  name: "Mirefall",
  subtitle: "Bog Witch of the Swamp",
  lore: "Ancient as the swamp itself. She has cursed kingdoms with plagues, turned rivers to poison, and unmade armies with a whisper.",
  introText: "A foul stench fills the arena as Mirefall, the Bog Witch, emerges from the mist.",
  maxHp: 1380,
  w: 68, h: 90,
  bgGradient: ["#0d2208", "#020a00"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#2d5a18", glowColor: "#86efac",
      speed: 1.4,
      attacks: [
        {
          name: "hexBolt",
          duration: 60, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 3; i++) {
              aim(boss.pos.x + def2w(boss), boss.pos.y + 20, player, 5.5 + i, 12, "#86efac", 9, "poison", projectiles);
            }
          },
        },
        {
          name: "miasmaCloud",
          duration: 100, cooldown: 140, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 10, 4, 10, "#4ade80", 11, "poison", projectiles);
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#1a3a0e", glowColor: "#4ade80",
      speed: 2.0,
      attacks: [
        {
          name: "cursedRain",
          duration: 120, cooldown: 80, lastUsed: -9999,
          execute(_boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: Math.random() * CANVAS_W, y: 0 },
                vel: { x: (Math.random()-0.5)*2, y: 6 },
                radius: 8, damage: 10, color: "#4ade80", fromBoss: true, life: 160, type: "poison",
              });
            }
          },
        },
        {
          name: "hexBarrage",
          duration: 90, cooldown: 90, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 10; i++) {
              aim(boss.pos.x + def2w(boss), boss.pos.y + 20, player, 6 + Math.random()*2, 11, "#a3e635", 8, "poison", projectiles);
            }
          },
        },
        {
          name: "witchNova",
          duration: 60, cooldown: 100, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 18, 8, 12, "#86efac", 8, "poison", projectiles);
          },
        },
      ],
    },
  ],
  drawBoss: mirefallDraw,
};

function def2w(boss: BossState) { return boss.def.w/2; }

// ─────────────────────────────────────────────────────────────────
// 9. NEXUS, THE CORRUPTED AI
// ─────────────────────────────────────────────────────────────────
const nexusDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w/2, cy = pos.y + def.h/2;
  const flicker = Math.sin(frame * 0.3) > 0.9 ? 0.6 : 1.0;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 20;
  ctx.globalAlpha = flicker;

  // Circuit board body
  const bGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  bGrad.addColorStop(0, "#0f172a");
  bGrad.addColorStop(0.5, "#1e293b");
  bGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x + 8, pos.y + 20, def.w - 16, def.h - 20, 8);
  ctx.fill();
  ctx.strokeStyle = phase.glowColor + "66";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Circuit traces
  ctx.strokeStyle = phase.glowColor + "55";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const lx = pos.x + 12 + i * 11;
    ctx.beginPath();
    ctx.moveTo(lx, pos.y + 30);
    ctx.lineTo(lx, pos.y + 40);
    ctx.lineTo(lx + 8, pos.y + 40);
    ctx.lineTo(lx + 8, pos.y + 55);
    ctx.stroke();
    // Node dots
    ctx.fillStyle = phase.glowColor;
    ctx.beginPath();
    ctx.arc(lx + 8, pos.y + 55, 2, 0, Math.PI*2);
    ctx.fill();
  }

  // Head (hexagonal visor)
  ctx.fillStyle = "#0f172a";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.roundRect(cx - 28, pos.y, 56, 26, 6);
  ctx.fill();
  ctx.strokeStyle = phase.glowColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Main eye (large LED)
  const eyePulse = 0.8 + Math.sin(frame * 0.12) * 0.2;
  const eGrad = ctx.createRadialGradient(cx, pos.y + 13, 0, cx, pos.y + 13, 18 * eyePulse);
  eGrad.addColorStop(0, "#fff");
  eGrad.addColorStop(0.2, phase.glowColor);
  eGrad.addColorStop(1, phase.color);
  ctx.fillStyle = eGrad;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 13, 18 * eyePulse, 10 * eyePulse, 0, 0, Math.PI*2);
  ctx.fill();

  // Hovering sensor pylons
  const pylon = Math.sin(frame * 0.05) * 6;
  ctx.fillStyle = phase.color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.roundRect(pos.x - 22, pos.y + 30 + pylon, 14, 36, 4);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(pos.x + def.w + 8, pos.y + 30 - pylon, 14, 36, 4);
  ctx.fill();
  // Pylon tips
  ctx.fillStyle = phase.glowColor;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(pos.x - 15, pos.y + 30 + pylon, 5, 0, Math.PI*2);
  ctx.arc(pos.x + def.w + 15, pos.y + 30 - pylon, 5, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const nexus: BossDefinition = {
  id: "nexus",
  arena: "corrupt_server",
  name: "Nexus",
  subtitle: "Corrupted AI of Malice",
  lore: "The last defense system of a fallen civilization. Its programming corrupted, it now hunts all biological life with cold efficiency.",
  introText: "You enter the arena. But suddenly, a mechanical voice announces: 'Intruder detected. Initiating defense protocols.'",
  maxHp: 1530,
  w: 66, h: 84,
  bgGradient: ["#060e1c", "#000408"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#1e3a5f", glowColor: "#38bdf8",
      speed: 1.6,
      attacks: [
        {
          name: "laserGrid",
          duration: 80, cooldown: 80, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 5; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 },
                vel: { x: boss.pos.x > CANVAS_W/2 ? -10 : 10, y: (i-2)*2.5 },
                radius: 7, damage: 11, color: "#38bdf8", fromBoss: true, life: 140, type: "laser",
              });
            }
          },
        },
        {
          name: "homingMissile",
          duration: 70, cooldown: 140, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 3; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 7 + i, 13, "#0ea5e9", 9, "laser", projectiles);
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#0c2a48", glowColor: "#7dd3fc",
      speed: 2.4,
      attacks: [
        {
          name: "systemOverload",
          duration: 80, cooldown: 70, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 16, 8, 12, "#7dd3fc", 8, "laser", projectiles);
          },
        },
        {
          name: "railGun",
          duration: 60, cooldown: 90, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 8; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 13, player, 12 + i*0.5, 15, "#bae6fd", 8, "laser", projectiles);
            }
          },
        },
        {
          name: "dataStorm",
          duration: 100, cooldown: 100, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 12; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 6 + Math.random()*4, 11, "#38bdf8", 7, "laser", projectiles);
            }
          },
        },
      ],
    },
  ],
  drawBoss: nexusDraw,
};

// ─────────────────────────────────────────────────────────────────
// 10. GORGATH, THE STORM TITAN
// ─────────────────────────────────────────────────────────────────
const gorgathDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w/2;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 26;

  // Storm cloud aura
  ctx.globalAlpha = 0.2 + Math.sin(frame * 0.05) * 0.1;
  ctx.fillStyle = "#475569";
  for (let i = 0; i < 5; i++) {
    const ca = frame * 0.03 + i * 1.25;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ca)*55, pos.y + def.h * 0.4 + Math.sin(ca)*25, 28, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Body
  const bGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y + def.h);
  bGrad.addColorStop(0, "#374151");
  bGrad.addColorStop(0.5, "#4b5563");
  bGrad.addColorStop(1, "#1f2937");
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.roundRect(pos.x + 6, pos.y + 22, def.w - 12, def.h - 22, 8);
  ctx.fill();
  // Lightning veins
  ctx.strokeStyle = phase.glowColor;
  ctx.lineWidth = 1.5;
  ctx.shadowBlur = 8;
  ctx.globalAlpha = 0.6 + Math.sin(frame * 0.2) * 0.4;
  for (let i = 0; i < 4; i++) {
    const lx = pos.x + 14 + i * 13;
    ctx.beginPath();
    ctx.moveTo(lx, pos.y + 30); ctx.lineTo(lx + 6, pos.y + 48);
    ctx.lineTo(lx - 4, pos.y + 62); ctx.lineTo(lx + 8, pos.y + 80);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Head
  ctx.fillStyle = "#374151";
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 12, 32, 28, 0, 0, Math.PI*2);
  ctx.fill();
  // Storm eyes
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.ellipse(cx - 12, pos.y + 8, 8, 9, 0, 0, Math.PI*2);
  ctx.ellipse(cx + 12, pos.y + 8, 8, 9, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(cx - 12, pos.y + 8, 3, 4, 0, 0, Math.PI*2);
  ctx.ellipse(cx + 12, pos.y + 8, 3, 4, 0, 0, Math.PI*2);
  ctx.fill();
  // Lightning crown
  const lc = phase.glowColor;
  ctx.fillStyle = lc;
  ctx.shadowBlur = 16;
  for (let i = 0; i < 3; i++) {
    const bx = cx - 16 + i*16;
    ctx.beginPath();
    ctx.moveTo(bx, pos.y - 2);
    ctx.lineTo(bx + 4, pos.y - 20 + Math.sin(frame*0.1+i)*4);
    ctx.lineTo(bx + 8, pos.y - 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
};

export const gorgath: BossDefinition = {
  id: "gorgath",
  arena: "sky_palace_gate",
  name: "Gorgath",
  subtitle: "The Living Tempest",
  lore: "A titan born from the collision of ten storm fronts. Lightning is his heartbeat, thunder his voice. Skies shatter at his approach.",
  introText: "The clouds darken as Gorgath, the Storm Titan, descends from the clouds above.",
  maxHp: 1710,
  w: 76, h: 92,
  bgGradient: ["#1a2035", "#060810"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#334155", glowColor: "#fde047",
      speed: 1.8,
      attacks: [
        {
          name: "lightningBolt",
          duration: 60, cooldown: 70, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 12, player, 9 + i*0.4, 13, "#fde047", 7, "laser", projectiles);
            }
          },
        },
        {
          name: "thunderStomp",
          duration: 80, cooldown: 160, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = -4; i <= 4; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2 + i*70, y: FLOOR_Y - 30 },
                vel: { x: 0, y: -4 },
                radius: 12, damage: 14, color: "#fde047", fromBoss: true, life: 70, type: "laser",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.45,
      color: "#1e2d40", glowColor: "#fbbf24",
      speed: 2.8,
      attacks: [
        {
          name: "stormCall",
          duration: 130, cooldown: 80, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 14; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 12, player, 8 + Math.random()*3, 12, "#fbbf24", 8, "laser", projectiles);
            }
          },
        },
        {
          name: "lightningStorm",
          duration: 100, cooldown: 90, lastUsed: -9999,
          execute(_boss, _player, projectiles) {
            for (let i = 0; i < 12; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: Math.random() * CANVAS_W, y: 0 },
                vel: { x: (Math.random()-0.5)*2, y: 9 },
                radius: 7, damage: 13, color: "#fde047", fromBoss: true, life: 140, type: "laser",
              });
            }
          },
        },
        {
          name: "thunderNova",
          duration: 60, cooldown: 100, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 20, 9, 12, "#fbbf24", 8, "laser", projectiles);
          },
        },
      ],
    },
  ],
  drawBoss: gorgathDraw,
};

// ─────────────────────────────────────────────────────────────────
// 11. THE ECLIPSE SPECTER
// ─────────────────────────────────────────────────────────────────
const eclipseDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w/2, cy = pos.y + def.h/2;
  const pulse = 0.9 + Math.sin(frame * 0.08) * 0.1;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 30;

  // Eclipse corona
  ctx.globalAlpha = 0.15;
  for (let i = 3; i >= 1; i--) {
    ctx.fillStyle = i % 2 === 0 ? phase.glowColor : "#fff";
    ctx.beginPath();
    ctx.arc(cx, cy, 55 * i * pulse / 2, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Shadow body
  const bGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, def.w/2 * pulse);
  bGrad.addColorStop(0, "#0f0020");
  bGrad.addColorStop(0.6, phase.color);
  bGrad.addColorStop(1, "#000");
  ctx.fillStyle = bGrad;
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(cx, cy, def.w/2 * pulse, 0, Math.PI*2);
  ctx.fill();

  // Eclipse halo (bright ring)
  ctx.strokeStyle = phase.glowColor;
  ctx.lineWidth = 4;
  ctx.shadowBlur = 28;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(cx, cy, def.w/2 * pulse + 4, 0, Math.PI*2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Radiating corona rays
  ctx.strokeStyle = phase.glowColor + "66";
  ctx.lineWidth = 1.5;
  ctx.shadowBlur = 8;
  for (let i = 0; i < 12; i++) {
    const ra = (i/12)*Math.PI*2 + frame * 0.015;
    const r1 = def.w/2 * pulse + 8;
    const r2 = r1 + 18 + Math.sin(frame*0.05+i)*8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ra)*r1, cy + Math.sin(ra)*r1);
    ctx.lineTo(cx + Math.cos(ra)*r2, cy + Math.sin(ra)*r2);
    ctx.stroke();
  }

  // Void eyes
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.ellipse(cx - 12, cy - 6, 7, 9, 0, 0, Math.PI*2);
  ctx.ellipse(cx + 12, cy - 6, 7, 9, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(cx - 12, cy - 6, 2.5, 5, 0, 0, Math.PI*2);
  ctx.ellipse(cx + 12, cy - 6, 2.5, 5, 0, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const eclipseSpecter: BossDefinition = {
  id: "eclipse_specter",
  name: "The Eclipse Specter",
  subtitle: "Darkness at High Noon",
  lore: "A cosmic shadow that devours starlight. It hungers for the sun itself, trailing an eternal eclipse wherever it drifts.",
  maxHp: 1470,
  w: 70, h: 70,
  bgGradient: ["#0a0012", "#000000"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#3b0764", glowColor: "#f0abfc",
      speed: 2.0,
      attacks: [
        {
          name: "shadowBolt",
          duration: 70, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 5; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 7 + i*0.4, 11, "#d946ef", 8, "normal", projectiles);
            }
          },
        },
        {
          name: "eclipseRing",
          duration: 80, cooldown: 130, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 14, 6, 10, "#f0abfc", 8, "normal", projectiles);
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#1a0030", glowColor: "#e879f9",
      speed: 3.0,
      attacks: [
        {
          name: "voidRain",
          duration: 120, cooldown: 75, lastUsed: -9999,
          execute(_boss, _player, projectiles) {
            for (let i = 0; i < 10; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: Math.random() * CANVAS_W, y: 0 },
                vel: { x: (Math.random()-0.5)*3, y: 7 },
                radius: 8, damage: 11, color: "#e879f9", fromBoss: true, life: 160, type: "normal",
              });
            }
          },
        },
        {
          name: "eclipseNova",
          duration: 60, cooldown: 85, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 20, 9, 12, "#f0abfc", 7, "normal", projectiles);
          },
        },
        {
          name: "darkMatter",
          duration: 90, cooldown: 100, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 10; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 8 + Math.random()*3, 13, "#c026d3", 9, "normal", projectiles);
            }
          },
        },
      ],
    },
  ],
  drawBoss: eclipseDraw,
};

// ─────────────────────────────────────────────────────────────────
// 12. ARACHNIA, THE SPIDER QUEEN
// ─────────────────────────────────────────────────────────────────
const arachniaDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w/2, cy = pos.y + def.h * 0.4;
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 16;

  // Web silk threads behind boss
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i/8) * Math.PI*2 + frame*0.005;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a)*80, cy + Math.sin(a)*60);
    ctx.stroke();
  }

  // Legs (4 on each side)
  ctx.strokeStyle = phase.color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const legBend = Math.sin(frame * 0.12 + i * 0.8) * 10;
    const ySide = cy - 10 + i * 12;
    // Left
    ctx.beginPath();
    ctx.moveTo(cx - 12, ySide);
    ctx.quadraticCurveTo(cx - 38 - i*10, ySide - 15 + legBend, cx - 55 - i*8, ySide + 20);
    ctx.stroke();
    // Right
    ctx.beginPath();
    ctx.moveTo(cx + 12, ySide);
    ctx.quadraticCurveTo(cx + 38 + i*10, ySide - 15 - legBend, cx + 55 + i*8, ySide + 20);
    ctx.stroke();
  }

  // Abdomen (large round)
  const abGrad = ctx.createRadialGradient(cx, pos.y + def.h*0.75, 0, cx, pos.y + def.h*0.75, 30);
  abGrad.addColorStop(0, phase.glowColor + "88");
  abGrad.addColorStop(1, phase.color);
  ctx.fillStyle = abGrad;
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + def.h*0.75, 28, 32, 0, 0, Math.PI*2);
  ctx.fill();
  // Hourglass mark
  ctx.fillStyle = "#ef4444";
  ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + def.h*0.7 - 6); ctx.lineTo(cx + 6, pos.y + def.h*0.7);
  ctx.lineTo(cx, pos.y + def.h*0.7 + 6); ctx.lineTo(cx - 6, pos.y + def.h*0.7);
  ctx.closePath();
  ctx.fill();

  // Thorax
  ctx.fillStyle = phase.color;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 22, 18, 0, 0, Math.PI*2);
  ctx.fill();

  // Head
  ctx.fillStyle = "#111";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 14, 18, 16, 0, 0, Math.PI*2);
  ctx.fill();
  // 8 eyes (4 pairs)
  ctx.fillStyle = phase.glowColor;
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 10;
  // Simplified 4 eyes (2 big, 2 small)
  ctx.beginPath();
  ctx.arc(cx - 9, pos.y + 10, 4, 0, Math.PI*2);
  ctx.arc(cx + 9, pos.y + 10, 4, 0, Math.PI*2);
  ctx.arc(cx - 4, pos.y + 6, 2.5, 0, Math.PI*2);
  ctx.arc(cx + 4, pos.y + 6, 2.5, 0, Math.PI*2);
  ctx.fill();

  ctx.restore();
};

export const arachnia: BossDefinition = {
  id: "arachnia",
  name: "Arachnia",
  subtitle: "Mother Spider of Doom",
  lore: "An arachnid evolved beyond nature's design. Her webs can span canyons and her venom dissolves stone. The forest floor trembles with each step.",
  introText: "Lots of spiders crawl out of the shadows, but one enormous spider rises above them all. Arachnia, the Spider Queen, Mother Spider of Doom.",
  maxHp: 1440,
  w: 72, h: 86,
  bgGradient: ["#0d0808", "#030101"],
  phases: [
    {
      hpThreshold: 1.0,
      color: "#7c1d1d", glowColor: "#fca5a5",
      speed: 2.2,
      attacks: [
        {
          name: "venomSpit",
          duration: 60, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 14, player, 5.5 + i*0.5, 11, "#86efac", 9, "poison", projectiles);
            }
          },
        },
        {
          name: "webShot",
          duration: 70, cooldown: 130, lastUsed: -9999,
          execute(boss, player, projectiles) {
            // Web shots slow the player (use "web" type)
            for (let i = 0; i < 3; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 14, player, 5, 8, "#e2e8f0", 12, "web", projectiles);
            }
          },
        },
        {
          name: "legSweep",
          duration: 60, cooldown: 160, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            for (let i = 0; i < 6; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h * 0.4 },
                vel: { x: (i < 3 ? -1 : 1) * (5 + (i%3)*2), y: (i%3-1)*2 },
                radius: 10, damage: 12, color: "#fca5a5", fromBoss: true, life: 120, type: "normal",
              });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.4,
      color: "#991b1b", glowColor: "#fca5a5",
      speed: 3.2,
      attacks: [
        {
          name: "webTrap",
          duration: 80, cooldown: 90, lastUsed: -9999,
          execute(_boss, _player, projectiles) {
            for (let i = 0; i < 8; i++) {
              projectiles.push({
                id: pid(),
                pos: { x: 80 + i * 110, y: FLOOR_Y - 20 },
                vel: { x: 0, y: 0 },
                radius: 14, damage: 9, color: "#f1f5f9", fromBoss: true, life: 240, type: "web",
              });
            }
          },
        },
        {
          name: "voidSilk",
          duration: 100, cooldown: 80, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 10; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + 14, player, 6 + Math.random()*2, 11, "#fca5a5", 9, "poison", projectiles);
            }
          },
        },
        {
          name: "spiderBurst",
          duration: 70, cooldown: 95, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h*0.4, 18, 8, 12, "#fca5a5", 7, "poison", projectiles);
          },
        },
      ],
    },
  ],
  drawBoss: arachniaDraw,
};

