import { ALL_BOSSES } from "./bosses";
import { CANVAS_W } from "./constants";

export function calamitasSpectators() {
  return ALL_BOSSES.filter(boss => boss.id !== "calamitas").map(boss => ({
    id: boss.id,
    label: boss.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).map(word => word[0]).join("").slice(0, 3).toUpperCase(),
    color: boss.phases[0]?.glowColor ?? "#ef4444",
  }));
}
export function drawCalamitasSpectators(ctx: CanvasRenderingContext2D, frame: number, cameraX = 0) {
  ctx.save();
  // Two banks of onlookers flank the large orb, below the HUD and clear of its core.
  calamitasSpectators().forEach((watcher, index) => {
    const column = Math.floor(index % 6 / 2);
    const right = index % 2 === 1;
    const x = (right ? CANVAS_W - 70 - column * 90 : 70 + column * 90)
      - cameraX * 0.01 + Math.sin(frame * 0.015 + index) * 3;
    const y = 94 + Math.floor(index / 6) * 44 + Math.cos(frame * 0.02 + index) * 2;
    const aura = ctx.createRadialGradient(x, y - 4, 1, x, y - 4, 20);
    aura.addColorStop(0, "#ffffff"); aura.addColorStop(0.35, watcher.color); aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.25; ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(x, y - 4, 20, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.85; ctx.fillStyle = "#100917";
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x - 11, y - 2); ctx.lineTo(x - 8, y + 14);
    ctx.lineTo(x + 8, y + 14); ctx.lineTo(x + 11, y - 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 14, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.85 + Math.sin(frame * 0.04 + index) * 0.1;
    ctx.shadowColor = watcher.color; ctx.shadowBlur = 8; ctx.fillStyle = watcher.color;
    ctx.beginPath(); ctx.arc(x - 2, y - 14, 1.2, 0, Math.PI * 2); ctx.arc(x + 2, y - 14, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 0.7; ctx.font = "bold 8px monospace";
    ctx.textAlign = "center"; ctx.fillStyle = "#fca5a5"; ctx.fillText(watcher.label, x, y + 25);
  });
  ctx.restore();
}
