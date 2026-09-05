import { BossDefinition, BossState, Player, Projectile } from "./types";
import { CANVAS_H, CANVAS_W, FLOOR_Y } from "./constants";

let nextId = 14000;
function pid() { return nextId++; }

function aim(
  bx: number, by: number, player: Player, speed: number, damage: number,
  color: string, radius: number, type: Projectile["type"], projectiles: Projectile[],
) {
  const dx = player.pos.x + player.w / 2 - bx;
  const dy = player.pos.y + player.h / 2 - by;
  const dist = Math.hypot(dx, dy) || 1;
  projectiles.push({
    id: pid(), pos: { x: bx, y: by },
    vel: { x: dx / dist * speed, y: dy / dist * speed },
    radius, damage, color, fromBoss: true, life: 220, type,
  });
}

function radial(
  bx: number, by: number, count: number, speed: number, damage: number,
  color: string, radius: number, type: Projectile["type"], projectiles: Projectile[], offset = 0,
) {
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2 + offset;
    projectiles.push({
      id: pid(), pos: { x: bx, y: by },
      vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
      radius, damage, color, fromBoss: true, life: 180, type,
    });
  }
}

function anchorStrike(boss: BossState, player: Player, projectiles: Projectile[], damage: number, spread = 0) {
  const bx = boss.pos.x + boss.def.w / 2;
  const by = boss.pos.y + boss.def.h / 2;
  const dx = player.pos.x + player.w / 2 - bx;
  const dy = player.pos.y + player.h / 2 - by;
  const angle = Math.atan2(dy, dx);
  projectiles.push({
    id: pid(), pos: { x: bx + Math.cos(angle) * 24, y: by + Math.sin(angle) * 24 },
    vel: { x: Math.cos(angle + spread) * 5, y: Math.sin(angle + spread) * 5 },
    radius: 30, damage, color: "#facc15", fromBoss: true, life: 14, type: "wave",
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// MALEDICTUS, EMPEROR OF CURSE
// ═════════════════════════════════════════════════════════════════════════════

function drawMaledictus(ctx: CanvasRenderingContext2D, boss: BossState, frame: number) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w / 2;
  const pulse = Math.sin(frame * 0.08);
  const divePhase = boss.state.maledictusDivePhase as string | undefined;

  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 22;

  // Transparent cyan wings.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.globalAlpha = divePhase === "lunge" ? 0.7 : 0.38;
    const wing = ctx.createLinearGradient(cx, pos.y + 30, cx + side * 80, pos.y + 70);
    wing.addColorStop(0, "#cffafe");
    wing.addColorStop(0.45, "#22d3ee99");
    wing.addColorStop(1, "rgba(8,145,178,0)");
    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(cx, pos.y + 28);
    ctx.quadraticCurveTo(cx + side * 58, pos.y - 14 + pulse * 8, cx + side * 82, pos.y + 18);
    ctx.quadraticCurveTo(cx + side * 60, pos.y + 68, cx + side * 8, pos.y + 67);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#67e8f9aa";
    ctx.lineWidth = 2;
    for (let rib = 0; rib < 4; rib++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 5, pos.y + 33 + rib * 7);
      ctx.quadraticCurveTo(cx + side * (35 + rib * 8), pos.y + 8, cx + side * (68 + rib * 3), pos.y + 19 + rib * 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Gold-and-black armor over the spectral skeleton.
  ctx.globalAlpha = 0.82;
  const armor = ctx.createLinearGradient(pos.x, pos.y + 28, pos.x + def.w, pos.y + def.h);
  armor.addColorStop(0, "#f8d878");
  armor.addColorStop(0.28, "#111827");
  armor.addColorStop(0.7, "#030712");
  armor.addColorStop(1, "#b8860b");
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 28);
  ctx.lineTo(pos.x + 12, pos.y + 48);
  ctx.lineTo(pos.x + 18, pos.y + def.h - 6);
  ctx.lineTo(cx, pos.y + def.h - 17);
  ctx.lineTo(pos.x + def.w - 18, pos.y + def.h - 6);
  ctx.lineTo(pos.x + def.w - 12, pos.y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Rib cage and skull.
  ctx.strokeStyle = "#67e8f9cc";
  ctx.lineWidth = 3;
  for (let rib = 0; rib < 4; rib++) {
    ctx.beginPath();
    ctx.arc(cx, pos.y + 47 + rib * 8, 18 - rib * 2, Math.PI * 0.08, Math.PI * 0.92);
    ctx.stroke();
  }
  ctx.fillStyle = "#a5f3fcaa";
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 17, 22, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#cffafe";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#020617";
  ctx.beginPath();
  ctx.ellipse(cx - 8, pos.y + 15, 5, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 8, pos.y + 15, 5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#67e8f9";
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cx - 8, pos.y + 15, 2.5, 0, Math.PI * 2);
  ctx.arc(cx + 8, pos.y + 15, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Halberd.
  const handX = pos.x + def.w - 9;
  ctx.strokeStyle = "#f8d878";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX, pos.y + 48);
  ctx.lineTo(handX + 17, pos.y + 112);
  ctx.stroke();
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(handX + 15, pos.y + 105);
  ctx.lineTo(handX + 17, pos.y + 112);
  ctx.stroke();
  ctx.fillStyle = "#f8d878";
  ctx.beginPath();
  ctx.moveTo(handX - 3, pos.y + 42);
  ctx.lineTo(handX + 18, pos.y + 30);
  ctx.lineTo(handX + 9, pos.y + 54);
  ctx.lineTo(handX + 3, pos.y + 45);
  ctx.closePath();
  ctx.fill();

  if (divePhase === "rise" || divePhase === "lunge") {
    ctx.globalAlpha = divePhase === "rise" ? 0.35 : 0.8;
    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(cx, pos.y + def.h / 2, 48 + Math.abs(pulse) * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export const maledictus: BossDefinition = {
  id: "maledictus",
  name: "Maledictus",
  subtitle: "Emperor of Curse",
  lore: "A cyan revenant emperor clad in black and gold. His transparent wings carry a curse that falls from the heavens.",
  maxHp: 760,
  w: 76,
  h: 112,
  bgGradient: ["#042f3b", "#020617"],
  arena: "void",
  phases: [
    {
      hpThreshold: 1,
      color: "#164e63",
      glowColor: "#22d3ee",
      speed: 2.1,
      attacks: [
        {
          name: "curseBolts", duration: 70, cooldown: 88, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) aim(boss.pos.x + boss.def.w / 2, boss.pos.y + 44, player, 5.5 + i * 0.35, 8, "#67e8f9", 8, "laser", projectiles);
          },
        },
        {
          name: "halberdArc", duration: 55, cooldown: 135, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            radial(boss.pos.x + boss.def.w / 2, boss.pos.y + 50, 7, 6, 8, "#f8d878", 8, "normal", projectiles, Math.PI / 7);
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#0e7490",
      glowColor: "#a5f3fc",
      speed: 2.7,
      attacks: [
        {
          name: "curseBolts", duration: 65, cooldown: 75, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 6; i++) aim(boss.pos.x + boss.def.w / 2, boss.pos.y + 42, player, 6 + i * 0.25, 9, "#22d3ee", 8, "laser", projectiles);
          },
        },
        {
          name: "halberdArc", duration: 55, cooldown: 115, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            radial(boss.pos.x + boss.def.w / 2, boss.pos.y + 50, 10, 6.5, 9, "#f8d878", 8, "normal", projectiles, Math.PI / 10);
          },
        },
        {
          name: "emperorDive", duration: 9999, cooldown: 600, lastUsed: -9999,
          execute(boss) {
            boss.state.maledictusDivePhase = "rise";
            boss.state.maledictusDiveTimer = 0;
          },
        },
      ],
    },
  ],
  drawBoss: drawMaledictus,
};

// ═════════════════════════════════════════════════════════════════════════════
// SCYLLA, EMPRESS OF THE STORM
// ═════════════════════════════════════════════════════════════════════════════

function drawScylla(ctx: CanvasRenderingContext2D, boss: BossState, frame: number) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w / 2;
  const pulse = Math.sin(frame * 0.1);
  const slam = boss.state.scyllaSlamPhase as string | undefined;

  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 24;

  // Storm ribbons.
  ctx.strokeStyle = "#bae6fd88";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(cx, pos.y + 48, 44 + i * 7, Math.PI * 0.9 + pulse * 0.04, Math.PI * 1.75 + pulse * 0.04);
    ctx.stroke();
  }

  // Light-blue armor with gold trim.
  const armor = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  armor.addColorStop(0, "#e0f2fe");
  armor.addColorStop(0.35, "#7dd3fc");
  armor.addColorStop(0.75, "#2563a8");
  armor.addColorStop(1, "#0c4a6e");
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 22);
  ctx.lineTo(pos.x + 12, pos.y + 42);
  ctx.lineTo(pos.x + 17, pos.y + def.h - 8);
  ctx.lineTo(cx, pos.y + def.h - 20);
  ctx.lineTo(pos.x + def.w - 17, pos.y + def.h - 8);
  ctx.lineTo(pos.x + def.w - 12, pos.y + 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Face and gold crown.
  ctx.fillStyle = "#bae6fd";
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 16, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 19, pos.y + 4);
  ctx.lineTo(cx - 11, pos.y - 13);
  ctx.lineTo(cx, pos.y - 2);
  ctx.lineTo(cx + 11, pos.y - 13);
  ctx.lineTo(cx + 19, pos.y + 4);
  ctx.stroke();
  ctx.fillStyle = "#075985";
  ctx.beginPath();
  ctx.arc(cx - 7, pos.y + 15, 3, 0, Math.PI * 2);
  ctx.arc(cx + 7, pos.y + 15, 3, 0, Math.PI * 2);
  ctx.fill();

  // Ceraunus, the giant anchor.
  const anchorX = pos.x + def.w - 4;
  const anchorY = pos.y + 48 + pulse * 3;
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  ctx.lineTo(anchorX + 28, anchorY + 48);
  ctx.stroke();
  ctx.strokeStyle = "#dbeafe";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(anchorX + 28, anchorY + 48, 18, Math.PI * 0.1, Math.PI * 0.9);
  ctx.moveTo(anchorX + 28, anchorY + 48);
  ctx.lineTo(anchorX + 10, anchorY + 31);
  ctx.moveTo(anchorX + 28, anchorY + 48);
  ctx.lineTo(anchorX + 46, anchorY + 31);
  ctx.stroke();

  if (slam) {
    ctx.globalAlpha = slam === "windup" ? 0.45 : 0.9;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(cx, pos.y + def.h, 40 + Math.abs(pulse) * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

export const scylla: BossDefinition = {
  id: "scylla",
  name: "Scylla",
  subtitle: "Empress of the Storm",
  lore: "The storm crowned in blue steel. Ceraunus, her colossal anchor, has dragged entire fleets beneath the waves.",
  maxHp: 820,
  w: 78,
  h: 106,
  bgGradient: ["#082f49", "#020617"],
  arena: "ocean",
  phases: [
    {
      hpThreshold: 1,
      color: "#38bdf8",
      glowColor: "#bae6fd",
      speed: 2.25,
      attacks: [
        {
          name: "anchorSweep", duration: 55, cooldown: 85, lastUsed: -9999,
          execute(boss, player, projectiles) {
            anchorStrike(boss, player, projectiles, 12);
          },
        },
        {
          name: "anchorCombo", duration: 65, cooldown: 145, lastUsed: -9999,
          execute(boss, player, projectiles) {
            anchorStrike(boss, player, projectiles, 10, -0.16);
            anchorStrike(boss, player, projectiles, 10, 0.16);
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#0284c7",
      glowColor: "#facc15",
      speed: 2.8,
      attacks: [
        {
          name: "anchorSweep", duration: 50, cooldown: 72, lastUsed: -9999,
          execute(boss, player, projectiles) {
            anchorStrike(boss, player, projectiles, 14);
          },
        },
        {
          name: "anchorCombo", duration: 60, cooldown: 115, lastUsed: -9999,
          execute(boss, player, projectiles) {
            anchorStrike(boss, player, projectiles, 12, -0.18);
            anchorStrike(boss, player, projectiles, 12, 0.18);
          },
        },
        {
          name: "ceraunusSlam", duration: 9999, cooldown: 600, lastUsed: -9999,
          execute(boss) {
            boss.state.scyllaSlamPhase = "move";
            boss.state.scyllaSlamTimer = 0;
            boss.state.shockwave = null;
          },
        },
      ],
    },
  ],
  drawBoss: drawScylla,
};

// ═════════════════════════════════════════════════════════════════════════════
// VHAROS, THE STARFORGED COLOSSUS — the penultimate challenger
// ═════════════════════════════════════════════════════════════════════════════

function drawVharos(ctx: CanvasRenderingContext2D, boss: BossState, frame: number) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w / 2;
  const pulse = Math.sin(frame * 0.07);
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 26;

  // Orbiting star shards.
  for (let i = 0; i < 6; i++) {
    const a = frame * 0.025 + i * Math.PI / 3;
    const sx = cx + Math.cos(a) * 54;
    const sy = pos.y + 50 + Math.sin(a) * 45;
    ctx.fillStyle = i % 2 ? "#fbbf24" : "#a78bfa";
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx, sy + 5); ctx.lineTo(sx - 4, sy); ctx.closePath();
    ctx.fill();
  }

  const armor = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  armor.addColorStop(0, "#ddd6fe");
  armor.addColorStop(0.35, "#6d28d9");
  armor.addColorStop(0.7, "#312e81");
  armor.addColorStop(1, "#111827");
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.roundRect(pos.x + 9, pos.y + 30, def.w - 18, def.h - 31, 14);
  ctx.fill();
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#c4b5fd";
  ctx.beginPath();
  ctx.arc(cx, pos.y + 18, 23 + pulse * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e1b4b";
  ctx.beginPath();
  ctx.arc(cx - 8, pos.y + 17, 4, 0, Math.PI * 2);
  ctx.arc(cx + 8, pos.y + 17, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fbbf24";
  ctx.shadowColor = "#fbbf24";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(cx - 8, pos.y + 17, 2, 0, Math.PI * 2);
  ctx.arc(cx + 8, pos.y + 17, 2, 0, Math.PI * 2);
  ctx.fill();
  // Star hammer.
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pos.x + def.w - 12, pos.y + 48);
  ctx.lineTo(pos.x + def.w + 18, pos.y + 100);
  ctx.stroke();
  ctx.fillStyle = "#a78bfa";
  ctx.fillRect(pos.x + def.w - 5, pos.y + 35, 27, 18);
  ctx.strokeStyle = "#fbbf24";
  ctx.strokeRect(pos.x + def.w - 5, pos.y + 35, 27, 18);
  ctx.restore();
}

export const vharos: BossDefinition = {
  id: "vharos",
  name: "Vharos",
  subtitle: "The Starforged Colossus",
  lore: "A celestial war-machine forged inside a dying star. Its orbiting shards herald the approach of the final calamity.",
  maxHp: 900,
  w: 92,
  h: 112,
  bgGradient: ["#1e1b4b", "#030014"],
  arena: "void",
  phases: [
    {
      hpThreshold: 1,
      color: "#6d28d9",
      glowColor: "#a78bfa",
      speed: 1.9,
      attacks: [
        {
          name: "starBolts", duration: 70, cooldown: 85, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 4; i++) aim(boss.pos.x + boss.def.w / 2, boss.pos.y + 45, player, 5.5, 9, "#c4b5fd", 8, "laser", projectiles);
          },
        },
        {
          name: "gravityRing", duration: 65, cooldown: 135, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            radial(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, 8, 5.5, 9, "#fbbf24", 9, "normal", projectiles);
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#4c1d95",
      glowColor: "#fbbf24",
      speed: 2.5,
      attacks: [
        {
          name: "starBolts", duration: 65, cooldown: 72, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 7; i++) aim(boss.pos.x + boss.def.w / 2, boss.pos.y + 42, player, 6 + i * 0.25, 10, "#ddd6fe", 8, "laser", projectiles);
          },
        },
        {
          name: "meteorFall", duration: 80, cooldown: 125, lastUsed: -9999,
          execute(boss, player, projectiles) {
            for (let i = 0; i < 7; i++) {
              const x = Math.max(30, Math.min(CANVAS_W - 30, player.pos.x + (i - 3) * 75));
              projectiles.push({
                id: pid(), pos: { x, y: -30 - i * 32 },
                vel: { x: (i - 3) * 0.25, y: 6.5 + i * 0.2 },
                radius: 11, damage: 11, color: "#fbbf24", fromBoss: true, life: 260, type: "debris",
              });
            }
          },
        },
        {
          name: "gravityRing", duration: 65, cooldown: 110, lastUsed: -9999,
          execute(boss, _player, projectiles) {
            radial(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, 12, 6.2, 10, "#a78bfa", 9, "laser", projectiles, Math.PI / 12);
          },
        },
      ],
    },
  ],
  drawBoss: drawVharos,
};

export const NEW_BOSSES = { maledictus, scylla, vharos };