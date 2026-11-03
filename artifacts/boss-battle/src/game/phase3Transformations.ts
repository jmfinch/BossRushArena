import { BossState } from "./types";
import { CANVAS_H, CANVAS_W, FLOOR_Y } from "./constants";

export function getBossPhase3Duration(bossId: string): number {
  if (bossId === "void_leviathan") return 270;
  if (bossId === "calamitas") return 330;
  return 240;
}

export function drawBossPhase3Transformation(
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
    getBossPhase3Duration(id);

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
    const q = clamp01(v);
    return q * q * (3 - 2 * q);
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
    ctx.shadowBlur = 18;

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

  const flash = (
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

    g.addColorStop(0, inner);
    g.addColorStop(1, outer);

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

  const drawTransformed = (
    x: number,
    y: number,
    scaleX: number,
    scaleY: number,
    rotation: number,
    alpha: number,
    filter?: string
  ) => {
    ctx.save();

    ctx.globalAlpha *= alpha;

    if (filter) {
      ctx.filter = filter;
    }

    ctx.translate(
      cx + x,
      cy + y
    );

    ctx.rotate(rotation);

    ctx.scale(
      scaleX,
      scaleY
    );

    ctx.translate(
      -cx,
      -cy
    );

    drawSprite();

    ctx.restore();
  };

  // ═══════════════════════════════════════════════════════════════════
  // VOID LEVIATHAN — warp repeatedly, then ROAR.
  // ═══════════════════════════════════════════════════════════════════
  if (id === "void_leviathan") {
    const warpEnd = 185;

    if (t < warpEnd) {
      const cycleLength = 34;

      const cycle =
        Math.floor(
          t / cycleLength
        );

      const local =
        (
          t %
          cycleLength
        ) /
        cycleLength;

      const squeeze =
        Math.sin(
          local *
          Math.PI
        );

      const direction =
        cycle % 2 === 0
          ? -1
          : 1;

      const jumpX =
        direction *
        (
          38 +
          cycle * 13
        ) *
        squeeze;

      const jumpY =
        Math.sin(
          cycle * 1.7
        ) *
        22 *
        squeeze;

      // Warp afterimages.
      for (
        let ghost = 3;
        ghost >= 1;
        ghost--
      ) {
        const ghostOffset =
          direction *
          ghost *
          18 *
          squeeze;

        drawTransformed(
          jumpX - ghostOffset,
          jumpY,
          Math.max(
            0.12,
            1 -
            squeeze * 0.72
          ),
          1 +
          squeeze * 0.58,
          direction *
          squeeze *
          0.06,
          0.08 +
          ghost * 0.035,
          "brightness(1.7)"
        );
      }

      // Main warp.
      drawTransformed(
        jumpX,
        jumpY,
        Math.max(
          0.08,
          1 -
          squeeze * 0.86
        ),
        1 +
        squeeze * 0.82,
        direction *
        squeeze *
        0.08,
        1,
        `brightness(${1 + squeeze * 0.7})`
      );

      // Void rings collapse inward during every warp.
      for (
        let i = 0;
        i < 5;
        i++
      ) {
        const p =
          (
            local +
            i * 0.17
          ) % 1;

        ring(
          cx + jumpX,
          cy + jumpY,
          150 *
            (1 - p) +
            15,
          85 *
            (1 - p) +
            10,
          i % 2 === 0
            ? "#c084fc"
            : "#6d28d9",
          (1 - p) * 0.46,
          2 + (i % 2)
        );
      }

      // Void particles are sucked inward each time he warps.
      for (
        let i = 0;
        i < 28;
        i++
      ) {
        const a =
          i * 2.399 +
          frame * 0.035;

        const pull =
          1 -
          squeeze * 0.62;

        const r =
          (
            70 +
            (i % 7) * 13
          ) *
          pull;

        ctx.save();

        ctx.globalAlpha =
          0.35 +
          squeeze * 0.35;

        ctx.fillStyle =
          i % 2 === 0
            ? "#d8b4fe"
            : "#7c3aed";

        ctx.shadowColor =
          ctx.fillStyle;

        ctx.shadowBlur = 10;

        ctx.beginPath();

        ctx.arc(
          cx +
          jumpX +
          Math.cos(a) * r,
          cy +
          jumpY +
          Math.sin(a) *
          r *
          0.55,
          2 + (i % 3),
          0,
          Math.PI * 2
        );

        ctx.fill();
        ctx.restore();
      }

      return;
    }

    // ── ROAR ───────────────────────────────────────────────────────
    const roar =
      progress(
        warpEnd,
        duration
      );

    const roarPulse =
      Math.sin(
        roar *
        Math.PI
      );

    drawTransformed(
      0,
      -roarPulse * 10,
      1 +
      roarPulse * 0.16,
      1 +
      roarPulse * 0.12,
      0,
      1,
      `brightness(${1 + roarPulse * 0.75})`
    );

    // Darken everything around him while he roars.
    ctx.save();

    ctx.globalAlpha =
      0.12 +
      roarPulse * 0.16;

    ctx.fillStyle = "#12051f";

    ctx.fillRect(
      0,
      0,
      CANVAS_W,
      CANVAS_H
    );

    ctx.restore();

    // Massive roar shockwaves.
    for (
      let i = 0;
      i < 5;
      i++
    ) {
      const p =
        clamp01(
          (
            t -
            warpEnd -
            i * 8
          ) /
          62
        );

      if (p <= 0) continue;

      ring(
        cx,
        cy,
        45 +
        p * 260,
        28 +
        p * 150,
        i % 2 === 0
          ? "#e9d5ff"
          : "#8b5cf6",
        (1 - p) * 0.72,
        5 -
        Math.min(2, i)
      );
    }

    // Jagged roar lines.
    ctx.save();

    ctx.strokeStyle = "#c084fc";
    ctx.shadowColor = "#7c3aed";
    ctx.shadowBlur = 15;
    ctx.lineWidth = 3;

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

      const length =
        55 +
        roarPulse * 115 +
        (i % 4) * 9;

      ctx.globalAlpha =
        0.2 +
        roarPulse * 0.5;

      ctx.beginPath();

      ctx.moveTo(
        cx +
        Math.cos(a) * 34,
        cy +
        Math.sin(a) * 22
      );

      ctx.lineTo(
        cx +
        Math.cos(a) * length,
        cy +
        Math.sin(a) *
        length *
        0.7
      );

      ctx.stroke();
    }

    ctx.restore();

    flash(
      cx,
      cy,
      70 +
      roarPulse * 130,
      "#f3e8ff",
      "rgba(88,28,135,0)",
      0.22 +
      roarPulse * 0.3
    );

    return;
  }

  // ═══════════════════════════════════════════════════════════════════
  // CALAMITAS — fly up, consume all boss powers, then THE EVENT bursts.
  // ═══════════════════════════════════════════════════════════════════
  if (id === "calamitas") {
    const rise =
      progress(
        0,
        75
      );

    const absorb =
      progress(
        65,
        235
      );

    const burst =
      progress(
        235,
        300
      );

    const settle =
      progress(
        285,
        duration
      );

    // Fly high, stay there while absorbing, then settle smoothly.
    const lift =
      -150 *
      rise *
      (1 - settle);

    const shake =
      absorb > 0.45
        ? Math.sin(t * 0.92) *
          absorb *
          5
        : 0;

    drawTransformed(
      shake,
      lift,
      1 +
      absorb * 0.10 +
      burst * 0.08,
      1 +
      absorb * 0.10 +
      burst * 0.08,
      Math.sin(t * 0.23) *
      absorb *
      0.025,
      1,
      `brightness(${1 + absorb * 1.35 + burst * 1.2}) saturate(${1 + absorb * 0.75})`
    );

    const targetY =
      cy + lift;

    // One power color for every previous boss.
    const bossPowerColors = [
      "#67e8f9", // Ukko
      "#f59e0b", // Sandworm
      "#facc15", // Temple Golem
      "#22d3ee", // Ocean Leviathan
      "#f97316", // Ignarath
      "#ef4444", // Dragon Tyrant
      "#84cc16", // Plague Bringer
      "#4d7c0f", // Mirefall
      "#bae6fd", // Frost Titan
      "#cffafe", // Crystallex
      "#8b5cf6", // Shadow Golem
      "#6d28d9", // Void Leviathan
      "#fde047", // Zyx
      "#14b8a6", // Arachnia
      "#d6d3d1", // Gorgath
      "#fb7185", // Clawdian
      "#38bdf8", // Scylla
      "#f8fafc", // Eclipse Specter
      "#a855f7", // Nexus
      "#fde68a", // Seraphel
      "#be123c", // Malachar
      "#34d399", // Maledictus
      "#f472b6", // Vharos
      "#dc2626", // Cerberus
      "#fb923c", // Satan
      "#a3e635", // Obliterator
    ];

    // Boss powers appear around the arena and spiral into Calamitas.
    for (
      let i = 0;
      i <
      bossPowerColors.length;
      i++
    ) {
      const color =
        bossPowerColors[i];

      const edge =
        i % 4;

      let startX = 0;
      let startY = 0;

      if (edge === 0) {
        startX =
          35 +
          (
            (
              i * 83
            ) %
            (CANVAS_W - 70)
          );

        startY = 40;
      }
      else if (edge === 1) {
        startX =
          CANVAS_W - 35;

        startY =
          45 +
          (
            (
              i * 61
            ) %
            Math.max(
              80,
              FLOOR_Y - 100
            )
          );
      }
      else if (edge === 2) {
        startX =
          35 +
          (
            (
              i * 97
            ) %
            (CANVAS_W - 70)
          );

        startY =
          FLOOR_Y - 25;
      }
      else {
        startX = 35;

        startY =
          45 +
          (
            (
              i * 71
            ) %
            Math.max(
              80,
              FLOOR_Y - 100
            )
          );
      }

      const delayed =
        clamp01(
          (
            absorb -
            i * 0.012
          ) /
          0.70
        );

      const spiral =
        (
          1 -
          delayed
        ) *
        (
          1.5 +
          (i % 5) * 0.22
        );

      const baseX =
        startX +
        (
          cx -
          startX
        ) *
        delayed;

      const baseY =
        startY +
        (
          targetY -
          startY
        ) *
        delayed;

      const orbX =
        baseX +
        Math.cos(
          frame * 0.065 +
          i * 1.6
        ) *
        42 *
        spiral;

      const orbY =
        baseY +
        Math.sin(
          frame * 0.065 +
          i * 1.6
        ) *
        28 *
        spiral;

      // Energy trail toward Calamitas.
      ctx.save();

      ctx.globalAlpha =
        0.12 +
        delayed * 0.45;

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;

      ctx.beginPath();

      ctx.moveTo(
        orbX,
        orbY
      );

      ctx.lineTo(
        cx,
        targetY
      );

      ctx.stroke();

      // Consumed power orb.
      ctx.globalAlpha =
        0.5 +
        delayed * 0.45;

      ctx.fillStyle = color;

      ctx.beginPath();

      ctx.arc(
        orbX,
        orbY,
        4 +
        (i % 3) +
        delayed * 3,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }

    // Combined core of all consumed powers.
    if (absorb > 0) {
      const corePulse =
        0.78 +
        Math.sin(t * 0.24) *
        0.22;

      flash(
        cx,
        targetY,
        55 +
        absorb *
        90 *
        corePulse,
        "#ffffff",
        "rgba(168,85,247,0)",
        0.25 +
        absorb * 0.45
      );

      ring(
        cx,
        targetY,
        48 +
        absorb * 65,
        48 +
        absorb * 65,
        "#ef4444",
        0.38 +
        absorb * 0.22,
        4
      );

      ring(
        cx,
        targetY,
        72 +
        absorb * 85,
        42 +
        absorb * 55,
        "#a855f7",
        0.32 +
        absorb * 0.18,
        3
      );
    }

    // ── THE EVENT: enormous final burst ────────────────────────────
    if (t >= 235) {
      for (
        let i = 0;
        i < 6;
        i++
      ) {
        const p =
          clamp01(
            (
              t -
              235 -
              i * 7
            ) /
            72
          );

        if (p <= 0) continue;

        const color =
          bossPowerColors[
            (
              i * 5
            ) %
            bossPowerColors.length
          ];

        ring(
          cx,
          targetY,
          45 +
          p * 360,
          32 +
          p * 235,
          color,
          (1 - p) * 0.78,
          6 -
          Math.min(3, i)
        );
      }

      flash(
        cx,
        targetY,
        90 +
        burst * 430,
        "#ffffff",
        "rgba(168,85,247,0)",
        0.78 *
        (
          1 -
          burst * 0.55
        )
      );

      // Every consumed power explodes back outward.
      for (
        let i = 0;
        i < 52;
        i++
      ) {
        const a =
          (
            i / 52
          ) *
          Math.PI *
          2 +
          i * 0.17;

        const distance =
          burst *
          (
            90 +
            (i % 8) * 37
          );

        const color =
          bossPowerColors[
            i %
            bossPowerColors.length
          ];

        ctx.save();

        ctx.globalAlpha =
          Math.max(
            0,
            1 -
            burst * 0.82
          );

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;

        ctx.translate(
          cx +
          Math.cos(a) *
          distance,
          targetY +
          Math.sin(a) *
          distance *
          0.72
        );

        ctx.rotate(
          a +
          burst * 4
        );

        ctx.fillRect(
          -4,
          -4,
          8 +
          (i % 3) * 2,
          8
        );

        ctx.restore();
      }

      // Hard full-screen flash at the peak.
      if (
        burst > 0.20 &&
        burst < 0.56
      ) {
        const flashAlpha =
          Math.sin(
            (
              burst - 0.20
            ) /
            0.36 *
            Math.PI
          );

        ctx.save();

        ctx.globalAlpha =
          flashAlpha * 0.78;

        ctx.fillStyle = "#ffffff";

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

  drawSprite();
}
