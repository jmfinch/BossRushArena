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
function maledictusMeleeSlash(
  boss: BossState,
  player: Player,
  projectiles: Projectile[],
  damage: number,
  heavy: boolean = false
) {
  const bx = boss.pos.x + boss.def.w / 2;
  const by = boss.pos.y + boss.def.h / 2 + 6;
  const dir = player.pos.x + player.w / 2 >= bx ? 1 : -1;

  projectiles.push({
    id: pid(),
    pos: { x: bx + dir * 26, y: by },
    vel: { x: dir * (heavy ? 4.8 : 4.0), y: 0 },
    radius: heavy ? 34 : 24,
    damage,
    color: "#67e8f9",
    fromBoss: true,
    life: heavy ? 16 : 12,
    type: heavy ? "great_slash" : "slash",
  });
}

function throwMaledictusBlades(
  boss: BossState,
  player: Player,
  projectiles: Projectile[],
  damage: number,
  speed: number
) {
  const bx = boss.pos.x + boss.def.w / 2;
  const by = boss.pos.y + 58;

  const dx = player.pos.x + player.w / 2 - bx;
  const dy = player.pos.y + player.h / 2 - by;
  const angle = Math.atan2(dy, dx);

  for (const spread of [-0.14, 0.14]) {
    const a = angle + spread;

    projectiles.push({
      id: pid(),
      pos: {
        x: bx + Math.cos(a) * 16,
        y: by + Math.sin(a) * 16,
      },
      vel: {
        x: Math.cos(a) * speed,
        y: Math.sin(a) * speed,
      },
      radius: 14,
      damage,
      color: "#67e8f9",
      fromBoss: true,
      life: 90,
      type: "maledictus_blade",
    });
  }
}

function drawMaledictus(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w / 2;
  const pulse = Math.sin(frame * 0.08);
  const divePhase = boss.state.maledictusDivePhase as string | undefined;

  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 22;

  // ── Soul Render on back ───────────────────────────────────────────
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.translate(cx - 8, pos.y + 62);
  ctx.rotate(-0.65);

  ctx.strokeStyle = "#6b7280";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, 34);
  ctx.lineTo(44, -58);
  ctx.stroke();

  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, 24);
  ctx.lineTo(38, -46);
  ctx.stroke();

  // top crystal axe/scythe head
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.moveTo(42, -60);
  ctx.lineTo(64, -50);
  ctx.lineTo(51, -28);
  ctx.lineTo(38, -42);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(46, -56);
  ctx.lineTo(62, -76);
  ctx.lineTo(54, -40);
  ctx.closePath();
  ctx.fill();

  // lower spike
  ctx.fillStyle = "#f8d878";
  ctx.beginPath();
  ctx.moveTo(-8, 42);
  ctx.lineTo(-18, 56);
  ctx.lineTo(-2, 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ── Wings ─────────────────────────────────────────────────────────
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.globalAlpha = divePhase === "lunge" ? 0.82 : 0.5;

    const wing = ctx.createLinearGradient(
      cx,
      pos.y + 26,
      cx + side * 100,
      pos.y + 68
    );
    wing.addColorStop(0, "#d9fffb");
    wing.addColorStop(0.35, "#67f7da");
    wing.addColorStop(0.75, "#34d399");
    wing.addColorStop(1, "rgba(16,185,129,0)");

    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(cx, pos.y + 28);
    ctx.quadraticCurveTo(
      cx + side * 42,
      pos.y - 12 + pulse * 7,
      cx + side * 88,
      pos.y + 8
    );
    ctx.quadraticCurveTo(
      cx + side * 108,
      pos.y + 28,
      cx + side * 92,
      pos.y + 50
    );
    ctx.quadraticCurveTo(
      cx + side * 58,
      pos.y + 74,
      cx + side * 6,
      pos.y + 64
    );
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#a7f3d0";
    ctx.lineWidth = 2;
    for (let rib = 0; rib < 5; rib++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 5, pos.y + 30 + rib * 7);
      ctx.quadraticCurveTo(
        cx + side * (26 + rib * 10),
        pos.y + 2,
        cx + side * (72 + rib * 3),
        pos.y + 20 + rib * 5
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  // ── Horns / crown ────────────────────────────────────────────────
  ctx.strokeStyle = "#5b4636";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 14, pos.y + 2);
  ctx.quadraticCurveTo(cx - 26, pos.y - 18, cx - 18, pos.y - 28);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 14, pos.y + 2);
  ctx.quadraticCurveTo(cx + 26, pos.y - 18, cx + 18, pos.y - 28);
  ctx.stroke();

  // ── Head ─────────────────────────────────────────────────────────
  ctx.fillStyle = "#d8c9a8";
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 18, 18, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#a16207";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.beginPath();
  ctx.arc(cx - 6, pos.y + 16, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 6, pos.y + 16, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#67f7da";
  ctx.shadowColor = "#34d399";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx - 6, pos.y + 16, 2, 0, Math.PI * 2);
  ctx.arc(cx + 6, pos.y + 16, 2, 0, Math.PI * 2);
  ctx.fill();

  // ── Armor/body ───────────────────────────────────────────────────
  const armor = ctx.createLinearGradient(
    pos.x,
    pos.y + 26,
    pos.x + def.w,
    pos.y + def.h
  );
  armor.addColorStop(0, "#f8d878");
  armor.addColorStop(0.22, "#7f1d1d");
  armor.addColorStop(0.52, "#1f2937");
  armor.addColorStop(0.78, "#111827");
  armor.addColorStop(1, "#d4af37");

  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 28);
  ctx.lineTo(pos.x + 16, pos.y + 50);
  ctx.lineTo(pos.x + 20, pos.y + def.h - 10);
  ctx.lineTo(cx, pos.y + def.h - 14);
  ctx.lineTo(pos.x + def.w - 20, pos.y + def.h - 10);
  ctx.lineTo(pos.x + def.w - 16, pos.y + 50);
  ctx.closePath();
  ctx.fill();

  // chest glow
  ctx.fillStyle = "#67e8f9";
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 48);
  ctx.lineTo(cx + 10, pos.y + 62);
  ctx.lineTo(cx, pos.y + 78);
  ctx.lineTo(cx - 10, pos.y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // ── Legs ──────────────────────────────────────────────────────────
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 12, pos.y + def.h - 14);
  ctx.lineTo(cx - 16, pos.y + def.h + 4);
  ctx.moveTo(cx + 12, pos.y + def.h - 14);
  ctx.lineTo(cx + 16, pos.y + def.h + 4);
  ctx.stroke();

  // ── Dual hand weapons ─────────────────────────────────────────────
  const drawHandBlade = (x: number, y: number, side: number) => {
    // arm
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + side * 16, pos.y + 54);
    ctx.lineTo(x, y);
    ctx.stroke();

    // handle
    ctx.strokeStyle = "#f8d878";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - side * 8, y + 2);
    ctx.lineTo(x + side * 8, y - 2);
    ctx.stroke();

    // blade 1
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(x + side * 7, y - 1);
    ctx.quadraticCurveTo(x + side * 18, y - 14, x + side * 24, y - 4);
    ctx.quadraticCurveTo(x + side * 15, y, x + side * 10, y + 8);
    ctx.closePath();
    ctx.fill();

    // blade 2
    ctx.beginPath();
    ctx.moveTo(x - side * 7, y + 1);
    ctx.quadraticCurveTo(x - side * 18, y + 14, x - side * 24, y + 4);
    ctx.quadraticCurveTo(x - side * 15, y, x - side * 10, y - 8);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#cffafe";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + side * 7, y - 1);
    ctx.quadraticCurveTo(x + side * 18, y - 14, x + side * 24, y - 4);
    ctx.stroke();
  };

  drawHandBlade(pos.x + 10, pos.y + 66, -1);
  drawHandBlade(pos.x + def.w - 10, pos.y + 66, 1);

  if (divePhase === "rise" || divePhase === "lunge") {
    ctx.globalAlpha = divePhase === "rise" ? 0.35 : 0.85;
    ctx.strokeStyle = "#67f7da";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(cx, pos.y + def.h / 2, 52 + Math.abs(pulse) * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

export const maledictus: BossDefinition = {
  id: "maledictus",
  name: "Maledictus",
  subtitle: "Emperor of Curse",
  lore: "A fallen emperor with emerald wings, twin cursed blades, and the Soul Render carried across his back.",
  introText: "A dark shadow rises from the tomb, revealing Maledictus, the Emperor of Curse.",
  maxHp: 2280,
  w: 82,
  h: 116,
  bgGradient: ["#042f3b", "#020617"],
  arena: "maledictus_hall",
  phases: [
    {
      hpThreshold: 1,
      color: "#14532d",
      glowColor: "#67f7da",
      speed: 2.5,
      attacks: [
        {
          name: "twinCleave",
          duration: 34,
          cooldown: 72,
          lastUsed: -9999,
          execute() {},
          tick(boss, player, projectiles) {
            if (boss.attackTimer === 8) {
              maledictusMeleeSlash(boss, player, projectiles, 18, false);
            }
            if (boss.attackTimer === 18) {
              maledictusMeleeSlash(boss, player, projectiles, 22, true);
            }
          },
        },
        {
          name: "dualThrow",
          duration: 28,
          cooldown: 120,
          lastUsed: -9999,
          execute(boss, player, projectiles) {
            throwMaledictusBlades(boss, player, projectiles, 14, 6.2);
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#0f766e",
      glowColor: "#a7f3d0",
      speed: 3.0,
      attacks: [
        {
          name: "twinCleave",
          duration: 36,
          cooldown: 62,
          lastUsed: -9999,
          execute() {},
          tick(boss, player, projectiles) {
            if (boss.attackTimer === 7) {
              maledictusMeleeSlash(boss, player, projectiles, 20, false);
            }
            if (boss.attackTimer === 15) {
              maledictusMeleeSlash(boss, player, projectiles, 22, false);
            }
            if (boss.attackTimer === 24) {
              maledictusMeleeSlash(boss, player, projectiles, 28, true);
            }
          },
        },
        {
          name: "dualThrow",
          duration: 34,
          cooldown: 95,
          lastUsed: -9999,
          execute(boss, player, projectiles) {
            throwMaledictusBlades(boss, player, projectiles, 16, 6.8);
          },
          tick(boss, player, projectiles) {
            if (boss.attackTimer === 14) {
              throwMaledictusBlades(boss, player, projectiles, 16, 7.0);
            }
          },
        },
        {
          name: "emperorDive",
          duration: 9999,
          cooldown: 580,
          lastUsed: -9999,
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
  const pulse = Math.sin(frame * 0.08);
  const bob = Math.sin(frame * 0.05) * 2;
  const slam = boss.state.scyllaSlamPhase as string | undefined;

  ctx.save();
  ctx.translate(0, bob);
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 18;

  // ── Rear tendrils / ribbons ─────────────────────────────────────────────
  ctx.save();
  ctx.strokeStyle = "#312e81";
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.75;

  for (let i = 0; i < 6; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    const startX = cx + dir * (10 + i * 3);
    const startY = pos.y + 34 + i * 4;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(
      startX + dir * (22 + i * 8),
      startY + 10 + Math.sin(frame * 0.06 + i) * 10,
      startX + dir * (25 + i * 10),
      startY + 45 + i * 5
    );
    ctx.stroke();
  }
  ctx.restore();

  // ── Giant dark scythe behind Scylla ─────────────────────────────────────
  ctx.save();

  // Pole
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + 10, pos.y + 10);
  ctx.lineTo(cx + 62, pos.y - 40);
  ctx.lineTo(cx + 88, pos.y - 2);
  ctx.stroke();

  // Curved blade
  ctx.strokeStyle = "#2f3a4d";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx + 60, pos.y - 40);
  ctx.quadraticCurveTo(cx + 12, pos.y - 62, cx - 18, pos.y - 6);
  ctx.quadraticCurveTo(cx - 28, pos.y + 18, cx - 6, pos.y + 30);
  ctx.stroke();

  // Inner glow edge
  ctx.strokeStyle = "#7dd3fc";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx + 48, pos.y - 34);
  ctx.quadraticCurveTo(cx + 10, pos.y - 48, cx - 8, pos.y - 3);
  ctx.quadraticCurveTo(cx - 12, pos.y + 13, cx - 1, pos.y + 22);
  ctx.stroke();

  // Hook tip
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx + 88, pos.y - 2);
  ctx.lineTo(cx + 99, pos.y + 8);
  ctx.lineTo(cx + 89, pos.y + 18);
  ctx.stroke();

  // Ring detail near grip
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx + 18, pos.y + 30, 11, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // ── Lower robe silhouette ───────────────────────────────────────────────
  const robeGrad = ctx.createLinearGradient(pos.x, pos.y + 20, pos.x, pos.y + def.h);
  robeGrad.addColorStop(0, "#3b82f6");
  robeGrad.addColorStop(0.35, "#2563eb");
  robeGrad.addColorStop(0.7, "#1d4ed8");
  robeGrad.addColorStop(1, "#312e81");

  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 24);
  ctx.lineTo(pos.x + 16, pos.y + 50);
  ctx.lineTo(pos.x + 10, pos.y + def.h - 8);
  ctx.lineTo(cx - 14, pos.y + def.h);
  ctx.lineTo(cx, pos.y + def.h - 18);
  ctx.lineTo(cx + 14, pos.y + def.h);
  ctx.lineTo(pos.x + def.w - 10, pos.y + def.h - 8);
  ctx.lineTo(pos.x + def.w - 16, pos.y + 50);
  ctx.closePath();
  ctx.fill();

  // Inner front robe panels
  ctx.fillStyle = "#2563eb";
  ctx.beginPath();
  ctx.moveTo(cx - 8, pos.y + 48);
  ctx.lineTo(cx - 24, pos.y + def.h - 6);
  ctx.lineTo(cx - 4, pos.y + def.h - 4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 8, pos.y + 48);
  ctx.lineTo(cx + 24, pos.y + def.h - 6);
  ctx.lineTo(cx + 4, pos.y + def.h - 4);
  ctx.closePath();
  ctx.fill();

  // Gold outer trim
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 24);
  ctx.lineTo(pos.x + 16, pos.y + 50);
  ctx.lineTo(pos.x + 10, pos.y + def.h - 8);
  ctx.lineTo(cx - 14, pos.y + def.h);
  ctx.moveTo(cx, pos.y + 24);
  ctx.lineTo(pos.x + def.w - 16, pos.y + 50);
  ctx.lineTo(pos.x + def.w - 10, pos.y + def.h - 8);
  ctx.lineTo(cx + 14, pos.y + def.h);
  ctx.stroke();

  // Center gold line
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 28);
  ctx.lineTo(cx, pos.y + def.h - 20);
  ctx.stroke();

  // Gold robe decorations
  ctx.fillStyle = "#facc15";
  for (let i = 0; i < 5; i++) {
    const gy = pos.y + 50 + i * 12;
    ctx.beginPath();
    ctx.moveTo(cx - 3, gy);
    ctx.lineTo(cx + 3, gy);
    ctx.lineTo(cx, gy + 6);
    ctx.closePath();
    ctx.fill();
  }

  // ── Upper torso armor ───────────────────────────────────────────────────
  const chestGrad = ctx.createLinearGradient(cx, pos.y + 18, cx, pos.y + 62);
  chestGrad.addColorStop(0, "#bfdbfe");
  chestGrad.addColorStop(0.45, "#60a5fa");
  chestGrad.addColorStop(1, "#1d4ed8");

  ctx.fillStyle = chestGrad;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 18);
  ctx.lineTo(cx - 22, pos.y + 40);
  ctx.lineTo(cx - 14, pos.y + 62);
  ctx.lineTo(cx + 14, pos.y + 62);
  ctx.lineTo(cx + 22, pos.y + 40);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Shoulder plates
  ctx.fillStyle = "#60a5fa";
  ctx.beginPath();
  ctx.moveTo(cx - 18, pos.y + 28);
  ctx.lineTo(cx - 36, pos.y + 38);
  ctx.lineTo(cx - 20, pos.y + 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 18, pos.y + 28);
  ctx.lineTo(cx + 36, pos.y + 38);
  ctx.lineTo(cx + 20, pos.y + 50);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // ── Head / mask / crown ────────────────────────────────────────────────
  ctx.fillStyle = "#e5eefc";
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 16, 12, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.arc(cx - 4, pos.y + 15, 1.5, 0, Math.PI * 2);
  ctx.arc(cx + 4, pos.y + 15, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Crown
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 14, pos.y + 4);
  ctx.lineTo(cx - 8, pos.y - 8);
  ctx.lineTo(cx, pos.y);
  ctx.lineTo(cx + 8, pos.y - 8);
  ctx.lineTo(cx + 14, pos.y + 4);
  ctx.stroke();

  // Side ornaments / horns
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, pos.y + 5);
  ctx.quadraticCurveTo(cx - 28, pos.y - 2, cx - 30, pos.y + 10);
  ctx.moveTo(cx + 10, pos.y + 5);
  ctx.quadraticCurveTo(cx + 28, pos.y - 2, cx + 30, pos.y + 10);
  ctx.stroke();

  // ── Arms ────────────────────────────────────────────────────────────────
  ctx.strokeStyle = "#dbeafe";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(cx - 12, pos.y + 42);
  ctx.lineTo(cx - 30, pos.y + 54);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 12, pos.y + 42);
  ctx.lineTo(cx + 34, pos.y + 50);
  ctx.stroke();

  // ── Front glowing weapon / staff ───────────────────────────────────────
  const staffY = pos.y + 56 + pulse * 1.2;

  ctx.save();
  ctx.shadowColor = "#67e8f9";
  ctx.shadowBlur = 14;

  // Shaft
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(pos.x - 10, staffY);
  ctx.lineTo(pos.x + def.w + 16, staffY - 2);
  ctx.stroke();

  // Left blade / point
  ctx.fillStyle = "#a5f3fc";
  ctx.beginPath();
  ctx.moveTo(pos.x - 20, staffY);
  ctx.lineTo(pos.x - 4, staffY - 7);
  ctx.lineTo(pos.x - 4, staffY + 7);
  ctx.closePath();
  ctx.fill();

  // Right glowing ring
  ctx.strokeStyle = "#a5f3fc";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pos.x + def.w + 18, staffY - 2, 9, 0, Math.PI * 2);
  ctx.stroke();

  // Hand grips
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 8, staffY - 6);
  ctx.lineTo(cx - 2, staffY + 6);
  ctx.moveTo(cx + 8, staffY - 6);
  ctx.lineTo(cx + 14, staffY + 6);
  ctx.stroke();

  ctx.restore();

  // ── Slam telegraph (keep mechanic visual) ──────────────────────────────
  if (slam) {
    ctx.save();
    ctx.globalAlpha = slam === "windup" ? 0.45 : 0.9;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(cx, pos.y + def.h, 40 + Math.abs(pulse) * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();
}

export const scylla: BossDefinition = {
  id: "scylla",
  name: "Scylla",
  subtitle: "Empress of the Storm",
  lore: "The storm crowned in blue steel. Ceraunus, her colossal anchor, has dragged entire fleets beneath the waves.",
  introText: "The storm gathers, and from the clouds descends Scylla, Empress of the Storm.",
  maxHp: 2460,
  w: 92,
  h: 124,
  bgGradient: ["#172554", "#dbeafe"],
  arena: "sky_palace_top",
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
// VHAROS, THE STARFORGED KING
// ═════════════════════════════════════════════════════════════════════════════

function drawVharos(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w / 2;
  const topY = pos.y;
  const pulse = 0.9 + Math.sin(frame * 0.08) * 0.1;
  const auraPulse = 1 + Math.sin(frame * 0.05) * 0.12;

  ctx.save();

  // ── Outer cosmic aura ────────────────────────────────────────────
  ctx.save();
  ctx.globalAlpha = 0.28;

  const aura = ctx.createRadialGradient(
    cx,
    pos.y + 40,
    12,
    cx,
    pos.y + 40,
    95 * auraPulse
  );
  aura.addColorStop(0, "rgba(255,80,220,0.38)");
  aura.addColorStop(0.35, "rgba(120,40,200,0.26)");
  aura.addColorStop(0.65, "rgba(0,255,255,0.18)");
  aura.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.ellipse(cx, pos.y + 55, 92 * auraPulse, 108 * auraPulse, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // ── Cyan side energy wisps ───────────────────────────────────────
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = "#22d3ee";
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(cx + side * 30, pos.y + 28);
    ctx.quadraticCurveTo(
      cx + side * 62,
      pos.y + 10 + Math.sin(frame * 0.08 + side) * 8,
      cx + side * 70,
      pos.y + 46
    );
    ctx.quadraticCurveTo(
      cx + side * 76,
      pos.y + 80,
      cx + side * 46,
      pos.y + 96
    );
    ctx.stroke();

    ctx.restore();
  }

  // ── Lower robe mist ──────────────────────────────────────────────
  ctx.save();
  ctx.globalAlpha = 0.38;
  const mist = ctx.createLinearGradient(0, pos.y + 75, 0, pos.y + def.h + 30);
  mist.addColorStop(0, "rgba(168,85,247,0.35)");
  mist.addColorStop(0.4, "rgba(124,58,237,0.24)");
  mist.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mist;

  ctx.beginPath();
  ctx.moveTo(cx - 28, pos.y + 70);
  ctx.lineTo(cx - 38, pos.y + 104);
  ctx.lineTo(cx - 24, pos.y + 132);
  ctx.lineTo(cx - 8, pos.y + 112);
  ctx.lineTo(cx, pos.y + 138);
  ctx.lineTo(cx + 10, pos.y + 110);
  ctx.lineTo(cx + 28, pos.y + 132);
  ctx.lineTo(cx + 40, pos.y + 100);
  ctx.lineTo(cx + 24, pos.y + 70);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ── Main body silhouette ─────────────────────────────────────────
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 22;

  const bodyGrad = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y + def.h);
  bodyGrad.addColorStop(0, "#1a1027");
  bodyGrad.addColorStop(0.25, "#26133b");
  bodyGrad.addColorStop(0.55, "#14071f");
  bodyGrad.addColorStop(1, "#08040f");
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.moveTo(cx, topY + 10);
  ctx.lineTo(cx - 16, topY + 28);
  ctx.lineTo(cx - 24, topY + 66);
  ctx.lineTo(cx - 34, topY + 106);
  ctx.lineTo(cx - 18, topY + def.h);
  ctx.lineTo(cx, topY + def.h - 10);
  ctx.lineTo(cx + 18, topY + def.h);
  ctx.lineTo(cx + 34, topY + 106);
  ctx.lineTo(cx + 24, topY + 66);
  ctx.lineTo(cx + 16, topY + 28);
  ctx.closePath();
  ctx.fill();

  // center glowing core line
  ctx.strokeStyle = "#ff4fd8";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#ff4fd8";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(cx, topY + 26);
  ctx.lineTo(cx, topY + def.h - 6);
  ctx.stroke();

  ctx.restore();

  // ── Shoulder / collar spikes ─────────────────────────────────────
  const collar = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + 50);
  collar.addColorStop(0, "#5b1d74");
  collar.addColorStop(0.45, "#b832d9");
  collar.addColorStop(1, "#6d28d9");
  ctx.fillStyle = collar;
  ctx.strokeStyle = "#f472b6";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#f472b6";
  ctx.shadowBlur = 12;

  ctx.beginPath();
  ctx.moveTo(cx - 38, topY + 32);
  ctx.lineTo(cx - 60, topY + 20);
  ctx.lineTo(cx - 46, topY + 42);
  ctx.lineTo(cx - 30, topY + 34);
  ctx.lineTo(cx - 14, topY + 22);
  ctx.lineTo(cx, topY + 32);
  ctx.lineTo(cx + 14, topY + 22);
  ctx.lineTo(cx + 30, topY + 34);
  ctx.lineTo(cx + 46, topY + 42);
  ctx.lineTo(cx + 60, topY + 20);
  ctx.lineTo(cx + 38, topY + 32);
  ctx.lineTo(cx + 20, topY + 48);
  ctx.lineTo(cx - 20, topY + 48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // ── Arms / draping sleeves ───────────────────────────────────────
  ctx.strokeStyle = "#241030";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 20, topY + 50);
  ctx.lineTo(cx - 52, topY + 92);
  ctx.moveTo(cx + 20, topY + 50);
  ctx.lineTo(cx + 52, topY + 92);
  ctx.stroke();

  ctx.strokeStyle = "#7e22ce";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(cx - 54, topY + 92);
  ctx.lineTo(cx - 70, topY + 102);
  ctx.moveTo(cx + 54, topY + 92);
  ctx.lineTo(cx + 70, topY + 102);
  ctx.stroke();

  // ── Head / face ──────────────────────────────────────────────────
  ctx.shadowBlur = 14;
  ctx.shadowColor = "#f472b6";
  ctx.fillStyle = "#130816";
  ctx.beginPath();
  ctx.ellipse(cx, topY + 28, 12, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // glowing face/core
  ctx.fillStyle = "#67e8f9";
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(cx, topY + 30, 4.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // small dark eye slits vibe
  ctx.fillStyle = "#0a0a0a";
  ctx.beginPath();
  ctx.arc(cx - 3, topY + 28, 1.2, 0, Math.PI * 2);
  ctx.arc(cx + 3, topY + 28, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // ── Flame / crystal above head ───────────────────────────────────
  ctx.save();
  ctx.translate(cx, topY - 2);

  const flameGrad = ctx.createLinearGradient(0, -28, 0, 12);
  flameGrad.addColorStop(0, "#ffd6ff");
  flameGrad.addColorStop(0.18, "#f0abfc");
  flameGrad.addColorStop(0.55, "#d946ef");
  flameGrad.addColorStop(1, "#7e22ce");
  ctx.fillStyle = flameGrad;
  ctx.shadowColor = "#f0abfc";
  ctx.shadowBlur = 22;

  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(10, -10);
  ctx.lineTo(6, 10);
  ctx.lineTo(0, 16);
  ctx.lineTo(-6, 10);
  ctx.lineTo(-10, -10);
  ctx.closePath();
  ctx.fill();

  // cyan outer fire
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(-18, -8, -10, -20);
  ctx.moveTo(8, 0);
  ctx.quadraticCurveTo(18, -8, 10, -20);
  ctx.stroke();

  ctx.restore();

  // ── Floating sparks ──────────────────────────────────────────────
  for (let i = 0; i < 8; i++) {
    const a = frame * 0.04 + i * (Math.PI / 4);
    const r = 36 + (i % 3) * 10;
    const sx = cx + Math.cos(a) * r;
    const sy = topY + 40 + Math.sin(a) * (24 + (i % 2) * 12);

    ctx.fillStyle = i % 2 === 0 ? "#22d3ee" : "#f472b6";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 3);
    ctx.lineTo(sx + 3, sy);
    ctx.lineTo(sx, sy + 3);
    ctx.lineTo(sx - 3, sy);
    ctx.closePath();
    ctx.fill();
  }

  // ── Phase 2 extra brightness ─────────────────────────────────────
  if (boss.phase >= 1) {
    ctx.save();
    ctx.globalAlpha = 0.38 + Math.sin(frame * 0.12) * 0.08;
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 16;

    ctx.beginPath();
    ctx.arc(cx, topY + 54, 50 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

export const vharos: BossDefinition = {
  id: "vharos",
  name: "Vharos",
  subtitle: "The Starforged King",
  lore: "A celestial war-machine forged inside a dying star. Its orbiting shards herald the approach of the final calamity.",
  introText: "You enter the arena and look at the Stars, Suddenly, the Starforged King descends from the stars.",
  maxHp: 2700,
  w: 92,
  h: 112,
  bgGradient: ["#1e1b4b", "#030014"],
  arena: "astral_halo",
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

// ═════════════════════════════════════════════════════════════════════════════
// GOLEM, PROTECTOR OF THE TEMPLE
// ═════════════════════════════════════════════════════════════════════════════

function drawTempleGolem(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const isWalking = Math.abs(boss.vel.x) > 0.15;

  const cx = pos.x + def.w / 2;
  const pulse = 1 + Math.sin(frame * 0.08) * 0.07;

  ctx.save();

  // ── Golden aura from the core ───────────────────────────────────
  const aura = ctx.createRadialGradient(
    cx,
    pos.y + 62,
    10,
    cx,
    pos.y + 62,
    90
  );

  aura.addColorStop(
    0,
    boss.phase >= 1
      ? "rgba(255,200,40,0.35)"
      : "rgba(255,180,30,0.20)"
  );

  aura.addColorStop(
    1,
    "rgba(0,0,0,0)"
  );

  ctx.fillStyle = aura;

  ctx.beginPath();
  ctx.arc(
    cx,
    pos.y + 62,
    90,
    0,
    Math.PI * 2
  );
  ctx.fill();

    // ── Legs (animated walk) ──────────────────────────────────────
   const walkCycle = isWalking
   ? Math.sin(frame * 0.14)
   : 0;

   const upperSwing = 0.22; // bigger = more thigh movement
   const lowerSwing = 0.16; // bigger = more shin movement

  for (const side of [-1, 1]) {
    const hipX = cx + side * 25;
    const hipY = pos.y + 82;

    const thighRot = walkCycle * side * upperSwing;
    const shinRot = Math.max(0, -walkCycle * side) * lowerSwing;

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(thighRot);

    const thighGrad = ctx.createLinearGradient(-16, 0, 16, 38);
    thighGrad.addColorStop(0, "#7a461d");
    thighGrad.addColorStop(0.45, "#a86522");
    thighGrad.addColorStop(1, "#3f2514");

    ctx.fillStyle = thighGrad;
    ctx.strokeStyle = "#2b170c";
    ctx.lineWidth = 3;

    // thigh
    ctx.beginPath();
    ctx.roundRect(-16, 0, 32, 36, 7);
    ctx.fill();
    ctx.stroke();

    // gold crack on thigh
    ctx.strokeStyle = "rgba(250,204,21,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(-4 * side, 18);
    ctx.lineTo(3 * side, 28);
    ctx.stroke();

    // lower leg
    ctx.save();
    ctx.translate(0, 30);
    ctx.rotate(shinRot);

    const shinGrad = ctx.createLinearGradient(-14, 0, 14, 40);
    shinGrad.addColorStop(0, "#704118");
    shinGrad.addColorStop(0.5, "#9d6123");
    shinGrad.addColorStop(1, "#3c2413");

    ctx.fillStyle = shinGrad;
    ctx.strokeStyle = "#2b170c";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.roundRect(-14, 0, 28, 36, 6);
    ctx.fill();
    ctx.stroke();

    // foot
    ctx.beginPath();
    ctx.roundRect(-23, 28, 46, 18, 5);
    ctx.fill();
    ctx.stroke();

    // lower leg glowing crack
    ctx.strokeStyle = "rgba(250,204,21,0.30)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(4 * side, 17);
    ctx.lineTo(-3 * side, 27);
    ctx.stroke();

    ctx.restore(); // lower leg
    ctx.restore(); // whole leg
  }

  // ── Main torso ──────────────────────────────────────────────────
  const torso =
    ctx.createLinearGradient(
      pos.x,
      pos.y + 30,
      pos.x + def.w,
      pos.y + 105
    );

  torso.addColorStop(
    0,
    "#613716"
  );

  torso.addColorStop(
    0.3,
    "#9a5b1d"
  );

  torso.addColorStop(
    0.55,
    "#bb7421"
  );

  torso.addColorStop(
    1,
    "#43250f"
  );

  ctx.fillStyle = torso;

  ctx.strokeStyle = "#2b170c";
  ctx.lineWidth = 4;

  ctx.beginPath();

  ctx.moveTo(
    cx - 42,
    pos.y + 38
  );

  ctx.lineTo(
    cx - 48,
    pos.y + 80
  );

  ctx.lineTo(
    cx - 30,
    pos.y + 103
  );

  ctx.lineTo(
    cx + 30,
    pos.y + 103
  );

  ctx.lineTo(
    cx + 48,
    pos.y + 80
  );

  ctx.lineTo(
    cx + 42,
    pos.y + 38
  );

  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // ── Temple shoulder blocks ──────────────────────────────────────
  for (const side of [-1, 1]) {
    const sx =
      cx + side * 46;

    ctx.fillStyle =
      "#81501f";

    ctx.strokeStyle =
      "#2b170c";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.roundRect(
      sx - 20,
      pos.y + 35,
      40,
      38,
      6
    );

    ctx.fill();
    ctx.stroke();

    // moss
    ctx.fillStyle =
      "#3f6212";

    ctx.globalAlpha =
      0.7;

    ctx.fillRect(
      sx - 13,
      pos.y + 37,
      8,
      14
    );

    ctx.fillRect(
      sx + 4,
      pos.y + 48,
      7,
      12
    );

    ctx.globalAlpha = 1;
  }

  // ── Giant arms and fists ────────────────────────────────────────
  for (const side of [-1, 1]) {
    const armX =
      cx + side * 64;

    // upper arm
    ctx.fillStyle =
      "#76451c";

    ctx.strokeStyle =
      "#25130a";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.roundRect(
      armX - 16,
      pos.y + 50,
      32,
      48,
      8
    );

    ctx.fill();
    ctx.stroke();

    // forearm
    const foreX =
      cx + side * 80;

    ctx.fillStyle =
      "#925820";

    ctx.beginPath();

    ctx.roundRect(
      foreX - 19,
      pos.y + 74,
      38,
      38,
      8
    );

    ctx.fill();
    ctx.stroke();

    // massive fist
    const fistX =
      cx + side * 101;

    ctx.fillStyle =
      "#a26020";

    ctx.beginPath();

    ctx.roundRect(
      fistX - 22,
      pos.y + 76,
      44,
      37,
      9
    );

    ctx.fill();
    ctx.stroke();

    // knuckle divisions
    ctx.strokeStyle =
      "rgba(45,25,10,0.65)";

    ctx.lineWidth = 2;

    for (
      let k = -1;
      k <= 1;
      k++
    ) {
      ctx.beginPath();

      ctx.moveTo(
        fistX + k * 10,
        pos.y + 78
      );

      ctx.lineTo(
        fistX + k * 10,
        pos.y + 90
      );

      ctx.stroke();
    }
  }

  // ── Head ────────────────────────────────────────────────────────
  const head =
    ctx.createLinearGradient(
      cx - 28,
      pos.y,
      cx + 28,
      pos.y + 50
    );

  head.addColorStop(
    0,
    "#7a431a"
  );

  head.addColorStop(
    0.5,
    "#ad681f"
  );

  head.addColorStop(
    1,
    "#4b2a11"
  );

  ctx.fillStyle = head;
  ctx.strokeStyle = "#241208";
  ctx.lineWidth = 4;

  ctx.beginPath();

  ctx.moveTo(
    cx - 25,
    pos.y + 18
  );

  ctx.lineTo(
    cx - 18,
    pos.y + 2
  );

  ctx.lineTo(
    cx,
    pos.y - 8
  );

  ctx.lineTo(
    cx + 18,
    pos.y + 2
  );

  ctx.lineTo(
    cx + 25,
    pos.y + 18
  );

  ctx.lineTo(
    cx + 22,
    pos.y + 48
  );

  ctx.lineTo(
    cx - 22,
    pos.y + 48
  );

  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // temple crown
  ctx.fillStyle =
    "#8b521c";

  ctx.beginPath();

  ctx.moveTo(
    cx - 22,
    pos.y + 4
  );

  ctx.lineTo(
    cx - 8,
    pos.y - 16
  );

  ctx.lineTo(
    cx,
    pos.y - 5
  );

  ctx.lineTo(
    cx + 8,
    pos.y - 16
  );

  ctx.lineTo(
    cx + 22,
    pos.y + 4
  );

  ctx.closePath();
  ctx.fill();

  ctx.stroke();

  // ── Glowing eyes ────────────────────────────────────────────────
  ctx.fillStyle =
    "#ff7a00";

  ctx.shadowColor =
    "#ff8c00";

  ctx.shadowBlur =
    boss.phase >= 1
      ? 22
      : 13;

  ctx.beginPath();

  ctx.arc(
    cx - 9,
    pos.y + 27,
    4,
    0,
    Math.PI * 2
  );

  ctx.arc(
    cx + 9,
    pos.y + 27,
    4,
    0,
    Math.PI * 2
  );

  ctx.fill();

  // ── Giant glowing chest core ────────────────────────────────────
  ctx.shadowColor =
    "#facc15";

  ctx.shadowBlur =
    boss.phase >= 1
      ? 35
      : 22;

  const core =
    ctx.createRadialGradient(
      cx - 3,
      pos.y + 61,
      2,
      cx,
      pos.y + 63,
      22 * pulse
    );

  core.addColorStop(
    0,
    "#fff7b2"
  );

  core.addColorStop(
    0.25,
    "#fde047"
  );

  core.addColorStop(
    0.65,
    "#f59e0b"
  );

  core.addColorStop(
    1,
    "#7c2d12"
  );

  ctx.fillStyle = core;

  // crystal-shaped core
  ctx.beginPath();

  ctx.moveTo(
    cx,
    pos.y + 42
  );

  ctx.lineTo(
    cx + 18,
    pos.y + 61
  );

  ctx.lineTo(
    cx,
    pos.y + 83
  );

  ctx.lineTo(
    cx - 18,
    pos.y + 61
  );

  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle =
    "#fde68a";

  ctx.lineWidth = 2;
  ctx.stroke();

  // internal core lines
  ctx.strokeStyle =
    "rgba(255,255,220,0.7)";

  ctx.beginPath();

  ctx.moveTo(
    cx,
    pos.y + 44
  );

  ctx.lineTo(
    cx,
    pos.y + 80
  );

  ctx.moveTo(
    cx - 16,
    pos.y + 61
  );

  ctx.lineTo(
    cx + 16,
    pos.y + 61
  );

  ctx.stroke();

  // ── Stone engraving lines ───────────────────────────────────────
  ctx.shadowBlur = 0;

  ctx.strokeStyle =
    "rgba(45,25,10,0.55)";

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.moveTo(
    cx - 35,
    pos.y + 75
  );

  ctx.lineTo(
    cx - 22,
    pos.y + 90
  );

  ctx.moveTo(
    cx + 35,
    pos.y + 75
  );

  ctx.lineTo(
    cx + 22,
    pos.y + 90
  );

  ctx.stroke();

  // ── Phase 2: glowing cracks ─────────────────────────────────────
  if (boss.phase >= 1) {
    ctx.strokeStyle =
      "#f59e0b";

    ctx.shadowColor =
      "#facc15";

    ctx.shadowBlur = 10;

    ctx.lineWidth = 2;

    const crack =
      Math.sin(frame * 0.1) * 2;

    ctx.beginPath();

    ctx.moveTo(
      cx - 40,
      pos.y + 55
    );

    ctx.lineTo(
      cx - 25,
      pos.y + 63 + crack
    );

    ctx.lineTo(
      cx - 18,
      pos.y + 80
    );

    ctx.moveTo(
      cx + 40,
      pos.y + 55
    );

    ctx.lineTo(
      cx + 25,
      pos.y + 63 - crack
    );

    ctx.lineTo(
      cx + 18,
      pos.y + 80
    );

    ctx.stroke();
  }

  ctx.restore();
}

export const templeGolem: BossDefinition = {
  id: "temple_golem",
  name: "Golem",
  subtitle: "Protector of The Temple",
  lore: "An ancient guardian built to defend the forgotten temple. " + "Its golden core has burned for thousands of years.",
  introText: "You enter the temple and see a massive deactivated golem. Suddenly, its core glows with ancient energy.",
  maxHp: 2550,
  w: 120,
  h: 150,
  bgGradient: [
    "#2b1b0e",
    "#090603",
  ],
  phases: [
    {
      hpThreshold: 1,
      color: "#8b521c",
      glowColor: "#f59e0b",
      speed: 1.25,
      attacks: [
        {
          name: "templePunch",
          duration: 32,
          cooldown: 70,
          lastUsed: -9999,
          execute(
            boss,
            player,
            projectiles
          ) {
            anchorStrike(
              boss,
              player,
              projectiles,
              20
            );
          },
        },

        {
          name: "stoneBarrage",
          duration: 55,
          cooldown: 110,
          lastUsed: -9999,
          execute(
            boss,
            player,
            projectiles
          ) {
            for (
              let i = 0;
              i < 5;
              i++
            ) {
              aim(
                boss.pos.x +
                  boss.def.w / 2,
                boss.pos.y + 55,
                player,
                4.5 + i * 0.25,
                12,
                "#8b5a2b",
                10,
                "debris",
                projectiles
              );
            }
          },
        },

        {
          name: "coreBlast",
          duration: 60,
          cooldown: 145,
          lastUsed: -9999,
          execute(
            boss,
            player,
            projectiles
          ) {
            aim(
              boss.pos.x +
                boss.def.w / 2,
              boss.pos.y + 65,
              player,
              7,
              18,
              "#facc15",
              14,
              "laser",
              projectiles
            );
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#a65f1b",
      glowColor: "#fde047",
      speed: 1.65,
      attacks: [
        {
          name: "templePunch",
          duration: 28,
          cooldown: 55,
          lastUsed: -9999,
          execute(
            boss,
            player,
            projectiles
          ) {
            anchorStrike(
              boss,
              player,
              projectiles,
              26
            );
          },
        },

        {
          name: "doubleCoreBlast",
          duration: 55,
          cooldown: 100,
          lastUsed: -9999,
          execute(
            boss,
            player,
            projectiles
          ) {
            aim(
              boss.pos.x +
                boss.def.w / 2,
              boss.pos.y + 65,
              player,
              7.5,
              20,
              "#fde047",
              14,
              "laser",
              projectiles
            );

            aim(
              boss.pos.x +
                boss.def.w / 2,
              boss.pos.y + 65,
              player,
              6.5,
              16,
              "#f59e0b",
              12,
              "laser",
              projectiles
            );
          },
        },

        {
          name: "templeBurst",
          duration: 65,
          cooldown: 120,
          lastUsed: -9999,
          execute(
            boss,
            _player,
            projectiles
          ) {
            radial(
              boss.pos.x +
                boss.def.w / 2,
              boss.pos.y +
                boss.def.h / 2,
              12,
              6,
              14,
              "#f59e0b",
              9,
              "debris",
              projectiles
            );
          },
        },
      ],
    },
  ],

  drawBoss: drawTempleGolem,
};

// ═════════════════════════════════════════════════════════════════════════════
// CLAWDIAN, WARDEN OF THE SKY PALACE
// ═════════════════════════════════════════════════════════════════════════════

function drawClawdian(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  const cx = pos.x + def.w / 2;
  const cy = pos.y + def.h / 2;
  const pulse = 1 + Math.sin(frame * 0.08) * 0.06;
  const isWalking = Math.abs(boss.vel.x) > 0.15;
  const walkTime = frame * 0.22;

  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 16;

  // ── Back shell / wing-like armor ───────────────────────────────
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx + side * 22, pos.y + 56);
    ctx.scale(side, 1);

    const shellGrad = ctx.createLinearGradient(0, -10, 36, 70);
    shellGrad.addColorStop(0, "#ff7b54");
    shellGrad.addColorStop(0.5, "#c2410c");
    shellGrad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = shellGrad;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(34, 12);
    ctx.lineTo(42, 58);
    ctx.lineTo(10, 70);
    ctx.lineTo(-8, 36);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  // ── Body / torso ────────────────────────────────────────────────
  const bodyGrad = ctx.createLinearGradient(cx, pos.y + 20, cx, pos.y + 120);
  bodyGrad.addColorStop(0, "#fb7185");
  bodyGrad.addColorStop(0.25, "#ef4444");
  bodyGrad.addColorStop(0.65, "#b91c1c");
  bodyGrad.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = bodyGrad;

  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 18);
  ctx.lineTo(cx - 28, pos.y + 38);
  ctx.lineTo(cx - 34, pos.y + 82);
  ctx.lineTo(cx - 12, pos.y + 112);
  ctx.lineTo(cx + 12, pos.y + 112);
  ctx.lineTo(cx + 34, pos.y + 82);
  ctx.lineTo(cx + 28, pos.y + 38);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 3;
  ctx.stroke();

  // chest plate
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 44);
  ctx.lineTo(cx - 18, pos.y + 62);
  ctx.lineTo(cx, pos.y + 88);
  ctx.lineTo(cx + 18, pos.y + 62);
  ctx.closePath();
  ctx.fill();

  // glowing core detail
  ctx.fillStyle = "#fde68a";
  ctx.shadowColor = "#f59e0b";
  ctx.shadowBlur = boss.phase >= 1 ? 20 : 10;
  ctx.beginPath();
  ctx.arc(cx, pos.y + 67, 6 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // ── Head ────────────────────────────────────────────────────────
  const headGrad = ctx.createLinearGradient(cx, pos.y, cx, pos.y + 35);
  headGrad.addColorStop(0, "#fb7185");
  headGrad.addColorStop(0.4, "#ef4444");
  headGrad.addColorStop(1, "#991b1b");
  ctx.fillStyle = headGrad;

  ctx.beginPath();
  ctx.moveTo(cx - 18, pos.y + 20);
  ctx.lineTo(cx - 12, pos.y + 2);
  ctx.lineTo(cx, pos.y - 8);
  ctx.lineTo(cx + 12, pos.y + 2);
  ctx.lineTo(cx + 18, pos.y + 20);
  ctx.lineTo(cx + 14, pos.y + 38);
  ctx.lineTo(cx - 14, pos.y + 38);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 2;
  ctx.stroke();

  // eyes
  ctx.fillStyle = "#f59e0b";
  ctx.shadowColor = "#f97316";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(cx - 6, pos.y + 18, 3, 0, Math.PI * 2);
  ctx.arc(cx + 6, pos.y + 18, 3, 0, Math.PI * 2);
  ctx.fill();

  // horn / antenna bits
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 10, pos.y + 2);
  ctx.lineTo(cx - 22, pos.y - 12);
  ctx.moveTo(cx + 10, pos.y + 2);
  ctx.lineTo(cx + 22, pos.y - 12);
  ctx.stroke();

  // ── Walking legs ─────────────────────────────────────────────────
for (const side of [-1, 1]) {
  // Opposite legs move opposite each other
  const phaseOffset = side === -1 ? 0 : Math.PI;

  const step = isWalking
    ? Math.sin(walkTime + phaseOffset)
    : 0;

  const lift = isWalking
    ? Math.max(0, Math.sin(walkTime + phaseOffset)) * 7
    : 0;

  const hipX = cx + side * 13;
  const hipY = pos.y + 108;

  const kneeX =
    cx +
    side * (22 + step * 6);

  const kneeY =
    pos.y + 132 - lift * 0.45;

  const footX =
    cx +
    side * (38 + step * 10);

  const footY =
    pos.y + 154 - lift;

  // upper leg
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.stroke();

  // lower leg
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 7;

  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();

  // knee joint
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(kneeX, kneeY, 6, 0, Math.PI * 2);
  ctx.fill();

  // foot / claw
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 8;

  ctx.beginPath();
  ctx.moveTo(footX - side * 2, footY);
  ctx.lineTo(
    footX + side * 18,
    footY + 2
  );
  ctx.stroke();
 }

  // ── Extra crab legs / side limbs ─────────────────────────────────
for (const side of [-1, 1]) {
  for (let i = 0; i < 2; i++) {
    const phaseOffset =
      side === -1
        ? i * Math.PI
        : Math.PI + i * Math.PI;

    const step = isWalking
      ? Math.sin(walkTime + phaseOffset)
      : 0;

    const sy = pos.y + 70 + i * 21;

    const jointX =
      cx + side * (44 + i * 5);

    const jointY =
      sy + 9 - Math.abs(step) * 3;

    const footX =
      cx +
      side * (64 + i * 10 + step * 8);

    const footY =
      sy + 24 - Math.max(0, step) * 5;

    // inner segment
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(
      cx + side * 27,
      sy
    );
    ctx.lineTo(
      jointX,
      jointY
    );
    ctx.stroke();

    // outer segment
    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(
      jointX,
      jointY
    );
    ctx.lineTo(
      footX,
      footY
    );
    ctx.stroke();

    // little pointed foot
    ctx.strokeStyle = "#5f1717";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(
      footX + side * 9,
      footY + 4
    );
    ctx.stroke();
  }
}

  // ── Arms and claws ──────────────────────────────────────────────
  const clawSnap = boss.phase >= 1 ? Math.sin(frame * 0.24) * 5 : Math.sin(frame * 0.14) * 3;

  for (const side of [-1, 1]) {
    // upper arm
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx + side * 26, pos.y + 56);
    ctx.lineTo(cx + side * 54, pos.y + 68);
    ctx.lineTo(cx + side * 74, pos.y + 86);
    ctx.stroke();

    // forearm
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx + side * 74, pos.y + 86);
    ctx.lineTo(cx + side * 92, pos.y + 88);
    ctx.stroke();

    // claw base
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.ellipse(cx + side * 106, pos.y + 88, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // claw upper
    ctx.beginPath();
    ctx.moveTo(cx + side * 102, pos.y + 82);
    ctx.lineTo(cx + side * (126 + clawSnap), pos.y + 66);
    ctx.lineTo(cx + side * 117, pos.y + 88);
    ctx.closePath();
    ctx.fill();

    // claw lower
    ctx.beginPath();
    ctx.moveTo(cx + side * 102, pos.y + 95);
    ctx.lineTo(cx + side * (126 + clawSnap), pos.y + 108);
    ctx.lineTo(cx + side * 118, pos.y + 88);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#7f1d1d";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // ── Polearm / weapon — held in Clawdian's LEFT claw ────────────
  // Anchor the grip directly to the center of the left claw.
  const weaponClawX = cx - 106;
  const weaponClawY = pos.y + 88;

  ctx.save();
  ctx.translate(weaponClawX, weaponClawY);

  // Point the weapon outward and upward from the claw.
  ctx.rotate(-2.18);

  // Shaft passes through the claw so it looks physically held.
  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(104, 0);
  ctx.stroke();

  // Metal collar near the blade.
  ctx.fillStyle = "#64748b";
  ctx.fillRect(88, -6, 14, 12);

  // Main blade.
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.moveTo(100, 0);
  ctx.lineTo(124, -13);
  ctx.lineTo(136, 0);
  ctx.lineTo(124, 13);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Red hooked blade.
  ctx.strokeStyle = "#b91c1c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(116, -8, 15, Math.PI * 0.2, Math.PI * 1.12, true);
  ctx.stroke();

  // Grip wrap where the claw closes around the shaft.
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-4, -3);
  ctx.lineTo(5, 3);
  ctx.stroke();

  ctx.restore();

  // Draw claw fingers over the shaft so the weapon visibly sits in the claw.
  ctx.save();
  ctx.strokeStyle = "#991b1b";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(weaponClawX - 7, weaponClawY - 8);
  ctx.lineTo(weaponClawX + 4, weaponClawY - 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(weaponClawX - 7, weaponClawY + 8);
  ctx.lineTo(weaponClawX + 4, weaponClawY + 2);
  ctx.stroke();

  ctx.restore();

  // ── Phase 2 aura ────────────────────────────────────────────────
  if (boss.phase >= 1) {
    ctx.save();
    ctx.globalAlpha = 0.22 + Math.sin(frame * 0.11) * 0.05;
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#fb7185";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 58 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export const clawdian: BossDefinition = {
  id: "clawdian",
  name: "Clawdian",
  subtitle: "Warden of The Sky Temple",
  lore: "A ruthless crustacean guardian that patrols the Sky Palace interior. " + "Its shell is like armor, and its claws strike with crushing force.",
  introText: "You enter the temple of Acropolis, Suddenly, a voice calls out: You passed the gate. You will go no farther.",
  maxHp: 2280,
  w: 132,
  h: 162,

  bgGradient: ["#9ec7e8", "#334155"],
  arena: "sky_palace_interior",

  phases: [
    {
      hpThreshold: 1,
      color: "#dc2626",
      glowColor: "#f97316",
      speed: 1.6,
      attacks: [
        {
          name: "clawSlam",
          duration: 28,
          cooldown: 60,
          lastUsed: -9999,
          execute(boss, player, projectiles) {
            anchorStrike(boss, player, projectiles, 18);
          },
        },
        {
          name: "wardenJavelin",
          duration: 40,
          cooldown: 95,
          lastUsed: -9999,
          execute(boss, player, projectiles) {
            aim(
              boss.pos.x + boss.def.w / 2 - 20,
              boss.pos.y + 45,
              player,
              6.5,
              14,
              "#2563eb",
              8,
              "normal",
              projectiles
            );
          },
        },
        {
          name: "clawBurst",
          duration: 46,
          cooldown: 120,
          lastUsed: -9999,
          execute(boss, _player, projectiles, frame) {
            radial(
              boss.pos.x + boss.def.w / 2,
              boss.pos.y + boss.def.h / 2,
              8,
              4.8,
              12,
              "#ef4444",
              8,
              "slash",
              projectiles,
              frame * 0.02
            );
          },
        },
      ],
    },

    {
      hpThreshold: 0.5,
      color: "#fb7185",
      glowColor: "#fde68a",
      speed: 2.0,
      attacks: [
        {
          name: "heavyClawSlam",
          duration: 26,
          cooldown: 45,
          lastUsed: -9999,
          execute(boss, player, projectiles) {
            anchorStrike(boss, player, projectiles, 24);
          },
        },
        {
          name: "tripleJavelin",
          duration: 48,
          cooldown: 90,
          lastUsed: -9999,
          execute(boss, player, projectiles) {
            const bx = boss.pos.x + boss.def.w / 2 - 20;
            const by = boss.pos.y + 45;

            aim(bx, by, player, 7.2, 14, "#2563eb", 8, "normal", projectiles);

            projectiles.push({
              id: pid(),
              pos: { x: bx, y: by },
              vel: { x: 6.6, y: -1.2 },
              radius: 8,
              damage: 12,
              color: "#60a5fa",
              fromBoss: true,
              life: 110,
              type: "normal",
            });

            projectiles.push({
              id: pid(),
              pos: { x: bx, y: by },
              vel: { x: 6.6, y: 1.2 },
              radius: 8,
              damage: 12,
              color: "#60a5fa",
              fromBoss: true,
              life: 110,
              type: "normal",
            });
          },
        },
        {
          name: "rageBurst",
          duration: 52,
          cooldown: 110,
          lastUsed: -9999,
          execute(boss, _player, projectiles, frame) {
            radial(
              boss.pos.x + boss.def.w / 2,
              boss.pos.y + boss.def.h / 2,
              12,
              5.8,
              14,
              "#fb7185",
              9,
              "slash",
              projectiles,
              frame * 0.03
            );
          },
        },
      ],
    },
  ],

  drawBoss: drawClawdian,
};

// ═════════════════════════════════════════════════════════════════════════════
// THE OBLITERATOR — ANCIENT ENGINE OF RUIN
// ═════════════════════════════════════════════════════════════════════════════

function drawObliterator(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];

  const cx = pos.x + def.w / 2;

  const pulse =
    0.82 + Math.sin(frame * 0.08) * 0.18;

    const hoverOffset =
  Math.sin(frame * 0.06) * 4;

  const step = 0;

  ctx.save();
  ctx.translate(0, hoverOffset);

  // ── Green energy aura ────────────────────────────────────────────
  const aura = ctx.createRadialGradient(
    cx,
    pos.y + 82,
    20,
    cx,
    pos.y + 82,
    120
  );

  aura.addColorStop(
    0,
    `rgba(163,230,53,${0.18 * pulse})`
  );

  aura.addColorStop(
    0.55,
    `rgba(34,197,94,${0.08 * pulse})`
  );

  aura.addColorStop(
    1,
    "rgba(20,83,45,0)"
  );

  ctx.fillStyle = aura;

  ctx.beginPath();
  ctx.arc(
    cx,
    pos.y + 82,
    120,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // ── LEFT AND RIGHT BODY HALVES ───────────────────────────────────
  for (const side of [-1, 1]) {
    const halfX =
      cx + side * 55;

    ctx.save();

    ctx.translate(
      0,
      side * step * 0.2
    );

    // Large upper block
    const shoulder =
      ctx.createLinearGradient(
        halfX - 45,
        pos.y,
        halfX + 45,
        pos.y + 80
      );

    shoulder.addColorStop(
      0,
      "#173d31"
    );

    shoulder.addColorStop(
      0.35,
      "#335a3b"
    );

    shoulder.addColorStop(
      0.65,
      "#a19860"
    );

    shoulder.addColorStop(
      1,
      "#334a34"
    );

    ctx.fillStyle = shoulder;

    ctx.strokeStyle = "#0d2c23";
    ctx.lineWidth = 6;

    ctx.beginPath();

    ctx.roundRect(
      halfX - 43,
      pos.y + 4,
      86,
      76,
      8
    );

    ctx.fill();
    ctx.stroke();

    // Sandstone panel
    ctx.fillStyle = "#aaa06c";

    ctx.strokeStyle = "#58603b";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.roundRect(
      halfX - 31,
      pos.y + 18,
      62,
      42,
      5
    );

    ctx.fill();
    ctx.stroke();

    // Carved design
    ctx.strokeStyle = "#6f7148";
    ctx.lineWidth = 5;

    ctx.beginPath();

    ctx.moveTo(
      halfX - 22,
      pos.y + 43
    );

    ctx.quadraticCurveTo(
      halfX,
      pos.y + 20,
      halfX + 24,
      pos.y + 37
    );

    ctx.stroke();

    // Middle body slab
    const tower =
      ctx.createLinearGradient(
        halfX - 36,
        pos.y + 72,
        halfX + 36,
        pos.y + 157
      );

    tower.addColorStop(
      0,
      "#1f4b38"
    );

    tower.addColorStop(
      0.35,
      "#8e895b"
    );

    tower.addColorStop(
      0.7,
      "#aaa06d"
    );

    tower.addColorStop(
      1,
      "#214533"
    );

    ctx.fillStyle = tower;

    ctx.strokeStyle = "#103329";
    ctx.lineWidth = 6;

    ctx.beginPath();

    ctx.roundRect(
      halfX - 38,
      pos.y + 70,
      76,
      91,
      6
    );

    ctx.fill();
    ctx.stroke();

    // Inner panel
    ctx.fillStyle = "#b0a874";

    ctx.fillRect(
      halfX - 24,
      pos.y + 91,
      48,
      48
    );

    ctx.strokeStyle = "#77754d";
    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.moveTo(
      halfX - 18,
      pos.y + 105
    );

    ctx.lineTo(
      halfX + 15,
      pos.y + 105
    );

    ctx.lineTo(
      halfX - 6,
      pos.y + 126
    );

    ctx.lineTo(
      halfX + 18,
      pos.y + 126
    );

    ctx.stroke();

   // Outer floating arm
const armX = cx + side * 108;
const armYOffset = Math.sin(frame * 0.08 + side) * 4;

ctx.fillStyle = "#214b38";
ctx.strokeStyle = "#0b2b22";
ctx.lineWidth = 5;

ctx.beginPath();
ctx.roundRect(
  armX - 17,
  pos.y + 62 + armYOffset,
  34,
  118,
  7
);
ctx.fill();
ctx.stroke();

// Upper arm panel
ctx.fillStyle = "#9b9563";
ctx.fillRect(
  armX - 10,
  pos.y + 80 + armYOffset,
  20,
  34
);

// Large hand / fist
 ctx.fillStyle = "#355e3e";
 ctx.strokeStyle = "#0b2b22";
 ctx.lineWidth = 5;

 ctx.beginPath();
 ctx.roundRect(
  armX - 26,
  pos.y + 154 + armYOffset,
  52,
  38,
  6
);
 ctx.fill();
 ctx.stroke();

 // Knuckle blocks
 ctx.fillStyle = "#173d31";
 for (let k = -1; k <= 1; k++) {
  ctx.beginPath();
  ctx.roundRect(
    armX - 18 + k * 12,
    pos.y + 162 + armYOffset,
    10,
    12,
    3
  );
  ctx.fill();
}

    // Green piping
    ctx.strokeStyle = "#4d7c45";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(
      halfX - 32,
      pos.y + 11
    );

    ctx.lineTo(
      halfX - 32,
      pos.y + 151
    );

    ctx.stroke();

    ctx.restore();
  }

  // ── CENTRAL CHEST ────────────────────────────────────────────────
  ctx.fillStyle = "#173a2d";

  ctx.strokeStyle = "#09271e";
  ctx.lineWidth = 6;

  ctx.beginPath();

  ctx.roundRect(
    cx - 48,
    pos.y + 66,
    96,
    47,
    7
  );

  ctx.fill();
  ctx.stroke();

  // Inner machinery
  ctx.strokeStyle = "#55704b";
  ctx.lineWidth = 4;

  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();

    ctx.moveTo(
      cx + i * 15,
      pos.y + 71
    );

    ctx.lineTo(
      cx + i * 12,
      pos.y + 104
    );

    ctx.stroke();
  }

  // ── GLOWING CORE ────────────────────────────────────────────────
  ctx.save();

  ctx.shadowColor =
    phase.glowColor;

  ctx.shadowBlur =
    boss.phase >= 1
      ? 32
      : 22;

  const core =
    ctx.createRadialGradient(
      cx,
      pos.y + 88,
      2,
      cx,
      pos.y + 88,
      29
    );

  core.addColorStop(
    0,
    "#e7ff9b"
  );

  core.addColorStop(
    0.28,
    phase.glowColor
  );

  core.addColorStop(
    0.72,
    "#65a30d"
  );

  core.addColorStop(
    1,
    "#173a2d"
  );

  ctx.fillStyle = core;

  ctx.beginPath();

  ctx.roundRect(
    cx - 24,
    pos.y + 66,
    48,
    49,
    8
  );

  ctx.fill();

  // Vertical energy eye
  ctx.fillStyle = "#d9f99d";

  ctx.fillRect(
    cx - 5,
    pos.y + 74,
    10,
    34
  );

  ctx.fillStyle = "#365314";

  ctx.fillRect(
    cx - 2,
    pos.y + 78,
    4,
    26
  );

  ctx.restore();

  // ── LOWER FLOATING PIECE ─────────────────────────────────────────
  ctx.save();

  const hover =
    Math.sin(frame * 0.07) * 3;

  ctx.translate(
    0,
    hover
  );

  ctx.fillStyle = "#1c4935";

  ctx.strokeStyle = "#0b2c21";
  ctx.lineWidth = 5;

  ctx.beginPath();

  ctx.roundRect(
    cx - 48,
    pos.y + 166,
    96,
    15,
    4
  );

  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#9a945f";

  ctx.fillRect(
    cx - 27,
    pos.y + 170,
    54,
    7
  );

  ctx.restore();

  // ── PHASE 2 ENERGY SPARKS ────────────────────────────────────────
  if (boss.phase >= 1) {
    for (let i = 0; i < 8; i++) {
      const angle =
        frame * 0.055 +
        i * (
          Math.PI * 2 / 8
        );

      const radius =
        30 + (i % 3) * 8;

      ctx.fillStyle =
        i % 2 === 0
          ? "#d9f99d"
          : "#84cc16";

      ctx.globalAlpha = 0.45;

      ctx.beginPath();

      ctx.arc(
        cx +
          Math.cos(angle) *
            radius,

        pos.y +
          90 +
          Math.sin(angle) *
            radius *
            0.65,

        2.5,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }
  }

  ctx.restore();

  // ── RUIN DROP WARNING ────────────────────────────────────────────────────
  // For the first 1.5 seconds, show exactly where the falling ruins will land.
  if (
    boss.currentAttack === "ruinDrop" &&
    boss.attackTimer < 90
  ) {
    const targetX =
      (boss.state.ruinDropTargetX as number | undefined) ??
      CANVAS_W / 2;

    const warningProgress = Math.max(
      0,
      Math.min(1, boss.attackTimer / 90)
    );

    const warningPulse =
      0.7 + Math.sin(frame * 0.25) * 0.3;

    ctx.save();

    // Filled danger zone.
    ctx.globalAlpha =
      0.16 + warningProgress * 0.24;

    ctx.fillStyle = "#bef264";

    ctx.beginPath();
    ctx.ellipse(
      targetX,
      FLOOR_Y - 5,
      112,
      19,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Bright shrinking ring.
    ctx.globalAlpha =
      0.55 + warningPulse * 0.35;

    ctx.strokeStyle = "#ecfccb";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#84cc16";
    ctx.shadowBlur = 12 + warningPulse * 10;

    ctx.beginPath();
    ctx.ellipse(
      targetX,
      FLOOR_Y - 5,
      138 - warningProgress * 26,
      25 - warningProgress * 6,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // Crosshair.
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(targetX - 28, FLOOR_Y - 5);
    ctx.lineTo(targetX + 28, FLOOR_Y - 5);
    ctx.moveTo(targetX, FLOOR_Y - 33);
    ctx.lineTo(targetX, FLOOR_Y + 23);
    ctx.stroke();

    // Warning label.
    ctx.globalAlpha = 1;
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ecfccb";
    ctx.shadowColor = "#84cc16";
    ctx.shadowBlur = 8;

    ctx.fillText(
      "RUIN DROP",
      targetX,
      FLOOR_Y - 43
    );

    ctx.restore();
  }
}

export const obliterator: BossDefinition = {
  id: "obliterator",
  name: "The Obliterator",
  subtitle: "Ancient Engine of Ruin",
  lore: "A colossal temple-machine awakened beneath the oldest sanctuary. Its twin stone frames protect a living annihilation core built to erase anything that enters its hall.",
  introText: "You enter the temple of Oblivion. The ground shakes, and the ancient machine awakens.",
  maxHp: 3300,
  w: 190,
  h: 184,
  bgGradient: [
    "#4b5735", "#101a14", ],
  arena: "obliterator_temple",
  phases: [
    // ── PHASE 1 ────────────────────────────────────────────────────
    {
      hpThreshold: 1,
      color: "#315b3d",
      glowColor: "#a3e635",
      speed: 0.8,
      attacks: [
        {
          name: "coreBeam",
          duration: 44,
          cooldown: 82,
          lastUsed: -9999,
          execute(
            boss,
            player,
            projectiles
          ) {
            aim(
              boss.pos.x +
                boss.def.w / 2,
              boss.pos.y + 88,
              player,
              8.2,
              18,
              "#a3e635",
              9,
              "laser",
              projectiles
            );
          },
        },
        {
          name: "templePulse",
          duration: 52,
          cooldown: 110,
          lastUsed: -9999,
          execute(
            boss,
            _player,
            projectiles,
            frame
          ) {
            radial(
              boss.pos.x +
                boss.def.w / 2,
              boss.pos.y + 88,
              10,
              4.5,
              12,
              "#84cc16",
              8,
              "normal",
              projectiles,
              frame * 0.025
            );
          },
        },

        {
          name: "ruinDrop",
          duration: 180, // 3 seconds total
          cooldown: 150,
          lastUsed: -9999,

          execute(
            boss,
            player,
            _projectiles
          ) {
            // Lock the warning to the player's position when the move begins.
            boss.state.ruinDropTargetX =
              player.pos.x + player.w / 2;

            // Remember exactly where Obliterator was standing/floating.
            boss.state.ruinDropAnchorX = boss.pos.x;
            boss.state.ruinDropAnchorY = boss.pos.y;

            boss.state.ruinDropFired = false;

            boss.vel.x = 0;
            boss.vel.y = 0;
          },

          tick(
            boss,
            _player,
            projectiles,
            _frame
          ) {
            const timer = boss.attackTimer;

            // Keep Obliterator completely still for all 3 seconds.
            const anchorX =
              (boss.state.ruinDropAnchorX as number | undefined) ??
              boss.pos.x;

            const anchorY =
              (boss.state.ruinDropAnchorY as number | undefined) ??
              boss.pos.y;

            boss.pos.x = anchorX;
            boss.pos.y = anchorY;
            boss.vel.x = 0;
            boss.vel.y = 0;

            const targetX =
              (boss.state.ruinDropTargetX as number | undefined) ??
              CANVAS_W / 2;

            // 90 frames = 1.5 seconds.
            // The warning is visible until this moment, then the ruins fall.
            if (
              timer >= 90 &&
              !boss.state.ruinDropFired
            ) {
              boss.state.ruinDropFired = true;

              // Five chunks centered around the locked warning position.
              for (let i = -2; i <= 2; i++) {
                projectiles.push({
                  id: pid(),

                  pos: {
                    x: Math.max(
                      35,
                      Math.min(
                        CANVAS_W - 35,
                        targetX + i * 56
                      )
                    ),
                    y: -30 - Math.abs(i) * 24,
                  },

                  vel: {
                    x: i * 0.08,
                    y: 6.0 + Math.abs(i) * 0.25,
                  },

                  radius: 13,
                  damage: 16,

                  color:
                    i % 2 === 0
                      ? "#a69f69"
                      : "#355d40",

                  fromBoss: true,
                  life: 120,
                  type: "debris",
                });
              }
            }

            // Clear temporary Ruin Drop state at the end of the 3-second pause.
            if (timer >= 179) {
              boss.state.ruinDropFired = false;
              boss.state.ruinDropTargetX = undefined;
              boss.state.ruinDropAnchorX = undefined;
              boss.state.ruinDropAnchorY = undefined;
            }
          },
        },
      ],
    },

    // ── PHASE 2 ────────────────────────────────────────────────────
    {
      hpThreshold: 0.5,
      color: "#1e5638",
      glowColor: "#d9f99d",
      speed: 1.2,
      attacks: [
        {

          name:
            "annihilationBeam",
          duration: 55,
          cooldown: 68,
          lastUsed: -9999,

          execute(
            boss,
            player,
            projectiles
          ) {
            const bx =
              boss.pos.x +
              boss.def.w / 2;

            const by =
              boss.pos.y + 88;
            aim(
              bx,
              by,
              player,
              10,
              24,
              "#d9f99d",
              11,
              "laser",
              projectiles
            );

            radial(
              bx,
              by,
              6,
              5.5,
              13,
              "#bef264",
              8,
              "laser",
              projectiles,
              Math.PI / 6
            );
          },
        },

        {
          name:
            "templeCollapse",
          duration: 72,
          cooldown: 98,
          lastUsed: -9999,
          execute(
            _boss,
            player,
            projectiles
          ) {
            const center =
              player.pos.x +
              player.w / 2;
            for (
              let i = -5;
              i <= 5;
              i++
            ) {
              const jitter =
                ((i * 31) % 19) -
                9;
              projectiles.push({
                id: pid(),
                pos: {
                  x: Math.max(
                    28,
                    Math.min(
                      CANVAS_W - 28,
                      center +
                        i * 52 +
                        jitter
                    )
                  ),

                  y:
                    -24 -
                    (
                      Math.abs(i) %
                      3
                    ) *
                      32,
                },

                vel: {
                  x: i * 0.08,

                  y:
                    6.8 +
                    (
                      Math.abs(i) %
                      3
                    ) *
                      0.45,
                },

                radius: 13,
                damage: 18,
                color:
                  i % 2 === 0
                    ? "#a69f69"
                    : "#355d40",
                fromBoss: true,
                life: 110,
                type: "debris",
              });
            }
          },
        },

        {
          name:
            "obliterationNova",
          duration: 64,
          cooldown: 105,
          lastUsed: -9999,
          execute(
            boss,
            _player,
            projectiles,
            frame
          ) {
            radial(
              boss.pos.x +
                boss.def.w / 2,

              boss.pos.y + 88,
              18,
              5.9,
              15,
              "#a3e635",
              9,
              "laser",
              projectiles,
              frame * 0.04
            );
          },
        },
      ],
    },
  ],

  drawBoss: drawObliterator,
};

export const NEW_BOSSES = { maledictus, scylla, vharos, templeGolem, clawdian, obliterator };