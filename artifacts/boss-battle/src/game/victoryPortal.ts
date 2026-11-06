import { ARENA_W, CANVAS_H, CANVAS_W, FLOOR_Y, PLATFORMS } from "./constants";
import type { Player } from "./types";

export type PortalTheme = "standard" | "sand_temple" | "sky_temple" | "ember_ascent" | "void_ascent" |
  "stone_dungeon" | "hive" | "web_cavern" | "hell_gate" | "machine_temple";
export type VictoryPortal = { x: number; feetY: number; destination: "exit" | "next" | "finish"; theme: PortalTheme };
export const PORTAL_STYLES: Record<PortalTheme, { title: string; color: string; dark: string; ascent?: boolean }> = {
  standard: { title: "ARENA PORTAL", color: "#67e8f9", dark: "#083b59" },
  sand_temple: { title: "ENTER THE SAND TEMPLE", color: "#fcd58b", dark: "#6b4626" },
  sky_temple: { title: "ENTER THE SKY TEMPLE", color: "#d6f5ff", dark: "#233b69" },
  ember_ascent: { title: "ASCEND FROM THE VOLCANO", color: "#fb923c", dark: "#581c13", ascent: true },
  void_ascent: { title: "ASCEND FROM THE VOID", color: "#d8b4fe", dark: "#2e1065", ascent: true },
  stone_dungeon: { title: "LEAVE THE GOLEM'S DUNGEON", color: "#bef264", dark: "#33443a" },
  hive: { title: "LEAVE THE HIVE", color: "#fbbf24", dark: "#713f12" },
  web_cavern: { title: "LEAVE THE SPIDER'S LAIR", color: "#e9d5ff", dark: "#42314e" },
  hell_gate: { title: "LEAVE HELL'S ARENA", color: "#f87171", dark: "#450a0a" },
  machine_temple: { title: "LEAVE THE ANCIENT TEMPLE", color: "#5eead4", dark: "#164e4a" },
};
export function portalThemeForBoss(bossId: string): PortalTheme {
  const themes: Record<string, PortalTheme> = {
    sandworm: "sand_temple", gorgath: "sky_temple", ignarath: "ember_ascent", void_leviathan: "void_ascent",
    temple_golem: "stone_dungeon", zyx: "hive", arachnia: "web_cavern", satan: "hell_gate", obliterator: "machine_temple",
  };
  return themes[bossId] ?? "standard";
}
export function createVictoryPortal(arena: string, floating: boolean, destination: VictoryPortal["destination"], bossId = "", voidMiddlePlatformY = PLATFORMS[1].y): VictoryPortal {
  const theme = portalThemeForBoss(bossId);
  const centered = ["sand_temple", "sky_temple", "ember_ascent", "void_ascent"].includes(theme);
  const left = ["stone_dungeon", "hive", "web_cavern", "hell_gate", "machine_temple"].includes(theme);
  const x = centered ? ARENA_W / 2 : left ? 65 : ARENA_W - 65;
  // The defeated Void Leviathan leaves its middle platform at its last height.
  // Use that surface for its centered ascent, rather than placing it over the abyss.
  if (arena === "void" && !floating) {
    if (centered) return { x, feetY: voidMiddlePlatformY, destination, theme };
    return { x: PLATFORMS[0].x + PLATFORMS[0].w / 2, feetY: PLATFORMS[0].y, destination, theme };
  }
  return { x, feetY: floating ? CANVAS_H / 2 + 46 : FLOOR_Y, destination, theme };
}
export function nearVictoryPortal(portal: VictoryPortal, player: Pick<Player, "pos" | "w" | "h">): boolean {
  return Math.abs(player.pos.x + player.w / 2 - portal.x) <= 70 &&
    Math.abs(player.pos.y + player.h / 2 - (portal.feetY - 46)) <= 75;
}
export function enterVictoryPortal(portal: VictoryPortal, player: Pick<Player, "pos" | "w" | "h">, jumpDown: boolean, wasJumpDown: boolean): boolean {
  return jumpDown && !wasJumpDown && nearVictoryPortal(portal, player);
}

// A departure is a short, input-locked animation; progression still belongs to GameEngine.
export function portalDeparture(portal: VictoryPortal, frame: number, fromX: number, fromY: number) {
  const ascending = PORTAL_STYLES[portal.theme].ascent === true;
  const duration = ascending ? 90 : 42;
  const progress = Math.max(0, Math.min(1, frame / duration));
  const eased = 1 - Math.pow(1 - progress, 3);
  return {
    x: fromX + (portal.x - fromX) * eased,
    y: ascending ? fromY - 180 * progress * progress : fromY + (portal.feetY - 46 - fromY) * eased,
    scale: ascending ? 1 - progress * 0.2 : 1 - progress * 0.65,
    alpha: Math.max(0, 1 - Math.max(0, progress - 0.4) / 0.6),
    complete: frame >= duration,
  };
}

function polygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>, fill: string, stroke?: string) {
  ctx.beginPath(); points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
}
function doorway(ctx: CanvasRenderingContext2D, x: number, floor: number, stone: string, light: string) {
  ctx.fillStyle = stone; ctx.fillRect(x - 40, floor - 103, 17, 103); ctx.fillRect(x + 23, floor - 103, 17, 103);
  ctx.fillRect(x - 46, floor - 111, 92, 16); ctx.fillRect(x - 44, floor - 5, 88, 8);
  ctx.strokeStyle = light; ctx.lineWidth = 1;
  for (let y = floor - 86; y < floor - 5; y += 20) {
    ctx.beginPath(); ctx.moveTo(x - 39, y); ctx.lineTo(x - 24, y); ctx.moveTo(x + 24, y); ctx.lineTo(x + 39, y); ctx.stroke();
  }
}
function gear(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(frame / 95); ctx.fillStyle = "#294440"; ctx.strokeStyle = color;
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-3, -18, 6, 7); }
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

export function drawVictoryPortal(ctx: CanvasRenderingContext2D, portal: VictoryPortal, frame: number, near: boolean, jumpLabel: string) {
  const path = portal.destination !== "exit";
  const style = PORTAL_STYLES[portal.theme];
  const color = portal.theme === "standard" && path ? "#fde68a" : style.color;
  const { x, feetY: floor } = portal;
  const centerY = floor - 46;
  ctx.save(); ctx.lineWidth = near ? 3 : 2;
  if (path) {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(253,230,138,${0.15 + i * 0.08})`;
      const pathX = x < CANVAS_W / 3 ? x + 145 - i * 25 : x - 145 + i * 25;
      ctx.fillRect(pathX, floor - 4, 19, 5);
    }
  }
  // Luminous interior is shared; architecture, particles and departure vary by boss.
  const glow = ctx.createLinearGradient(x - 25, floor - 100, x + 25, floor);
  glow.addColorStop(0, style.dark); glow.addColorStop(0.5, color); glow.addColorStop(1, style.dark);
  ctx.shadowColor = color; ctx.shadowBlur = 14 + Math.sin(frame / 12) * 4;
  ctx.globalAlpha = 0.65;
  ctx.fillStyle = glow;
  if (style.ascent) ctx.fillRect(x - 23, floor - 185, 46, 185);
  else { ctx.beginPath(); ctx.ellipse(x, centerY, 27, 45, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;

  switch (portal.theme) {
    case "sand_temple":
      doorway(ctx, x, floor, "#a57946", "#f6d49a");
      polygon(ctx, [[x - 51, floor - 111], [x, floor - 147], [x + 51, floor - 111]], "#d2a05b", color);
      ctx.strokeStyle = "#72502d";
      for (let i = -1; i <= 1; i++) { ctx.strokeRect(x + i * 24 - 7, floor - 108, 14, 8); }
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, floor - 125, 6, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 10; i++) { const t = (frame * 0.3 + i * 13) % 80; ctx.fillRect(x - 42 + i * 9, floor - t / 4, 2, 2); }
      break;
    case "sky_temple":
      doorway(ctx, x, floor, "#dbe9ed", "#8ab4d7");
      polygon(ctx, [[x - 51, floor - 111], [x, floor - 141], [x + 51, floor - 111]], "#a4bad5", "#fde68a");
      ctx.fillStyle = "rgba(225,245,255,.7)";
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x - 38 + i * 19, floor + 1, 17, 6 + i % 2 * 3, 0, 0, Math.PI * 2); ctx.fill(); }
      polygon(ctx, [[x + 2, floor - 136], [x - 8, floor - 120], [x, floor - 120], [x - 3, floor - 108], [x + 10, floor - 125], [x + 3, floor - 125]], "#fde68a");
      break;
    case "ember_ascent":
    case "void_ascent": {
      const ember = portal.theme === "ember_ascent";
      ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 14;
      for (let i = 0; i < 4; i++) {
        const rise = (frame * 1.4 + i * 44) % 175;
        ctx.globalAlpha = 1 - rise / 210;
        ctx.beginPath(); ctx.ellipse(x, floor - rise, 28 - rise / 15, 5, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      for (let i = 0; i < 15; i++) {
        const rise = (frame * (ember ? 1.1 : 0.6) + i * 17) % 175;
        const px = x + Math.sin(i * 2 + frame / 30) * 28;
        ctx.fillStyle = i % 3 ? color : "#fff"; ctx.fillRect(px, floor - rise, ember ? 2 : 3, ember ? 5 : 2);
      }
      polygon(ctx, [[x - 38, floor], [x - 27, floor - 12], [x - 12, floor - 7], [x, floor - 13], [x + 17, floor - 5], [x + 36, floor], [x + 30, floor + 7], [x - 31, floor + 7]], ember ? "#492222" : "#34234f", color);
      for (let i = 0; i < 3; i++) {
        const y = floor - 45 - i * 37 - (frame / 3 % 15);
        ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(x - 9, y + 6); ctx.lineTo(x, y - 3); ctx.lineTo(x + 9, y + 6); ctx.stroke();
      }
      break;
    }
    case "stone_dungeon":
      doorway(ctx, x, floor, "#65705d", "#adbd80");
      polygon(ctx, [[x - 46, floor - 111], [x - 22, floor - 128], [x + 22, floor - 128], [x + 46, floor - 111]], "#7e8969", color);
      ctx.fillStyle = "#80a34b"; ctx.fillRect(x - 39, floor - 75, 7, 24); ctx.fillRect(x + 31, floor - 98, 9, 35);
      ctx.fillStyle = color; ctx.fillRect(x - 4, floor - 122, 8, 8);
      break;
    case "hive":
      for (let i = 0; i < 10; i++) {
        const angle = i / 10 * Math.PI * 2;
        const hx = x + Math.cos(angle) * 35, hy = centerY + Math.sin(angle) * 52;
        polygon(ctx, Array.from({ length: 6 }, (_, j): [number, number] => [hx + Math.cos(j * Math.PI / 3) * 12, hy + Math.sin(j * Math.PI / 3) * 12]), "#9c6316", color);
      }
      ctx.fillStyle = "#fbbf24";
      for (let i = 0; i < 3; i++) { ctx.fillRect(x - 24 + i * 24, floor - 91, 4, 7 + i * 4); }
      break;
    case "web_cavern":
      doorway(ctx, x, floor, "#4d4458", "#9d8eaf");
      ctx.strokeStyle = "#eee7ff"; ctx.lineWidth = 1;
      for (const side of [-1, 1]) {
        const ax = x + side * 39, ay = floor - 104;
        for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - side * (8 + i * 8), ay + (4 - i) * 9); ctx.stroke(); }
        for (let row = 1; row <= 3; row++) { ctx.beginPath(); ctx.moveTo(ax - side * row * 11, ay); ctx.quadraticCurveTo(ax - side * row * 8, ay + row * 8, ax, ay + row * 12); ctx.stroke(); }
      }
      break;
    case "hell_gate":
      doorway(ctx, x, floor, "#34191d", "#b91c1c");
      for (const side of [-1, 1]) {
        polygon(ctx, [[x + side * 28, floor - 106], [x + side * 44, floor - 138], [x + side * 42, floor - 100]], "#661b23", color);
        for (let i = 0; i < 3; i++) {
          const px = x + side * (29 + i * 6);
          ctx.strokeStyle = "#f87171"; ctx.beginPath(); ctx.moveTo(px, floor - 6); ctx.lineTo(px, floor - 86); ctx.stroke();
        }
      }
      for (let i = 0; i < 6; i++) {
        const px = x - 37 + i * 15;
        polygon(ctx, [[px - 5, floor], [px + Math.sin(frame / 10 + i) * 5, floor - 14 - i % 2 * 9], [px + 5, floor]], i % 2 ? "#fb923c" : "#dc2626");
      }
      break;
    case "machine_temple":
      doorway(ctx, x, floor, "#3b5250", "#5eead4");
      ctx.strokeStyle = color;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x + side * 24, floor - 83); ctx.lineTo(x + side * 35, floor - 60); ctx.lineTo(x + side * 24, floor - 30); ctx.stroke();
        gear(ctx, x + side * 37, floor - 104, frame * side, color);
      }
      ctx.fillStyle = color; for (let i = 0; i < 3; i++) ctx.fillRect(x - 15 + i * 12, floor - 109, 5, 5);
      break;
    default:
      ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.ellipse(x, centerY, 27, 45, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
  }

  ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.textAlign = "center"; ctx.font = "bold 13px monospace";
  const title = style.title;
  const route = portal.destination === "next" ? "PATH TO NEXT BOSS" : portal.destination === "finish" ? "COMPLETE THE RUN" : "EXIT ARENA";
  const width = Math.max(206, Math.min(270, ctx.measureText(title).width + 20));
  const labelX = Math.max(width / 2 + 12, Math.min(CANVAS_W - width / 2 - 12, x));
  const labelY = floor - (style.ascent ? 229 : 184);
  ctx.fillStyle = "rgba(2,6,23,.88)"; ctx.fillRect(labelX - width / 2, labelY, width, 40);
  ctx.fillStyle = color; ctx.fillText(title, labelX, labelY + 16);
  ctx.font = "bold 10px monospace"; ctx.fillStyle = path ? "#fde68a" : "#cbd5e1"; ctx.fillText(route, labelX, labelY + 32);
  if (near) {
    const action = style.ascent ? "ASCEND" : portal.theme === "sand_temple" || portal.theme === "sky_temple" ? "ENTER" : "EXIT";
    ctx.fillStyle = "rgba(2,6,23,.9)"; ctx.fillRect(labelX - width / 2, floor + 8, width, 28);
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px monospace"; ctx.fillText(`${jumpLabel} · ${action}`, labelX, floor + 27);
  }
  ctx.restore();
}
