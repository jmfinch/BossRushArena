import { BossDefinition } from "./bosses";
import {
  BossState,
  Player,
  Projectile,
} from "./types";
import {
  CANVAS_H,
  CANVAS_W,
} from "./constants";

let nextArceusProjectileId = 950000;
function arceusPid() {
  return nextArceusProjectileId++;
}

type GoldfallShard = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  spin: number;
};

type GoldenEventOrb = {
  x: number;
  y: number;
  angle: number;
  radius: number;
};

function pointToSegmentDistance(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const lenSq = abx * abx + aby * aby || 1;

  const q = Math.max(
    0,
    Math.min(
      1,
      (apx * abx + apy * aby) / lenSq
    )
  );

  const nx = ax + abx * q;
  const ny = ay + aby * q;

  return Math.hypot(
    px - nx,
    py - ny
  );
}

function moveToward(
  boss: BossState,
  targetX: number,
  targetY: number,
  speedX: number,
  speedY: number
) {
  const dx = targetX - boss.pos.x;
  const dy = targetY - boss.pos.y;

  boss.pos.x +=
    Math.sign(dx) *
    Math.min(
      Math.abs(dx),
      speedX
    );

  boss.pos.y +=
    Math.sign(dy) *
    Math.min(
      Math.abs(dy),
      speedY
    );

  boss.vel.x = 0;
  boss.vel.y = 0;
}

function drawGoldenShard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.shadowColor = "#fde047";
  ctx.shadowBlur = 18;

  const g = ctx.createLinearGradient(
    -size,
    -size,
    size,
    size
  );

  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.28, "#fef3c7");
  g.addColorStop(0.62, "#facc15");
  g.addColorStop(1, "#a16207");

  ctx.fillStyle = g;

  // Eight-pointed golden star.
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a =
      -Math.PI / 2 +
      (i / 16) *
      Math.PI * 2;

    const r =
      i % 2 === 0
        ? size
        : size * 0.38;

    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;

    if (i === 0) {
      ctx.moveTo(px, py);
    }
    else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(
    -size * 0.18,
    -size * 0.18,
    Math.max(1.5, size * 0.12),
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

const arceusDraw = (
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) => {
  const { pos, def } = boss;
  const phase = def.phases[boss.phase];

  const cx = pos.x + def.w / 2;
  const cy = pos.y + def.h / 2;
  const hover = Math.sin(frame * 0.05) * 5;

  ctx.save();

  // Pokémon-inspired ARCEUS appearance.
  // White divine body, gold ring around the torso, crown-like head,
  // long front and rear legs, and floating radiant plates around it.

  const bodyGlow = ctx.createRadialGradient(
    cx,
    cy + hover,
    10,
    cx,
    cy + hover,
    145
  );

  bodyGlow.addColorStop(0, 'rgba(255,255,255,0.40)');
  bodyGlow.addColorStop(0.35, boss.phase >= 2 ? 'rgba(250,204,21,0.24)' : 'rgba(255,255,255,0.16)');
  bodyGlow.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = bodyGlow;
  ctx.beginPath();
  ctx.arc(cx, cy + hover, 145, 0, Math.PI * 2);
  ctx.fill();

  // Floating rainbow-like divine tablets in a ring behind ARCEUS.
  const tabletCount = 14;
  for (let i = 0; i < tabletCount; i++) {
    const a = -Math.PI / 2 + (i / tabletCount) * Math.PI * 2 + frame * 0.003;
    const rx = 132;
    const ry = 118;
    const tx = cx + Math.cos(a) * rx;
    const ty = cy + hover + Math.sin(a) * ry - 10;
    const rot = a + Math.PI / 2;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = boss.phase >= 3 ? 18 : 9;

    const tg = ctx.createLinearGradient(0, -20, 0, 20);
    tg.addColorStop(0, '#fffdf8');
    tg.addColorStop(0.16, '#ffe4f2');
    tg.addColorStop(0.32, '#fde68a');
    tg.addColorStop(0.48, '#bbf7d0');
    tg.addColorStop(0.64, '#bfdbfe');
    tg.addColorStop(0.82, '#e9d5ff');
    tg.addColorStop(1, '#fffdf8');

    ctx.fillStyle = tg;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -22);
    ctx.lineTo(13, -22);
    ctx.lineTo(18, 15);
    ctx.lineTo(0, 24);
    ctx.lineTo(-18, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Golden wheel behind the torso.
  ctx.save();
  ctx.translate(cx, cy + hover + 6);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8 + boss.phase * 0.7;
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 18 + boss.phase * 5;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0.18 * Math.PI, 1.82 * Math.PI);
  ctx.stroke();

  // Wheel spikes.
  for (const ang of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
    const sx = Math.cos(ang) * 52;
    const sy = Math.sin(ang) * 52;
    const ox = Math.cos(ang) * 16;
    const oy = Math.sin(ang) * 16;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + ox, sy + oy);
    ctx.stroke();
  }
  ctx.restore();

  // Body colors.
  const whiteGrad = ctx.createLinearGradient(cx, pos.y + 24 + hover, cx, pos.y + def.h + 80 + hover);
  whiteGrad.addColorStop(0, '#fffdf7');
  whiteGrad.addColorStop(0.55, '#f2efe7');
  whiteGrad.addColorStop(1, '#ded7ca');

  ctx.fillStyle = whiteGrad;
  ctx.strokeStyle = '#9f9688';
  ctx.lineWidth = 2.5;

  // Tail / rear extension behind legs.
  ctx.beginPath();
  ctx.moveTo(cx, cy + 18 + hover);
  ctx.quadraticCurveTo(cx - 8, cy + 56 + hover, cx - 5, cy + 104 + hover);
  ctx.quadraticCurveTo(cx, cy + 128 + hover, cx + 5, cy + 104 + hover);
  ctx.quadraticCurveTo(cx + 8, cy + 56 + hover, cx, cy + 18 + hover);
  ctx.fill();
  ctx.stroke();

  // Torso.
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 34 + hover);
  ctx.quadraticCurveTo(cx - 24, pos.y + 38 + hover, cx - 28, pos.y + 78 + hover);
  ctx.quadraticCurveTo(cx - 25, cy + 10 + hover, cx - 10, cy + 28 + hover);
  ctx.lineTo(cx - 7, cy + 52 + hover);
  ctx.quadraticCurveTo(cx, cy + 58 + hover, cx + 7, cy + 52 + hover);
  ctx.lineTo(cx + 10, cy + 28 + hover);
  ctx.quadraticCurveTo(cx + 25, cy + 10 + hover, cx + 28, pos.y + 78 + hover);
  ctx.quadraticCurveTo(cx + 24, pos.y + 38 + hover, cx, pos.y + 34 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brown chest/core plate.
  const coreGrad = ctx.createLinearGradient(cx, pos.y + 48 + hover, cx, cy + 58 + hover);
  coreGrad.addColorStop(0, '#b89b74');
  coreGrad.addColorStop(1, '#7c6245');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 48 + hover);
  ctx.quadraticCurveTo(cx - 9, pos.y + 66 + hover, cx - 7, cy + 40 + hover);
  ctx.lineTo(cx - 3, cy + 58 + hover);
  ctx.lineTo(cx + 3, cy + 58 + hover);
  ctx.lineTo(cx + 7, cy + 40 + hover);
  ctx.quadraticCurveTo(cx + 9, pos.y + 66 + hover, cx, pos.y + 48 + hover);
  ctx.closePath();
  ctx.fill();

  // Head.
  ctx.fillStyle = whiteGrad;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 18 + hover);
  ctx.lineTo(cx - 16, pos.y + 31 + hover);
  ctx.quadraticCurveTo(cx - 15, pos.y + 47 + hover, cx, pos.y + 52 + hover);
  ctx.quadraticCurveTo(cx + 15, pos.y + 47 + hover, cx + 16, pos.y + 31 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head crest/horns.
  ctx.beginPath();
  ctx.moveTo(cx - 13, pos.y + 27 + hover);
  ctx.lineTo(cx - 24, pos.y + 9 + hover);
  ctx.lineTo(cx - 9, pos.y + 18 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 13, pos.y + 27 + hover);
  ctx.lineTo(cx + 24, pos.y + 9 + hover);
  ctx.lineTo(cx + 9, pos.y + 18 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 5, pos.y + 22 + hover);
  ctx.lineTo(cx, pos.y + 2 + hover);
  ctx.lineTo(cx + 5, pos.y + 22 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold face plate / eyes area.
  ctx.fillStyle = '#facc15';
  ctx.shadowColor = '#fde047';
  ctx.shadowBlur = 14 + boss.phase * 4;
  ctx.beginPath();
  ctx.moveTo(cx, pos.y + 24 + hover);
  ctx.lineTo(cx - 9, pos.y + 33 + hover);
  ctx.lineTo(cx, pos.y + 43 + hover);
  ctx.lineTo(cx + 9, pos.y + 33 + hover);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fffbe8';
  ctx.beginPath();
  ctx.moveTo(cx - 7, pos.y + 34 + hover);
  ctx.quadraticCurveTo(cx - 4, pos.y + 31 + hover, cx - 1, pos.y + 35 + hover);
  ctx.quadraticCurveTo(cx - 4, pos.y + 38 + hover, cx - 8, pos.y + 37 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 7, pos.y + 34 + hover);
  ctx.quadraticCurveTo(cx + 4, pos.y + 31 + hover, cx + 1, pos.y + 35 + hover);
  ctx.quadraticCurveTo(cx + 4, pos.y + 38 + hover, cx + 8, pos.y + 37 + hover);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Front and rear legs.
  const legSwing = Math.sin(frame * 0.06) * 3;
  const drawLeg = (x: number, topY: number, len: number, tilt: number, hoofY: number, rear = false) => {
    ctx.save();
    ctx.translate(x, topY);
    ctx.rotate(tilt);

    ctx.fillStyle = whiteGrad;
    ctx.strokeStyle = '#9f9688';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.quadraticCurveTo(-10, len * 0.45, -6, len);
    ctx.lineTo(6, len);
    ctx.quadraticCurveTo(10, len * 0.45, 7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold accents near the lower legs.
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-7, len - 18);
    ctx.lineTo(7, len - 18);
    ctx.lineTo(5, len - 4);
    ctx.lineTo(-5, len - 4);
    ctx.closePath();
    ctx.fill();

    // Hoof point.
    ctx.fillStyle = rear ? '#f5f2eb' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-7, len);
    ctx.lineTo(0, len + hoofY);
    ctx.lineTo(7, len);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  drawLeg(cx - 23, cy + 18 + hover, 60, -0.08 - legSwing * 0.01, 18, false);
  drawLeg(cx + 23, cy + 18 + hover, 60, 0.08 + legSwing * 0.01, 18, false);
  drawLeg(cx - 12, cy + 28 + hover, 72, -0.03, 16, true);
  drawLeg(cx + 12, cy + 28 + hover, 72, 0.03, 16, true);

  // Subtle phase particles.
  if (boss.phase >= 1) {
    const particleCount = 8 + boss.phase * 3;
    for (let i = 0; i < particleCount; i++) {
      const a = frame * 0.025 + (i / particleCount) * Math.PI * 2;
      const r = 74 + (i % 3) * 10;
      const px = cx + Math.cos(a) * r;
      const py = cy + hover + Math.sin(a) * (52 + boss.phase * 4);
      ctx.globalAlpha = 0.45 + (i % 3) * 0.12;
      ctx.fillStyle = boss.phase >= 3 && i % 3 === 0 ? '#ffffff' : '#fde047';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  // Goldfall visual shards.
  const shards =
    (
      boss.state
        .arceusGoldfallShards as GoldfallShard[] | undefined
    ) ?? [];

  for (const shard of shards) {
    drawGoldenShard(
      ctx,
      shard.x,
      shard.y,
      shard.radius,
      shard.rotation
    );
  }

  // Goldfall warning ring.
  const wave =
    (
      boss.state
        .arceusGoldfallShockwave as number | undefined
    ) ?? 0;

  if (wave > 0) {
    ctx.save();
    ctx.globalAlpha =
      Math.max(
        0,
        1 - wave / 520
      ) * 0.75;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 7;
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      wave,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  // GOLD BEAM.
  if (boss.state.arceusBeamActive) {
    const beamX =
      (
        boss.state
          .arceusBeamX as number | undefined
      ) ?? CANVAS_W / 2;

    const stage =
      (
        boss.state
          .arceusBeamStage as string | undefined
      ) ?? "charge";

    const sourceX = cx;
    const sourceY = cy + 35;
    const targetY = CANVAS_H + 40;

    ctx.save();

    if (
      stage === "charge" ||
      stage === "pause"
    ) {
      ctx.globalAlpha =
        0.55 +
        Math.sin(frame * 0.35) * 0.18;
      ctx.strokeStyle = "#fff7cc";
      ctx.lineWidth = 8;
      ctx.setLineDash([15, 10]);
      ctx.shadowColor = "#fde047";
      ctx.shadowBlur = 28;
      ctx.beginPath();
      ctx.moveTo(sourceX, sourceY);
      ctx.lineTo(beamX, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    else if (
      stage === "sweep1" ||
      stage === "sweep2"
    ) {
      const g = ctx.createLinearGradient(
        sourceX,
        sourceY,
        beamX,
        targetY
      );

      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.20, "#fff7cc");
      g.addColorStop(0.50, "#fde047");
      g.addColorStop(0.78, "#f59e0b");
      g.addColorStop(1, "#92400e");

      ctx.globalAlpha = 0.20;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 136;
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 65;
      ctx.beginPath();
      ctx.moveTo(sourceX, sourceY);
      ctx.lineTo(beamX, targetY);
      ctx.stroke();

      ctx.globalAlpha = 0.94;
      ctx.strokeStyle = g;
      ctx.lineWidth = 92;
      ctx.beginPath();
      ctx.moveTo(sourceX, sourceY);
      ctx.lineTo(beamX, targetY);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(sourceX, sourceY);
      ctx.lineTo(beamX, targetY);
      ctx.stroke();
    }

    ctx.restore();
  }

  // THE GOLDEN EVENT.
  if (boss.state.arceusEventActive) {
    const timer =
      (
        boss.state
          .arceusEventTimer as number | undefined
      ) ?? 0;

    const centerX = CANVAS_W / 2;
    const centerY = CANVAS_H / 2 - 25;
    const shineStart = 45;
    const shineEnd = shineStart + 600;

    if (
      timer >= shineStart &&
      timer < shineEnd
    ) {
      const q =
        Math.max(
          0,
          Math.min(
            1,
            (timer - shineStart) / 600
          )
        );

      const g = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        80 + q * 360
      );

      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.12, "#fff7cc");
      g.addColorStop(0.40, "rgba(250,204,21,0.84)");
      g.addColorStop(0.70, "rgba(245,158,11,0.34)");
      g.addColorStop(1, "rgba(255,255,255,0)");

      ctx.globalAlpha =
        0.42 + q * 0.48;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(
        centerX,
        centerY,
        80 + q * 360,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.globalAlpha =
        0.05 + q * 0.27;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(
        0,
        0,
        CANVAS_W,
        CANVAS_H
      );
    }

    const orbs =
      (
        boss.state
          .arceusEventOrbs as GoldenEventOrb[] | undefined
      ) ?? [];

    for (const orb of orbs) {
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = "#fde047";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(
        orb.x,
        orb.y,
        orb.radius,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    if (timer >= shineEnd) {
      const burst =
        Math.max(
          0,
          Math.min(
            1,
            (timer - shineEnd) / 90
          )
        );

      const g = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        110 + burst * 610
      );

      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.12, "#fff7cc");
      g.addColorStop(0.34, "#fde047");
      g.addColorStop(0.62, "#f59e0b");
      g.addColorStop(1, "rgba(180,83,9,0)");

      ctx.globalAlpha =
        Math.max(
          0,
          1 - burst * 0.76
        );
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(
        centerX,
        centerY,
        110 + burst * 610,
        0,
        Math.PI * 2
      );
      ctx.fill();

      for (let i = 0; i < 9; i++) {
        const q =
          Math.max(
            0,
            Math.min(
              1,
              (
                timer -
                shineEnd -
                i * 5
              ) / 88
            )
          );

        if (q <= 0) continue;

        ctx.globalAlpha =
          (1 - q) * 0.78;
        ctx.strokeStyle =
          i % 2 === 0
            ? "#ffffff"
            : "#fde047";
        ctx.lineWidth =
          Math.max(2, 9 - i);
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.arc(
          centerX,
          centerY,
          55 + q * 520,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }
  }

  ctx.restore();
};

function summonGoldenMinions(
  projectiles: Projectile[]
) {
  const existing =
    projectiles.filter(
      p =>
        p.fromBoss &&
        p.minionHp !== undefined &&
        p.color === "#ffd700"
    ).length;

  const count =
    Math.max(
      0,
      Math.min(
        3,
        6 - existing
      )
    );

  for (let i = 0; i < count; i++) {
    projectiles.push({
      id: arceusPid(),
      pos: {
        x:
          120 +
          Math.random() *
          (CANVAS_W - 240),
        y:
          80 +
          Math.random() * 170,
      },
      vel: {
        x: 0,
        y: 0,
      },
      radius: 18,
      damage: 16,
      color: "#ffd700",
      fromBoss: true,

      // ARCEUS minions are invincible, but temporary.
      // 360 frames = about 6 seconds at 60 FPS.
      life: 360,

      type: "normal",

      // Keep these fields so the existing minion movement/rendering
      // systems recognize the projectile as a minion.
      minionHp: 70,
      minionMaxHp: 70,
    });
  }
}

function goldenOrbAttack() {
  return {
    name: "arceus_goldenOrbShot",
    duration: 42,
    cooldown: 95,
    lastUsed: -9999,

    execute(
      boss: BossState,
      player: Player,
      projectiles: Projectile[]
    ) {
      const startX =
        boss.pos.x +
        boss.def.w / 2;

      const startY =
        boss.pos.y +
        boss.def.h * 0.48;

      const targetX =
        player.pos.x +
        player.w / 2;

      const targetY =
        player.pos.y +
        player.h / 2;

      const dx =
        targetX - startX;

      const dy =
        targetY - startY;

      const baseAngle =
        Math.atan2(
          dy,
          dx
        );

      // ARCEUS's ordinary attack is a three-orb golden spread.
      // These remain dodgeable while the player is floating around the arena.
      const spread = [
        -0.14,
        0,
        0.14,
      ];

      for (
        let i = 0;
        i < spread.length;
        i++
      ) {
        const angle =
          baseAngle +
          spread[i];

        const speed =
          7.0 +
          boss.phase * 0.25;

        projectiles.push({
          id: arceusPid(),

          pos: {
            x: startX,
            y: startY,
          },

          vel: {
            x:
              Math.cos(angle) *
              speed,
            y:
              Math.sin(angle) *
              speed,
          },

          radius: 11,
          damage: 18,
          color: "#fde047",
          fromBoss: true,
          life: 190,
          type: "big_orb",
        });
      }
    },
  };
}

function goldenMinionAttack() {
  return {
    name: "arceus_goldenMinions",
    duration: 90,
    cooldown: 250,
    lastUsed: -9999,

    execute(
      _boss: BossState,
      _player: Player,
      projectiles: Projectile[]
    ) {
      summonGoldenMinions(projectiles);
    },
  };
}

function goldfallAttack() {
  return {
    name: "arceus_goldfall",
    duration: 340,
    cooldown: 410,
    lastUsed: -9999,

    execute(boss: BossState) {
      boss.state.arceusGoldfallTimer = 0;
      boss.state.arceusGoldfallShards =
        [] as GoldfallShard[];
      boss.state.arceusGoldfallShockwave = 0;
      boss.vel.x = 0;
      boss.vel.y = 0;
    },

    tick(
      boss: BossState,
      player: Player
    ) {
      boss.state.arceusGoldfallTimer =
        (
          (
            boss.state
              .arceusGoldfallTimer as number | undefined
          ) ?? 0
        ) + 1;

      const t =
        boss.state
          .arceusGoldfallTimer as number;

      const targetX =
        CANVAS_W / 2 -
        boss.def.w / 2;
      const targetY = 24;

      if (t <= 45) {
        moveToward(
          boss,
          targetX,
          targetY,
          12,
          10
        );
      }
      else {
        boss.pos.x = targetX;
        boss.pos.y = targetY;
        boss.vel.x = 0;
        boss.vel.y = 0;
      }

      if (
        t >= 45 &&
        t <= 100
      ) {
        boss.state.arceusGoldfallShockwave =
          10 +
          ((t - 45) / 55) * 510;
      }
      else {
        boss.state.arceusGoldfallShockwave = 0;
      }

      const shards =
        (
          boss.state
            .arceusGoldfallShards as GoldfallShard[] | undefined
        ) ?? [];

      if (
        t >= 105 &&
        t <= 295 &&
        t % 8 === 0
      ) {
        for (let i = 0; i < 2; i++) {
          shards.push({
            x:
              28 +
              Math.random() *
              (CANVAS_W - 56),
            y:
              -40 -
              Math.random() * 70,
            vx:
              (Math.random() - 0.5) * 1.0,
            vy:
              5.8 +
              Math.random() * 2.6,
            radius:
              13 +
              Math.random() * 4,
            rotation:
              Math.random() *
              Math.PI * 2,
            spin:
              (Math.random() - 0.5) * 0.22,
          });
        }
      }

      for (
        let i = shards.length - 1;
        i >= 0;
        i--
      ) {
        const shard = shards[i];

        shard.x += shard.vx;
        shard.y += shard.vy;
        shard.vy += 0.03;
        shard.rotation += shard.spin;

        const closestX =
          Math.max(
            player.pos.x,
            Math.min(
              shard.x,
              player.pos.x + player.w
            )
          );

        const closestY =
          Math.max(
            player.pos.y,
            Math.min(
              shard.y,
              player.pos.y + player.h
            )
          );

        const distance =
          Math.hypot(
            shard.x - closestX,
            shard.y - closestY
          );

        if (
          distance <= shard.radius &&
          player.iframes <= 0
        ) {
          player.hp =
            Math.max(
              0,
              player.hp - 30
            );
          player.iframes = 35;
          shards.splice(i, 1);
          continue;
        }

        if (
          shard.y - shard.radius >
          CANVAS_H + 35
        ) {
          shards.splice(i, 1);
        }
      }

      boss.state.arceusGoldfallShards = shards;

      if (t >= 325) {
        boss.state.arceusGoldfallShards = [];
        boss.state.arceusGoldfallShockwave = 0;
      }
    },
  };
}

function goldenBeamAttack() {
  return {
    name: "arceus_goldenBeam",
    duration: 345,
    cooldown: 460,
    lastUsed: -9999,

    execute(boss: BossState) {
      boss.state.arceusBeamTimer = 0;
      boss.state.arceusBeamActive = true;
      boss.state.arceusBeamStage = "move";
      boss.state.arceusBeamX = 45;
      boss.state.arceusBeamHitFirst = false;
      boss.state.arceusBeamHitSecond = false;
      boss.vel.x = 0;
      boss.vel.y = 0;
    },

    tick(
      boss: BossState,
      player: Player
    ) {
      boss.state.arceusBeamTimer =
        (
          (
            boss.state
              .arceusBeamTimer as number | undefined
          ) ?? 0
        ) + 1;

      const t =
        boss.state
          .arceusBeamTimer as number;

      const targetX =
        CANVAS_W / 2 -
        boss.def.w / 2;
      const targetY = 18;

      if (t <= 50) {
        boss.state.arceusBeamStage = "move";
        moveToward(
          boss,
          targetX,
          targetY,
          13,
          11
        );
        return;
      }

      boss.pos.x = targetX;
      boss.pos.y = targetY;
      boss.vel.x = 0;
      boss.vel.y = 0;

      const sourceX =
        boss.pos.x +
        boss.def.w / 2;
      const sourceY =
        boss.pos.y +
        boss.def.h * 0.72;

      const playerX =
        player.pos.x +
        player.w / 2;
      const playerY =
        player.pos.y +
        player.h / 2;
      const targetBottom = CANVAS_H + 40;

      if (t <= 92) {
        boss.state.arceusBeamStage = "charge";
        boss.state.arceusBeamX = 45;
        return;
      }

      if (t <= 180) {
        boss.state.arceusBeamStage = "sweep1";

        const q =
          (t - 93) /
          (180 - 93);

        const beamX =
          45 +
          q *
          (CANVAS_W - 90);

        boss.state.arceusBeamX = beamX;

        const distance =
          pointToSegmentDistance(
            playerX,
            playerY,
            sourceX,
            sourceY,
            beamX,
            targetBottom
          );

        if (
          distance <= 68 &&
          !boss.state
            .arceusBeamHitFirst &&
          player.iframes <= 0
        ) {
          player.hp =
            Math.max(
              0,
              player.hp - 75
            );
          player.iframes = 55;
          boss.state.arceusBeamHitFirst = true;
        }

        return;
      }

      if (t <= 220) {
        boss.state.arceusBeamStage = "pause";
        boss.state.arceusBeamX =
          CANVAS_W - 45;
        return;
      }

      if (t <= 308) {
        boss.state.arceusBeamStage = "sweep2";

        const q =
          (t - 221) /
          (308 - 221);

        const beamX =
          (CANVAS_W - 45) -
          q *
          (CANVAS_W - 90);

        boss.state.arceusBeamX = beamX;

        const distance =
          pointToSegmentDistance(
            playerX,
            playerY,
            sourceX,
            sourceY,
            beamX,
            targetBottom
          );

        if (
          distance <= 68 &&
          !boss.state
            .arceusBeamHitSecond &&
          player.iframes <= 0
        ) {
          player.hp =
            Math.max(
              0,
              player.hp - 75
            );
          player.iframes = 55;
          boss.state.arceusBeamHitSecond = true;
        }

        return;
      }

      boss.state.arceusBeamStage = "recover";

      if (t >= 330) {
        boss.state.arceusBeamActive = false;
        boss.state.arceusBeamStage = undefined;
        boss.state.arceusBeamX = undefined;
      }
    },
  };
}

function goldenEventAttack() {
  return {
    name: "arceus_goldenEvent",
    duration: 770,
    cooldown: 960,
    lastUsed: -9999,

    execute(boss: BossState) {
      boss.state.arceusEventTimer = 0;
      boss.state.arceusEventActive = true;
      boss.state.arceusEventOrbs =
        [] as GoldenEventOrb[];
      boss.state.arceusEventBurstDone = false;
      boss.vel.x = 0;
      boss.vel.y = 0;
    },

    tick(
      boss: BossState,
      _player: Player,
      projectiles: Projectile[]
    ) {
      boss.state.arceusEventTimer =
        (
          (
            boss.state
              .arceusEventTimer as number | undefined
          ) ?? 0
        ) + 1;

      const t =
        boss.state
          .arceusEventTimer as number;

      const centerX =
        CANVAS_W / 2 -
        boss.def.w / 2;
      const centerY =
        CANVAS_H / 2 -
        boss.def.h / 2 -
        24;

      const shineStart = 45;
      const shineEnd = shineStart + 600;

      if (t <= shineStart) {
        moveToward(
          boss,
          centerX,
          centerY,
          12,
          10
        );
      }
      else {
        boss.pos.x = centerX;
        boss.pos.y = centerY;
        boss.vel.x = 0;
        boss.vel.y = 0;
      }

      const orbs =
        (
          boss.state
            .arceusEventOrbs as GoldenEventOrb[] | undefined
        ) ?? [];

      if (
        t >= shineStart &&
        t < shineEnd &&
        t % 7 === 0
      ) {
        const edge =
          Math.floor(
            Math.random() * 4
          );

        let x = 0;
        let y = 0;

        if (edge === 0) {
          x = Math.random() * CANVAS_W;
          y = -20;
        }
        else if (edge === 1) {
          x = CANVAS_W + 20;
          y = Math.random() * CANVAS_H;
        }
        else if (edge === 2) {
          x = Math.random() * CANVAS_W;
          y = CANVAS_H + 20;
        }
        else {
          x = -20;
          y = Math.random() * CANVAS_H;
        }

        orbs.push({
          x,
          y,
          angle:
            Math.random() *
            Math.PI * 2,
          radius:
            5 +
            Math.random() * 6,
        });
      }

      const targetX =
        boss.pos.x +
        boss.def.w / 2;
      const targetY =
        boss.pos.y +
        boss.def.h / 2;

      for (
        let i = orbs.length - 1;
        i >= 0;
        i--
      ) {
        const orb = orbs[i];

        const dx = targetX - orb.x;
        const dy = targetY - orb.y;
        const dist =
          Math.hypot(dx, dy) || 1;

        const speed =
          3.7 +
          Math.max(
            0,
            (t - shineStart) / 600
          ) * 5.4;

        orb.angle += 0.13;
        orb.x +=
          dx / dist * speed +
          Math.cos(orb.angle) * 1.8;
        orb.y +=
          dy / dist * speed +
          Math.sin(orb.angle) * 1.8;

        if (dist < 19) {
          orbs.splice(i, 1);
        }
      }

      boss.state.arceusEventOrbs = orbs;

      if (
        t >= shineEnd &&
        !boss.state
          .arceusEventBurstDone
      ) {
        boss.state.arceusEventBurstDone = true;
        boss.state.arceusEventOrbs = [];

        const bx =
          boss.pos.x +
          boss.def.w / 2;
        const by =
          boss.pos.y +
          boss.def.h / 2;

        for (let i = 0; i < 36; i++) {
          const angle =
            (i / 36) *
            Math.PI * 2;

          projectiles.push({
            id: arceusPid(),
            pos: {
              x: bx,
              y: by,
            },
            vel: {
              x:
                Math.cos(angle) *
                (7.8 + (i % 4) * 0.9),
              y:
                Math.sin(angle) *
                (7.8 + (i % 4) * 0.9),
            },
            radius:
              12 +
              (i % 3) * 2,
            damage: 26,
            color:
              i % 3 === 0
                ? "#ffffff"
                : i % 3 === 1
                ? "#fde047"
                : "#f59e0b",
            fromBoss: true,
            life: 195,
            type: "big_orb",
          });
        }
      }

      if (t >= 745) {
        boss.state.arceusEventActive = false;
        boss.state.arceusEventOrbs = [];
      }
    },
  };
}

export const arceus: BossDefinition = {
  id: "arceus",
  name: "ARCEUS",
  subtitle: "God of Boss Rush Arena",
  lore:
    "The final god standing beyond every arena. This god is no joke. — This is the true final battle above it all.",
  introText:
    "You have reached the top of the world. I, ARCEUS, have arrived. Let's end this. Once and for All.",
  // Matching Cateus for now; easy to raise later if you want an even longer fight.
  maxHp: 30000,
  w: 168,
  h: 178,

  bgGradient: [
    "#3b2100",
    "#020617",
  ],

  arena:
    "arceus_heaven" as BossDefinition["arena"],

  phases: [
    {
      hpThreshold: 1.0,
      color: "#fef3c7",
      glowColor: "#fde047",
      speed: 2.4,
      attacks: [
        goldenOrbAttack(),
        goldenMinionAttack(),
      ],
    },

    {
      hpThreshold: 0.75,
      color: "#fff7cc",
      glowColor: "#facc15",
      speed: 2.8,
      attacks: [
        goldenOrbAttack(),
        goldenMinionAttack(),
        goldfallAttack(),
      ],
    },

    {
      hpThreshold: 0.50,
      color: "#ffffff",
      glowColor: "#f59e0b",
      speed: 3.2,
      attacks: [
        goldenOrbAttack(),
        goldenMinionAttack(),
        goldfallAttack(),
        goldenBeamAttack(),
      ],
    },

    {
      hpThreshold: 0.25,
      color: "#ffffff",
      glowColor: "#fde047",
      speed: 3.7,
      attacks: [
        goldenOrbAttack(),
        goldenMinionAttack(),
        goldfallAttack(),
        goldenBeamAttack(),
        goldenEventAttack(),
      ],
    },
  ],

  drawBoss: arceusDraw,
};
