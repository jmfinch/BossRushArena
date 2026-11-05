import { CANVAS_H, CANVAS_W, FLOOR_Y, PLATFORMS } from "./constants";
import type { Player } from "./types";

export type VictoryPortal = { x: number; feetY: number; destination: "exit" | "next" | "finish" };
export function createVictoryPortal(arena: string, floating: boolean, destination: VictoryPortal["destination"]): VictoryPortal {
  // Void has no floor: keep the exit on the static left platform.
  if (arena === "void" && !floating) return { x: PLATFORMS[0].x + PLATFORMS[0].w / 2, feetY: PLATFORMS[0].y, destination };
  return { x: CANVAS_W - 65, feetY: floating ? CANVAS_H / 2 + 46 : FLOOR_Y, destination };
}
export function nearVictoryPortal(portal: VictoryPortal, player: Pick<Player, "pos" | "w" | "h">): boolean {
  return Math.abs(player.pos.x + player.w / 2 - portal.x) <= 70 &&
    Math.abs(player.pos.y + player.h / 2 - (portal.feetY - 46)) <= 75;
}
export function enterVictoryPortal(portal: VictoryPortal, player: Pick<Player, "pos" | "w" | "h">, jumpDown: boolean, wasJumpDown: boolean): boolean {
  return jumpDown && !wasJumpDown && nearVictoryPortal(portal, player);
}
export function drawVictoryPortal(ctx: CanvasRenderingContext2D, portal: VictoryPortal, frame: number, near: boolean, jumpLabel: string) {
  const path = portal.destination !== "exit";
  const color = path ? "#fde68a" : "#67e8f9";
  const centerY = portal.feetY - 46;
  ctx.save();
  if (path) {
    // A warm, illuminated path replaces the blue exit portal during a run.
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = `rgba(253,230,138,${0.15 + i * 0.08})`;
      ctx.fillRect(portal.x - 145 + i * 25, portal.feetY - 4, 19, 5);
    }
  }
  ctx.shadowColor = color; ctx.shadowBlur = 18 + Math.sin(frame / 12) * 5;
  ctx.strokeStyle = color; ctx.lineWidth = near ? 5 : 3;
  ctx.fillStyle = path ? "rgba(120,80,10,.38)" : "rgba(8,90,140,.5)";
  ctx.beginPath(); ctx.ellipse(portal.x, centerY, 27, 45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const angle = frame / 35 + i * Math.PI / 6;
    const x = portal.x + Math.cos(angle) * 21;
    const y = centerY + Math.sin(angle) * 37;
    ctx.fillStyle = color; ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
  }
  ctx.shadowBlur = 0; ctx.textAlign = "right"; ctx.font = "bold 14px monospace";
  const title = portal.destination === "next" ? "PATH TO NEXT BOSS" : portal.destination === "finish" ? "COMPLETE THE RUN" : "EXIT ARENA";
  const titleX = Math.min(CANVAS_W - 15, portal.x + 38);
  ctx.fillStyle = "rgba(2,6,23,.86)";
  ctx.fillRect(titleX - 225, portal.feetY - 123, 230, 28);
  ctx.fillStyle = color; ctx.fillText(title, titleX, portal.feetY - 104);
  if (near) {
    ctx.fillStyle = "rgba(2,6,23,.9)";
    ctx.fillRect(titleX - 225, portal.feetY + 8, 230, 28);
    ctx.fillStyle = "#fff"; ctx.fillText(`${jumpLabel} · ENTER`, titleX, portal.feetY + 27);
  }
  ctx.restore();
}
