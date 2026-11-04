import { BossDefinition, BossState, Player, Projectile } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y } from "./constants";

let _id = 9000;
function pid() { return _id++; }

function aim(bx: number, by: number, player: Player, spd: number, dmg: number, color: string, r: number, type: Projectile["type"], projs: Projectile[]) {
  const dx = (player.pos.x + 14) - bx, dy = (player.pos.y + 28) - by;
  const dist = Math.hypot(dx, dy) || 1;
  projs.push({ id: pid(), pos: { x: bx, y: by }, vel: { x: (dx/dist)*spd, y: (dy/dist)*spd }, radius: r, damage: dmg, color, fromBoss: true, life: 220, type });
}
function burst(bx: number, by: number, count: number, spd: number, dmg: number, color: string, r: number, type: Projectile["type"], projs: Projectile[], offset = 0) {
  for (let i = 0; i < count; i++) {
    const a = (i/count)*Math.PI*2 + offset;
    projs.push({ id: pid(), pos: { x: bx, y: by }, vel: { x: Math.cos(a)*spd, y: Math.sin(a)*spd }, radius: r, damage: dmg, color, fromBoss: true, life: 190, type });
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. CERBERUS, GUARDIAN OF HELL
// ═════════════════════════════════════════════════════════════════════════════

const cerberusDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 20;

  const cx = pos.x + def.w / 2;

  // Body
  const bg = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  bg.addColorStop(0, "#450a0a"); bg.addColorStop(0.5, "#7f1d1d"); bg.addColorStop(1, "#1a0000");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(pos.x + 14, pos.y + 38, def.w - 28, def.h - 42, 12); ctx.fill();

  // Legs
  ctx.fillStyle = "#7f1d1d";
  for (let i = 0; i < 4; i++) {
    const lx = pos.x + 14 + (i % 2 === 0 ? 0 : def.w - 50) + (i > 1 ? 14 : 0);
    ctx.fillRect(lx, pos.y + def.h - 26, 12, 24 + Math.abs(Math.sin(frame * 0.12 + i)) * 4);
  }

  // Neck connections to three heads
  const heads = [
    { x: cx - 34, y: pos.y + 8 },
    { x: cx,      y: pos.y - 12 },
    { x: cx + 34, y: pos.y + 8 },
  ];
  ctx.strokeStyle = "#5a0a0a"; ctx.lineWidth = 10;
  for (const h of heads) {
    ctx.beginPath(); ctx.moveTo(cx, pos.y + 38); ctx.lineTo(h.x, h.y + 18); ctx.stroke();
  }

  // Three heads
  for (let hi = 0; hi < 3; hi++) {
    const h = heads[hi];
    const hg = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, 19);
    hg.addColorStop(0, "#991b1b"); hg.addColorStop(1, "#450a0a");
    ctx.fillStyle = hg; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.ellipse(h.x, h.y, 18, 16, 0, 0, Math.PI * 2); ctx.fill();

    // Ears
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath(); ctx.moveTo(h.x - 13, h.y - 8); ctx.lineTo(h.x - 20, h.y - 24); ctx.lineTo(h.x - 6, h.y - 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(h.x + 13, h.y - 8); ctx.lineTo(h.x + 20, h.y - 24); ctx.lineTo(h.x + 6, h.y - 10); ctx.closePath(); ctx.fill();

    // Eyes
    ctx.fillStyle = "#fca5a5"; ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(h.x - 6, h.y - 2, 5, 4, 0, 0, Math.PI * 2); ctx.ellipse(h.x + 6, h.y - 2, 5, 4, 0, 0, Math.PI * 2); ctx.fill();

    // Snout
    ctx.fillStyle = "#991b1b"; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.ellipse(h.x, h.y + 7, 10, 6, 0, 0, Math.PI * 2); ctx.fill();

    // Fangs
    ctx.fillStyle = "#fef2f2";
    ctx.beginPath(); ctx.moveTo(h.x - 5, h.y + 8); ctx.lineTo(h.x - 3, h.y + 17); ctx.lineTo(h.x - 1, h.y + 8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(h.x + 1, h.y + 8); ctx.lineTo(h.x + 3, h.y + 17); ctx.lineTo(h.x + 5, h.y + 8); ctx.closePath(); ctx.fill();

    // Chain collar
    ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3; ctx.setLineDash([3,2]);
    ctx.beginPath(); ctx.arc(h.x, h.y + 10, 16, -Math.PI * 0.2, Math.PI * 1.2); ctx.stroke();
    ctx.setLineDash([]);

    // Chain hanging (windup warning shaking)
    const slamPhase = boss.state.cerberusSlamPhase as string | null;
    const chainSwing = slamPhase === "windup" ? Math.sin(frame * 0.6) * 8 : Math.sin(frame * 0.04 + hi) * 3;
    ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let j = 0; j < 5; j++) {
      ctx.lineTo(h.x + chainSwing * j * 0.3, h.y + 18 + j * 8);
    }
    ctx.stroke();
  }

  // Phase 2 glow pulse
  ctx.globalAlpha = 0.15 + Math.sin(frame * 0.09) * 0.08;
  ctx.fillStyle = phase.glowColor; ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 35;
  ctx.beginPath(); ctx.ellipse(cx, pos.y + def.h * 0.5, def.w * 0.55, def.h * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

export const cerberus: BossDefinition = {
  id: "cerberus",
  name: "Cerberus",
  subtitle: "Guardian of Hell",
  lore: "The three-headed hound bound to the gates of the underworld. Its bark alone can shatter bone. Those who meet its eyes are already damned.",
  introText:"The Ground shakes, And the three-headed hound comes rushing through the gates.",
  maxHp: 1800,
  w: 110, h: 90,
  bgGradient: ["#1a0000", "#0d0000"],
  arena: "hell_gate",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#991b1b", glowColor: "#ef4444",
      speed: 2.2,
      attacks: [
        {
          name: "barkBlast",
          duration: 80, cooldown: 95, lastUsed: -9999,
          execute(boss, player, projs) {
            const bx = boss.pos.x + boss.def.w/2, by = boss.pos.y + 20;
            for (let i = 0; i < 5; i++) {
              const spread = (i - 2) * 0.28;
              const dx = (player.pos.x + 14) - bx, dy = (player.pos.y + 28) - by;
              const dist = Math.hypot(dx, dy) || 1;
              const vx = (dx/dist)*8 + Math.sin(spread)*4, vy = (dy/dist)*8;
              projs.push({ id: pid(), pos: { x: bx, y: by }, vel: { x: vx, y: vy }, radius: 8, damage: 8, color: "#f97316", fromBoss: true, life: 180, type: "fire" });
            }
          },
        },
        {
          name: "chainSwipe",
          duration: 60, cooldown: 155, lastUsed: -9999,
          execute(boss, _p, projs) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + 30, 8, 6, 7, "#b45309", 8, "normal", projs);
          },
        },
        {
          name: "headLunge",
          duration: 50, cooldown: 135, lastUsed: -9999,
          execute(boss, player, projs) {
            aim(boss.pos.x + boss.def.w/2, boss.pos.y + 20, player, 10, 10, "#fca5a5", 9, "fire", projs);
            aim(boss.pos.x + boss.def.w/2 - 30, boss.pos.y + 10, player, 8, 8, "#f87171", 8, "fire", projs);
            aim(boss.pos.x + boss.def.w/2 + 30, boss.pos.y + 10, player, 8, 8, "#f87171", 8, "fire", projs);
          },
        },
      ],
    },
    {
      hpThreshold: 0.5,
      color: "#7f1d1d", glowColor: "#fca5a5",
      speed: 2.8,
      attacks: [
        {
          name: "barkBlast",
          duration: 70, cooldown: 85, lastUsed: -9999,
          execute(boss, player, projs) {
            const bx = boss.pos.x + boss.def.w/2, by = boss.pos.y + 20;
            for (let i = 0; i < 6; i++) {
              const spread = (i - 3) * 0.22;
              const dx = (player.pos.x + 14) - bx, dy = (player.pos.y + 28) - by;
              const dist = Math.hypot(dx, dy) || 1;
              projs.push({ id: pid(), pos: { x: bx, y: by }, vel: { x: (dx/dist)*8 + Math.sin(spread)*2.5, y: (dy/dist)*8 }, radius: 8, damage: 9, color: "#f97316", fromBoss: true, life: 180, type: "fire" });
            }
          },
        },
        {
          name: "chainSwipe",
          duration: 60, cooldown: 125, lastUsed: -9999,
          execute(boss, _p, projs) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + 30, 10, 7, 8, "#b45309", 9, "normal", projs);
          },
        },
        {
          name: "headLunge",
          duration: 50, cooldown: 115, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 3; i++) {
              aim(boss.pos.x + boss.def.w/2 + (i-1)*30, boss.pos.y + 10 + (i===1?-20:0), player, 9 + i, 9, "#fca5a5", 8, "fire", projs);
            }
          },
        },
        // ── HELLSTOMP: phase 2 signature slam ──────────────────────────────────
        {
          name: "hellStomp",
          duration: 600, cooldown: 760, lastUsed: -9999,
          execute(boss, player) {
            boss.state.cerberusSlamSide = player.pos.x < CANVAS_W / 2 ? "right" : "left";
            boss.state.cerberusSlamPhase = "moving";
            boss.state.cerberusSlamTimer = 0;
            boss.vel.y = 0;
          },
          tick(boss, _player, projs) {
            boss.state.cerberusSlamTimer = ((boss.state.cerberusSlamTimer as number) ?? 0) + 1;
            const t = boss.state.cerberusSlamTimer as number;
            const side = boss.state.cerberusSlamSide as string;

            if (boss.state.cerberusSlamPhase === "moving") {
              const targetX = side === "left" ? 20 : CANVAS_W - boss.def.w - 20;
              const dx = targetX - boss.pos.x;
              boss.pos.x += Math.sign(dx) * Math.min(Math.abs(dx), 11);
              boss.pos.y = FLOOR_Y - boss.def.h;
              if (Math.abs(dx) < 14) { boss.state.cerberusSlamPhase = "windup"; boss.state.cerberusSlamTimer = 0; }

            } else if (boss.state.cerberusSlamPhase === "windup") {
              // 4 seconds of threatening shake
              boss.pos.x += Math.sin(t * 0.55) * 3;
              boss.pos.y = FLOOR_Y - boss.def.h + Math.abs(Math.sin(t * 0.35)) * 5;
              if (t >= 240) {
                boss.state.cerberusSlamPhase = "jumping";
                boss.state.cerberusSlamTimer = 0;
                boss.vel.y = -15;
              }

            } else if (boss.state.cerberusSlamPhase === "jumping") {
              boss.vel.y += 0.65;
              boss.pos.y += boss.vel.y;
              const targetCX = CANVAS_W / 2 - boss.def.w / 2;
              boss.pos.x += Math.sign(targetCX - boss.pos.x) * Math.min(Math.abs(targetCX - boss.pos.x), 8);
              if (boss.pos.y + boss.def.h >= FLOOR_Y) {
                boss.pos.y = FLOOR_Y - boss.def.h; boss.vel.y = 0;
                boss.state.cerberusSlamPhase = "landed"; boss.state.cerberusSlamTimer = 0;
                // Spawn a smaller, more forgiving debris shower
                for (let i = 0; i < 8; i++) {
                  projs.push({
                    id: pid(),
                    pos: { x: 40 + Math.random() * (CANVAS_W - 80), y: -40 - Math.random() * 80 },
                    vel: { x: (Math.random() - 0.5) * 2.5, y: 7 + Math.random() * 5 },
                    radius: 10, damage: 18, color: "#92400e",
                    fromBoss: true, life: 320, type: "debris",
                  });
                }
              }

            } else if (boss.state.cerberusSlamPhase === "landed") {
              if (t >= 70) {
                boss.state.cerberusSlamPhase = null;
                boss.currentAttack = null;
                boss.attackTimer = 0;
                boss.actionTimer = 70;
              }
            }
          },
        },
      ],
    },
  ],
  drawBoss: cerberusDraw,
};

// ═════════════════════════════════════════════════════════════════════════════
// 2. SATAN, DEMON KING OF HELL
// ═════════════════════════════════════════════════════════════════════════════

const satanDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();
  ctx.shadowColor = phase.glowColor;
  ctx.shadowBlur = 24;

  const cx = pos.x + def.w / 2;
  const pulse = Math.sin(frame * 0.07);

  // Wings (behind body)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    const wingX = cx + side * 10;
    const wg = ctx.createLinearGradient(wingX, pos.y, wingX + side * 70, pos.y + def.h * 0.7);
    wg.addColorStop(0, "#7f1d1d"); wg.addColorStop(1, "rgba(127,29,29,0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(wingX, pos.y + 20);
    ctx.quadraticCurveTo(
      wingX + side * 75, pos.y + 10 + Math.sin(frame * 0.05) * 8,
      wingX + side * (60 + pulse * 8), pos.y + def.h * 0.55
    );
    ctx.quadraticCurveTo(
      wingX + side * 40, pos.y + def.h * 0.65,
      wingX, pos.y + 30
    );
    ctx.closePath();
    ctx.fill();
    // Wing ribs
    ctx.strokeStyle = "#450a0a"; ctx.lineWidth = 1.5;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(wingX, pos.y + 22 + r * 14);
      ctx.quadraticCurveTo(wingX + side * 45, pos.y + 20 + r * 18, wingX + side * (55 + r * 5 + pulse * 5), pos.y + def.h * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Body
  const bg = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y + def.h);
  bg.addColorStop(0, "#450a0a"); bg.addColorStop(0.4, "#991b1b"); bg.addColorStop(1, "#1a0000");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(pos.x + 10, pos.y + 30, def.w - 20, def.h - 35, 10); ctx.fill();

  // Arms
  ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 12; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(pos.x + 18, pos.y + 44); ctx.lineTo(pos.x + 4, pos.y + 72 + Math.sin(frame * 0.06) * 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(pos.x + def.w - 18, pos.y + 44); ctx.lineTo(pos.x + def.w - 4, pos.y + 72 + Math.cos(frame * 0.06) * 5); ctx.stroke();
  // Clawed hands
  ctx.fillStyle = "#991b1b";
  for (const hx of [pos.x + 4, pos.x + def.w - 4]) {
    const hy = pos.y + 72 + Math.sin(frame * 0.06 + (hx > cx ? 1 : 0)) * 5;
    for (let c = 0; c < 3; c++) {
      ctx.beginPath(); ctx.moveTo(hx + (c-1)*5, hy); ctx.lineTo(hx + (c-1)*5 - 2, hy + 10); ctx.lineWidth = 2; ctx.strokeStyle = "#fca5a5"; ctx.stroke();
    }
  }

  // Head
  const hg = ctx.createRadialGradient(cx, pos.y + 16, 0, cx, pos.y + 16, 28);
  hg.addColorStop(0, "#b91c1c"); hg.addColorStop(1, "#450a0a");
  ctx.fillStyle = hg; ctx.shadowBlur = 22; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.ellipse(cx, pos.y + 16, 26, 24, 0, 0, Math.PI * 2); ctx.fill();

  // 2 Horns
  for (const [sx, rx] of [[-1, -18], [1, 18]] as [number, number][]) {
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath();
    ctx.moveTo(cx + rx * 0.6, pos.y - 4);
    ctx.quadraticCurveTo(cx + rx + sx * 12, pos.y - 32, cx + rx + sx * 8, pos.y - 46);
    ctx.quadraticCurveTo(cx + rx + sx * 4, pos.y - 22, cx + rx * 1.3, pos.y - 4);
    ctx.closePath();
    ctx.fill();
  }

  // 3 Eyes: two normal + one in forehead
  const eyePositions: [number, number][] = [[cx - 10, pos.y + 12], [cx + 10, pos.y + 12], [cx, pos.y + 2]];
  for (const [ex, ey] of eyePositions) {
    ctx.fillStyle = "#fef2f2"; ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.ellipse(ex, ey, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7f1d1d";
    ctx.beginPath(); ctx.ellipse(ex, ey, 3, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff0000";
    ctx.beginPath(); ctx.arc(ex, ey, 2, 0, Math.PI * 2); ctx.fill();
  }

  // Mouth
  ctx.fillStyle = "#1a0000"; ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.ellipse(cx, pos.y + 25, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fca5a5";
  for (let f = 0; f < 4; f++) {
    ctx.beginPath();
    ctx.moveTo(cx - 10 + f * 6, pos.y + 22);
    ctx.lineTo(cx - 8 + f * 6, pos.y + 31);
    ctx.lineTo(cx - 6 + f * 6, pos.y + 22);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
};

export const satan: BossDefinition = {
  id: "satan",
  name: "Satan",
  subtitle: "Demon King of Hell",
  lore: "The fallen sovereign who rules the nine circles. His wrath reshapes the infernal landscape. The condemned worship and fear him in equal measure.",
  introText: "The Torches light up the arena. And the demon king stands up from his throne.",
  maxHp: 2100,
  w: 90, h: 110,
  bgGradient: ["#1a0000", "#0d0000"],
  arena: "hell_throne",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#b91c1c", glowColor: "#ef4444",
      speed: 2.3,
      attacks: [
        {
          name: "hellfire",
          duration: 80, cooldown: 95, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 5; i++) aim(boss.pos.x + boss.def.w/2, boss.pos.y + 30, player, 6 + i * 0.25, 9, "#f97316", 9, "fire", projs);
          },
        },
        {
          name: "demonicCleave",
          duration: 60, cooldown: 145, lastUsed: -9999,
          execute(boss, _p, projs) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + 30, 10, 7, 8, "#dc2626", 9, "fire", projs);
          },
        },
        {
          name: "soulHarvest",
          duration: 70, cooldown: 175, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 3; i++) {
              aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 5.5, 10, "#fbbf24", 10, "fire", projs);
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.55,
      color: "#7f1d1d", glowColor: "#fca5a5",
      speed: 3.0,
      attacks: [
        {
          name: "infernoLance",
          duration: 60, cooldown: 85, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 3; i++) aim(boss.pos.x + boss.def.w/2, boss.pos.y + 30, player, 9 + i * 0.5, 10, "#fb923c", 9, "fire", projs);
          },
        },
        {
          name: "demonicNova",
          duration: 70, cooldown: 125, lastUsed: -9999,
          execute(boss, _p, projs) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + 30, 12, 7, 9, "#ef4444", 10, "fire", projs);
          },
        },
        {
          name: "demonWingsBlast",
          duration: 80, cooldown: 170, lastUsed: -9999,
          execute(boss, player, projs) {
            // Wing shockwave: two angled fans
            for (let i = 0; i < 4; i++) {
              const a1 = -0.8 + i * 0.18;
              const a2 = Math.PI + 0.8 - i * 0.18;
              projs.push({ id: pid(), pos: { x: boss.pos.x, y: boss.pos.y + 40 }, vel: { x: Math.cos(a1)*8, y: Math.sin(a1)*8 }, radius: 9, damage: 9, color: "#b91c1c", fromBoss: true, life: 160, type: "fire" });
              projs.push({ id: pid(), pos: { x: boss.pos.x + boss.def.w, y: boss.pos.y + 40 }, vel: { x: Math.cos(a2)*8, y: Math.sin(a2)*8 }, radius: 9, damage: 9, color: "#b91c1c", fromBoss: true, life: 160, type: "fire" });
            }
            aim(boss.pos.x + boss.def.w/2, boss.pos.y + 30, player, 9, 11, "#fbbf24", 11, "fire", projs);
          },
        },
        {
          name: "hellfire",
          duration: 80, cooldown: 100, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 6; i++) aim(boss.pos.x + boss.def.w/2, boss.pos.y + 30, player, 6 + i * 0.35, 10, "#f97316", 9, "fire", projs);
          },
        },
      ],
    },
  ],
  drawBoss: satanDraw,
};

// ═════════════════════════════════════════════════════════════════════════════
// 3. CALAMITAS, LORD OF CHAOS
// ═════════════════════════════════════════════════════════════════════════════

const calamitasDraw = (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];
  ctx.save();

  const cx = pos.x + def.w / 2;
  const cy = pos.y + def.h / 2;
  const mode = (boss.state.calamitasMode as string) ?? "ranged";
  const glowing = !!(boss.state.calamitasGlowing);
  const pulse = Math.sin(frame * 0.08);

  // Outro glow
  if (glowing) {
    ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 60;
    ctx.globalAlpha = 0.4 + Math.abs(pulse) * 0.3;
    ctx.fillStyle = "#dc2626";
    ctx.beginPath(); ctx.ellipse(cx, cy, 50, 55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.shadowColor = phase.glowColor; ctx.shadowBlur = 22;

  // Cloak (outer)
  const cg = ctx.createLinearGradient(pos.x, pos.y, pos.x + def.w, pos.y + def.h);
  cg.addColorStop(0, "#1a0000"); cg.addColorStop(0.4, "#3b0000"); cg.addColorStop(1, "#0a0000");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 2);
  ctx.quadraticCurveTo(pos.x - 10, pos.y + 20, pos.x - 14, pos.y + def.h + 10);
  ctx.quadraticCurveTo(cx, pos.y + def.h - 4, pos.x + def.w + 14, pos.y + def.h + 10);
  ctx.quadraticCurveTo(pos.x + def.w + 10, pos.y + 20, cx, pos.y + 2);
  ctx.closePath(); ctx.fill();

  // Red cloak trim/pattern
  ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 8); ctx.lineTo(pos.x + 2, pos.y + def.h - 10); ctx.moveTo(cx, pos.y + 8); ctx.lineTo(pos.x + def.w - 2, pos.y + def.h - 10);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Hood + face shadow
  ctx.fillStyle = "#0a0000"; ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.ellipse(cx, pos.y + 18, 22, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.ellipse(cx, pos.y + 12, 24, 16, -0.1, 0, Math.PI * 2); ctx.fill();

  // Hood rim
  ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, pos.y + 16, 23, 19, 0, -Math.PI, 0); ctx.stroke();

  // Glowing eyes (two red slits)
  ctx.fillStyle = "#ef4444"; ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.ellipse(cx - 7, pos.y + 16, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 7, pos.y + 16, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  // Hands
  ctx.fillStyle = "#450a0a";
  ctx.beginPath(); ctx.ellipse(pos.x + 12, pos.y + 54 + pulse * 3, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(pos.x + def.w - 12, pos.y + 54 - pulse * 3, 8, 6, 0, 0, Math.PI * 2); ctx.fill();

  if (mode === "melee") {
    // The Chaos Bringer (dark sword with red energy)
    const sAngle = Math.PI * 0.35 + Math.sin(frame * 0.06) * 0.15;
    const sX = pos.x + def.w - 8, sY = pos.y + 50;
    ctx.save();
    ctx.translate(sX, sY); ctx.rotate(sAngle);
    // Blade
    const sg = ctx.createLinearGradient(0, -40, 0, 0);
    sg.addColorStop(0, "#dc2626"); sg.addColorStop(0.5, "#1a0000"); sg.addColorStop(1, "#450a0a");
    ctx.fillStyle = sg; ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(1, -50); ctx.lineTo(-1, -50); ctx.closePath(); ctx.fill();
    // Guard
    ctx.fillStyle = "#7f1d1d"; ctx.beginPath(); ctx.rect(-8, -5, 16, 5); ctx.fill();
    // Handle
    ctx.fillStyle = "#1a0000"; ctx.beginPath(); ctx.roundRect(-4, 0, 8, 18, 2); ctx.fill();
    // Energy sparks on blade
    ctx.globalAlpha = 0.6 + Math.abs(pulse) * 0.3;
    ctx.fillStyle = "#ef4444"; ctx.shadowBlur = 14;
    for (let s = 0; s < 4; s++) {
      const sy2 = -12 - s * 10;
      ctx.beginPath(); ctx.arc(Math.sin(frame * 0.3 + s) * 3, sy2, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  } else {
    // The Necrobloxicon (glowing red spellbook)
    const bX = pos.x + 8, bY = pos.y + 46 + Math.sin(frame * 0.04) * 3;
    ctx.save();
    ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 20;
    ctx.fillStyle = "#1a0000";
    ctx.beginPath(); ctx.roundRect(bX, bY, 22, 28, 3); ctx.fill();
    // Spine
    ctx.fillStyle = "#7f1d1d"; ctx.fillRect(bX, bY, 4, 28);
    // Arcane symbol on cover
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8 + Math.abs(pulse) * 0.2;
    ctx.beginPath(); ctx.arc(bX + 13, bY + 14, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bX + 13, bY + 7); ctx.lineTo(bX + 13, bY + 21); ctx.moveTo(bX + 6, bY + 14); ctx.lineTo(bX + 20, bY + 14); ctx.stroke();
    // Glow pages
    ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 0.5;
    for (let l = 0; l < 5; l++) ctx.strokeRect(bX + 5, bY + 5 + l * 4, 14, 0);
    ctx.restore();
  }

  // Aura
  ctx.globalAlpha = 0.12 + Math.abs(pulse) * 0.06;
  ctx.fillStyle = "#dc2626"; ctx.shadowColor = "#dc2626"; ctx.shadowBlur = 40;
  ctx.beginPath(); ctx.ellipse(cx, cy, def.w * 0.7, def.h * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  // Portal state
  if (boss.state.calamitasPortal) {
    const portal = boss.state.calamitasPortal as { x: number; y: number; radius: number };
    ctx.globalAlpha = 0.9;
    const pg = ctx.createRadialGradient(portal.x, portal.y, 0, portal.x, portal.y, portal.radius);
    pg.addColorStop(0, "#7f1d1d"); pg.addColorStop(0.5, "#dc2626"); pg.addColorStop(1, "rgba(220,38,38,0)");
    ctx.fillStyle = pg; ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(portal.x, portal.y, portal.radius, 0, Math.PI * 2); ctx.fill();
    // Portal ring
    ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 3; ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.arc(portal.x, portal.y, portal.radius, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
};

export const calamitas: BossDefinition = {
  id: "calamitas",
  name: "Calamitas",
  subtitle: "Lord of Chaos",
  lore: "The sovereign of pure entropy. Reality unravels in his presence. He wields the Chaos Bringer and the Necrobloxicon — instruments of universal annihilation.",
  introText:
   "You have reached the end, mortal. Your world will be no more. Let the Chaos, BEGIN!",
  maxHp: 3000,
  w: 62, h: 82,
  bgGradient: ["#0a0000", "#000000"],
  arena: "chaos",
  phases: [
    {
      hpThreshold: 1.0,
      color: "#7f1d1d", glowColor: "#ef4444",
      speed: 1.6,
      attacks: [
        // ── RANGED mode attacks (r_ prefix) ────────────────────────────────
        {
          name: "r_necrobloxiconShot",
          duration: 90, cooldown: 130, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 3; i++) aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 4.8 + i * 0.25, 6, "#dc2626", 8, "fire", projs);
          },
        },
        {
          name: "r_chaosOrbs",
          duration: 70, cooldown: 220, lastUsed: -9999,
          execute(boss, _p, projs) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 5, 3.8, 6, "#b91c1c", 7, "fire", projs);
          },
        },
        // ── MELEE mode attacks (m_ prefix) ─────────────────────────────────
        {
          name: "m_chaosSlash",
          duration: 50, cooldown: 150, lastUsed: -9999,
          execute(boss, player, projs) {
            const dir = player.pos.x > boss.pos.x ? 1 : -1;
            for (let i = 0; i < 3; i++) {
              const a = (i - 2) * 0.35;
              projs.push({ id: pid(), pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 }, vel: { x: Math.cos(a) * dir * 8, y: Math.sin(a) * 3 }, radius: 8, damage: 7, color: "#dc2626", fromBoss: true, life: 100, type: "fire" });
            }
          },
        },
        {
          name: "m_blinkStrike",
          duration: 80, cooldown: 220, lastUsed: -9999,
          execute(boss, player, projs) {
            // Teleport close to player, then burst
            boss.pos.x = Math.max(20, Math.min(CANVAS_W - boss.def.w - 20, player.pos.x - boss.def.w / 2));
            boss.pos.y = Math.max(40, player.pos.y - 40);
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 4, 5.5, 7, "#ef4444", 8, "fire", projs);
          },
        },
      ],
    },
    {
      hpThreshold: 0.58,
      color: "#991b1b", glowColor: "#fca5a5",
      speed: 2.1,
      attacks: [
        {
          name: "r_deathRain",
          duration: 80, cooldown: 135, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 5; i++) aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 5.2 + Math.random() * 0.8, 7, "#dc2626", 7, "fire", projs);
          },
        },
        {
          name: "r_orbStorm",
          duration: 70, cooldown: 200, lastUsed: -9999,
          execute(boss, _p, projs) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 7, 4.8, 7, "#b91c1c", 8, "fire", projs);
          },
        },
        {
          name: "m_voidCleave",
          duration: 60, cooldown: 155, lastUsed: -9999,
          execute(boss, player, projs) {
            const dir = player.pos.x > boss.pos.x ? 1 : -1;
            for (let i = 0; i < 4; i++) {
              const a = (i - 3.5) * 0.28;
              projs.push({ id: pid(), pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 }, vel: { x: Math.cos(a) * dir * 9, y: Math.sin(a) * 3.5 }, radius: 9, damage: 8, color: "#ef4444", fromBoss: true, life: 115, type: "fire" });
            }
          },
        },
        {
          name: "m_chaosSlash",
          duration: 50, cooldown: 145, lastUsed: -9999,
          execute(boss, player, projs) {
            const dir = player.pos.x > boss.pos.x ? 1 : -1;
            for (let i = 0; i < 3; i++) {
              const a = (i - 2.5) * 0.32;
              projs.push({ id: pid(), pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 }, vel: { x: Math.cos(a) * dir * 9, y: Math.sin(a) * 3.5 }, radius: 8, damage: 7, color: "#dc2626", fromBoss: true, life: 110, type: "fire" });
            }
          },
        },
      ],
    },
    {
      hpThreshold: 0.25,
      color: "#450a0a", glowColor: "#fef2f2",
      speed: 2.5,
      attacks: [
        {
          name: "r_chaosBarrage",
          duration: 90, cooldown: 125, lastUsed: -9999,
          execute(boss, player, projs) {
            for (let i = 0; i < 6; i++) aim(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, player, 5.8 + Math.random() * 1.2, 7, "#ef4444", 8, "fire", projs);
          },
        },
        {
          name: "r_spiralDoom",
          duration: 80, cooldown: 180, lastUsed: -9999,
          execute(boss, _p, projs, frame) {
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 8, 5.5, 7, "#dc2626", 8, "fire", projs, frame * 0.12);
          },
        },
        {
          name: "m_apocalypseSlash",
          duration: 70, cooldown: 150, lastUsed: -9999,
          execute(boss, player, projs) {
            const dir = player.pos.x > boss.pos.x ? 1 : -1;
            for (let i = 0; i < 5; i++) {
              const a = (i - 5.5) * 0.28;
              projs.push({ id: pid(), pos: { x: boss.pos.x + boss.def.w/2, y: boss.pos.y + boss.def.h/2 }, vel: { x: Math.cos(a) * dir * 9.5, y: Math.sin(a) * 4 }, radius: 9, damage: 8, color: "#fca5a5", fromBoss: true, life: 120, type: "fire" });
            }
          },
        },
        {
          name: "m_blinkStrike",
          duration: 80, cooldown: 180, lastUsed: -9999,
          execute(boss, player, projs) {
            boss.pos.x = Math.max(20, Math.min(CANVAS_W - boss.def.w - 20, player.pos.x - boss.def.w / 2));
            boss.pos.y = Math.max(40, player.pos.y - 40);
            burst(boss.pos.x + boss.def.w/2, boss.pos.y + boss.def.h/2, 5, 6, 8, "#ef4444", 9, "fire", projs);
          },
        },
      ],
    },
  ],
  drawBoss: calamitasDraw,
};
