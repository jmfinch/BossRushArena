import type { Player, Projectile, WeaponType } from "./types";

export const WEAPONS: Record<WeaponType, {
  name: string; icon: string; detail: string; accent: string;
  damage: number; cooldown: number;
}> = {
  sword: { name: "Sword", icon: "⚔️", detail: "10 damage • X: Great Slash", accent: "#fbbf24", damage: 10, cooldown: 18 },
  hand_cannon: { name: "Hand Cannon", icon: "🔫", detail: "10 damage • X: Big Shot", accent: "#38bdf8", damage: 10, cooldown: 18 },
  daggers: { name: "Daggers", icon: "🗡️", detail: "6 damage • Fast strikes • X: Shadow Dash", accent: "#a78bfa", damage: 6, cooldown: 9 },
  greatsword: { name: "Greatsword", icon: "⚔️", detail: "24 damage • Heavy swings • X: Cleaving Wave", accent: "#fb923c", damage: 24, cooldown: 40 },
  spear: { name: "Spear", icon: "🔱", detail: "14 damage • Long thrust • X: Spear Throw", accent: "#2dd4bf", damage: 14, cooldown: 24 },
  bow: { name: "Bow & Arrows", icon: "🏹", detail: "16 damage • 5 arrows • 3s refill • X: Power Arrow", accent: "#a3e635", damage: 16, cooldown: 22 },
  staff: { name: "Staff", icon: "🪄", detail: "12 damage • Magic bolts • X: Arcane Burst", accent: "#e879f9", damage: 12, cooldown: 24 },
};
export const BOW_CAPACITY = 5;
export const BOW_RELOAD_FRAMES = 180;
export type BowState = { arrows: number; reloadFrames: number };
export function tickBow(state: BowState, elapsedMs = 1000 / 60): void {
  if (state.reloadFrames <= 0) return;
  state.reloadFrames = Math.max(0, state.reloadFrames - elapsedMs * 60 / 1000);
  if (state.reloadFrames < 0.00001) { state.reloadFrames = 0; state.arrows = BOW_CAPACITY; }
}
export function spendArrow(state: BowState): boolean {
  if (state.arrows <= 0 || state.reloadFrames > 0) return false;
  state.arrows--;
  if (state.arrows === 0) state.reloadFrames = BOW_RELOAD_FRAMES;
  return true;
}

export function createWeaponAttack(
  weapon: WeaponType, player: Player, damage: number, special: boolean, nextId: () => number, aim?: { x: number; y: number }
): Projectile[] {
  const facing = player.facing;
  const canAim = weapon === "hand_cannon" || weapon === "bow" || weapon === "staff" || (weapon === "spear" && special);
  const magnitude = aim ? Math.hypot(aim.x, aim.y) : 0;
  const direction = canAim && aim && magnitude > 0 ? { x: aim.x / magnitude, y: aim.y / magnitude } : { x: facing, y: 0 };
  const x = player.pos.x + player.w / 2;
  const y = player.pos.y + player.h / 2;
  const shot = (offset: number, speed: number, radius: number, life: number, type: Projectile["type"], color: string, vy = 0): Projectile => ({
    id: nextId(), pos: { x: x + direction.x * offset, y: y + direction.y * offset }, vel: { x: direction.x * speed - direction.y * vy, y: direction.y * speed + direction.x * vy },
    radius, damage, color, fromBoss: false, life, type,
  });
  switch (weapon) {
    case "sword": return [shot(special ? 38 : 30, special ? 15 : 1, special ? 34 : 28, special ? 18 : 3, special ? "great_slash" : "slash", "#fbbf24")];
    case "daggers": return [shot(special ? 35 : 22, special ? 12 : 1, special ? 24 : 20, special ? 12 : 3, "slash", "#c4b5fd")];
    case "greatsword": return [shot(42, special ? 10 : 1, special ? 46 : 42, special ? 30 : 5, "great_slash", "#fb923c")];
    case "spear": return [shot(62, special ? 18 : 1, special ? 12 : 18, special ? 70 : 4, "spear", "#5eead4")];
    case "bow": return [shot(20, special ? 24 : 18, special ? 10 : 5, 100, "arrow", special ? "#fde047" : "#d9f99d")];
    case "staff": return special
      ? [-3.2, 0, 3.2].map(vy => shot(22, 11, 13, 110, "magic", "#f0abfc", vy))
      : [shot(22, 10, 8, 120, "magic", "#e879f9")];
    case "hand_cannon": return [shot(special ? 22 : 16, special ? 18.9 : 14, special ? 17 : 6, 120, special ? "big_orb" : "normal", special ? "#f59e0b" : "#a5f3fc")];
  }
}

