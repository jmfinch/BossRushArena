import { CANVAS_H, CANVAS_W, FLOOR_Y } from "./constants";

/**
 * The Obliterator's temple.
 * Designed to echo the reference: pale ancient stone, dark green temple trim,
 * symmetrical vaulted architecture, glowing green inlays, and a huge ceremonial hall.
 */
export function drawObliteratorTempleBackground(
  ctx: CanvasRenderingContext2D,
  frame: number
) {
  const cx = CANVAS_W / 2;
  const backY = 92;
  const hallFloorTop = FLOOR_Y - 142;
  const pulse = 0.78 + Math.sin(frame * 0.055) * 0.22;

  // ── Dark depth behind the temple ───────────────────────────────────────────
  const voidGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  voidGrad.addColorStop(0, "#07130f");
  voidGrad.addColorStop(0.5, "#101b14");
  voidGrad.addColorStop(1, "#050807");
  ctx.fillStyle = voidGrad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // ── Rear sandstone wall ────────────────────────────────────────────────────
  const wall = ctx.createLinearGradient(0, backY, 0, hallFloorTop);
  wall.addColorStop(0, "#9e9b61");
  wall.addColorStop(0.55, "#777a48");
  wall.addColorStop(1, "#565c38");
  ctx.fillStyle = wall;
  ctx.fillRect(0, backY, CANVAS_W, hallFloorTop - backY);

  // Stone courses on rear wall.
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = "#252f22";
  ctx.lineWidth = 1;
  for (let y = backY + 16; y < hallFloorTop; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();

    const row = Math.floor((y - backY) / 18);
    for (let x = (row % 2) * 34; x < CANVAS_W; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, y - 18);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  ctx.restore();

  // ── Ceiling ────────────────────────────────────────────────────────────────
  const ceiling = ctx.createLinearGradient(0, 0, 0, backY + 20);
  ceiling.addColorStop(0, "#777948");
  ceiling.addColorStop(1, "#494e31");
  ctx.fillStyle = ceiling;
  ctx.fillRect(0, 0, CANVAS_W, backY + 28);

  // Green ribs that converge toward the center of the chamber.
  ctx.save();
  ctx.strokeStyle = "#173a2c";
  ctx.lineWidth = 10;
  ctx.shadowColor = "#56a26a";
  ctx.shadowBlur = 5;

  for (let i = 0; i < 9; i++) {
    const x = i * (CANVAS_W / 8);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(cx + (x - cx) * 0.36, backY + 60);
    ctx.stroke();
  }

  ctx.lineWidth = 7;
  for (let y = 18; y < backY + 55; y += 24) {
    const t = y / (backY + 55);
    const inset = 30 + t * 140;
    ctx.beginPath();
    ctx.moveTo(inset, y);
    ctx.lineTo(CANVAS_W - inset, y);
    ctx.stroke();
  }
  ctx.restore();

  // ── Side buttresses / giant temple columns ────────────────────────────────
  for (const side of [-1, 1]) {
    const baseX = side === -1 ? 26 : CANVAS_W - 128;

    // Outer dark green structural pillar.
    ctx.fillStyle = "#17372c";
    ctx.fillRect(baseX, 76, 102, hallFloorTop - 40);

    // Sandstone inset.
    const inset = ctx.createLinearGradient(baseX, 0, baseX + 90, 0);
    inset.addColorStop(0, "#77764a");
    inset.addColorStop(0.5, "#a6a06a");
    inset.addColorStop(1, "#686b42");
    ctx.fillStyle = inset;
    ctx.fillRect(baseX + 17, 96, 68, hallFloorTop - 84);

    // Green diagonal braces.
    ctx.strokeStyle = "#123d2e";
    ctx.lineWidth = 11;
    for (let j = 0; j < 4; j++) {
      const y = 112 + j * 58;
      ctx.beginPath();
      if (side === -1) {
        ctx.moveTo(baseX + 3, y + 36);
        ctx.lineTo(baseX + 92, y);
      } else {
        ctx.moveTo(baseX + 99, y + 36);
        ctx.lineTo(baseX + 10, y);
      }
      ctx.stroke();
    }

    // Small glowing temple lamps.
    for (let j = 0; j < 4; j++) {
      const lx = side === -1 ? baseX + 88 : baseX + 14;
      const ly = 118 + j * 60;
      ctx.save();
      ctx.fillStyle = "#b9f66b";
      ctx.shadowColor = "#84cc16";
      ctx.shadowBlur = 12;
      ctx.fillRect(lx - 4, ly - 4, 8, 8);
      ctx.restore();
    }
  }

  // ── Rear arches ────────────────────────────────────────────────────────────
  for (const side of [-1, 1]) {
    const archX = cx + side * 245;

    ctx.save();
    ctx.strokeStyle = "#16392d";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(archX, 218, 86, Math.PI, 0);
    ctx.lineTo(archX + 86, hallFloorTop);
    ctx.stroke();

    ctx.strokeStyle = "#aaa66d";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(archX, 218, 67, Math.PI, 0);
    ctx.lineTo(archX + 67, hallFloorTop);
    ctx.stroke();

    // Dark doorway.
    ctx.fillStyle = "#07100c";
    ctx.beginPath();
    ctx.arc(archX, 222, 43, Math.PI, 0);
    ctx.rect(archX - 43, 222, 86, hallFloorTop - 222);
    ctx.fill();

    // Green portal haze in doorway.
    const portal = ctx.createRadialGradient(archX, 246, 6, archX, 246, 46);
    portal.addColorStop(0, `rgba(163,230,53,${0.20 * pulse})`);
    portal.addColorStop(1, "rgba(34,197,94,0)");
    ctx.fillStyle = portal;
    ctx.beginPath();
    ctx.arc(archX, 246, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ── Central rear dais / sealed door ───────────────────────────────────────
  ctx.fillStyle = "#263c2f";
  ctx.fillRect(cx - 78, 128, 156, hallFloorTop - 128);

  ctx.fillStyle = "#8f8d59";
  ctx.fillRect(cx - 56, 148, 112, hallFloorTop - 148);

  // Vertical green ribs.
  for (let x = cx - 48; x <= cx + 48; x += 24) {
    ctx.fillStyle = "#173a2c";
    ctx.fillRect(x, 152, 8, hallFloorTop - 168);
  }

  // Central ancient glyph.
  ctx.save();
  ctx.translate(cx, 220);
  ctx.strokeStyle = "#8de65c";
  ctx.lineWidth = 4;
  ctx.shadowColor = "#84cc16";
  ctx.shadowBlur = 16;
  ctx.globalAlpha = 0.55 + pulse * 0.35;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(22, -5);
  ctx.lineTo(8, 28);
  ctx.lineTo(-8, 28);
  ctx.lineTo(-22, -5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // ── Perspective temple floor ───────────────────────────────────────────────
  const floor = ctx.createLinearGradient(0, hallFloorTop, 0, CANVAS_H);
  floor.addColorStop(0, "#b2ad72");
  floor.addColorStop(0.52, "#918d5b");
  floor.addColorStop(1, "#686744");
  ctx.fillStyle = floor;
  ctx.fillRect(0, hallFloorTop, CANVAS_W, CANVAS_H - hallFloorTop);

  // Broad symmetrical green lanes like the reference floor.
  const vanishY = hallFloorTop + 4;
  ctx.save();
  ctx.strokeStyle = "#173a2c";
  ctx.lineWidth = 8;

  for (const bottomX of [
    30, 120, 210, 330,
    CANVAS_W - 330, CANVAS_W - 210, CANVAS_W - 120, CANVAS_W - 30
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + (bottomX - cx) * 0.10, vanishY);
    ctx.lineTo(bottomX, CANVAS_H);
    ctx.stroke();
  }

  // Horizontal floor bands.
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const y = hallFloorTop + 20 + Math.pow(t, 1.55) * (CANVAS_H - hallFloorTop - 24);
    ctx.lineWidth = 4 + t * 5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  ctx.restore();

  // Geometric square motifs.
  ctx.save();
  ctx.strokeStyle = "rgba(23,58,44,0.85)";
  ctx.lineWidth = 5;
  for (const side of [-1, 1]) {
    const gx = cx + side * 215;
    ctx.strokeRect(gx - 74, hallFloorTop + 56, 148, 55);
    ctx.strokeRect(gx - 45, hallFloorTop + 69, 90, 30);
  }
  ctx.restore();

  // Glowing green floor inlays.
  for (let i = 0; i < 10; i++) {
    const x = 55 + i * 94;
    const y = FLOOR_Y + 18 + (i % 2) * 28;

    ctx.save();
    ctx.fillStyle = `rgba(190,242,100,${0.26 + pulse * 0.18})`;
    ctx.shadowColor = "#84cc16";
    ctx.shadowBlur = 12;
    ctx.fillRect(x, y, 16, 6);
    ctx.restore();
  }

  // ── Actual combat-floor lip ────────────────────────────────────────────────
  ctx.fillStyle = "#26352a";
  ctx.fillRect(0, FLOOR_Y - 7, CANVAS_W, 7);

  ctx.fillStyle = "rgba(191,219,111,0.26)";
  ctx.fillRect(0, FLOOR_Y - 3, CANVAS_W, 2);

  // Dust / ancient energy motes.
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = (i * 83 + frame * 0.18) % CANVAS_W;
    const y = 45 + (i * 47 + frame * 0.08) % Math.max(80, FLOOR_Y - 70);
    ctx.globalAlpha = 0.08 + (i % 4) * 0.035;
    ctx.fillStyle = i % 3 === 0 ? "#bef264" : "#d9d59a";
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
