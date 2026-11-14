import { FLOOR_Y } from "./constants";

type Minion = { kind: "eye" | "drifter" | "warrior" | "guard"; x: number; lift: number };
export const TEMPLE_HORDE: readonly Minion[] = [
  { kind: "eye", x: -128, lift: 126 }, { kind: "eye", x: -83, lift: 195 },
  { kind: "eye", x: -17, lift: 154 }, { kind: "eye", x: 62, lift: 189 },
  { kind: "eye", x: 120, lift: 140 },
  { kind: "drifter", x: -107, lift: 72 }, { kind: "drifter", x: 104, lift: 91 },
  { kind: "warrior", x: -81, lift: 0 }, { kind: "warrior", x: 42, lift: 0 },
  { kind: "warrior", x: 128, lift: 0 },
  { kind: "guard", x: -132, lift: 0 }, { kind: "guard", x: 85, lift: 0 },
];

export function templeMinionPosition(minion: Minion, index: number, leaderX: number, frame: number) {
  const motion = Math.sin(frame * .075 + index * 1.4);
  return { x: leaderX + minion.x + motion * (minion.lift ? 9 : 4), y: FLOOR_Y - minion.lift + (minion.lift ? motion * 8 : 0) };
}

export function drawTempleHorde(ctx: CanvasRenderingContext2D, leaderX: number, frame: number, running: boolean) {
  TEMPLE_HORDE.forEach((minion, index) => {
    const { x, y } = templeMinionPosition(minion, index, leaderX, frame);
    ctx.save();
    ctx.translate(x, y);
    const box = (color: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
    };
    const dark = "#132d28", jade = "#426b51", gold = "#acaa76", glow = "#c9ff84";
    if (minion.kind === "eye") {
      box(dark, -21, -17, 42, 5); box(jade, -20, -18, 40, 3);
      box(jade, -12, -28, 24, 22); box("#7ea34e", -10, -26, 19, 16);
      box(dark, -6, -24, 10, 13); box(glow, -5, -23, 4, 6);
      box(gold, -4, -7, 8, 7); box(dark, -8, 0, 16, 3);
    } else if (minion.kind === "drifter") {
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(side * 23, -13); ctx.rotate(side * .19);
        box(dark, -8, -18, 16, 38); box(jade, -5, -14, 10, 25);
        for (let i = 0; i < 4; i++) box(dark, -4, -11 + i * 5, 8, 2);
        box(glow, -10, -20, 20, 4); box("#93d47d", -9, 16, 18, 4);
        ctx.restore();
      }
      box(jade, -17, -28, 34, 26); box(gold, -14, -25, 28, 20);
      box(dark, -10, -22, 20, 14); box("#777b58", -7, -20, 14, 10);
      box(glow, -11, -7, 7, 4); box(glow, 4, -7, 7, 4);
    } else {
      const guard = minion.kind === "guard";
      const stride = running ? Math.sin(frame * .22 + index * 1.45) * 12 : 0;
      for (const side of [-1, 1]) {
        ctx.strokeStyle = dark; ctx.lineWidth = guard ? 6 : 4;
        ctx.beginPath(); ctx.moveTo(side * 6, -44); ctx.lineTo(side * 8 + side * stride, -4); ctx.stroke();
        box(jade, side * 8 + side * stride - 4, -6, 8, 6);
        ctx.beginPath(); ctx.moveTo(side * 12, -68); ctx.lineTo(side * 22 - side * stride * .6, -33); ctx.stroke();
        box(jade, side * 22 - side * stride * .6 - 4, -37, 8, 12);
      }
      box(jade, -12, -72, 24, 29); box(gold, -10, -66, 20, 6); box(dark, -8, -53, 16, 5);
      box(gold, -12, -91, 24, 19); box(dark, -9, -86, 18, 12);
      box(glow, -7, -83, 5, 3); box(glow, 3, -83, 5, 3);
      box(jade, -3, -103, 5, 13);
      if (guard) {
        box(jade, -14, -99, 5, 12); box(jade, 9, -99, 5, 12);
        box(gold, -19, -74, 10, 11); box(gold, 9, -74, 10, 11);
        ctx.translate(-20 + stride * .5, -33); ctx.rotate(-.42);
        box(jade, -4, -19, 8, 36); box(dark, -14, -16, 14, 18);
        box(jade, -13, -14, 10, 12); box(gold, -11, -12, 6, 8);
      }
    }
    ctx.restore();
  });
}
