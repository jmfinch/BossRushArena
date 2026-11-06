export const CANVAS_W = 960;
export const CANVAS_H = 540;
export const FLOOR_Y = CANVAS_H - 80;
export const GRAVITY = 0.55;
export const PLAYER_SPEED = 4.5;
export const PLAYER_JUMP = -13;
export const PLAYER_MAX_HP = 100;
export const SHOOT_COOLDOWN = 18;
export const PLAYER_BULLET_SPEED = 14;
export const PLAYER_BULLET_DAMAGE = 10;

export const PLATFORMS: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 80,  y: FLOOR_Y - 110, w: 140, h: 14 },
  { x: 380, y: FLOOR_Y - 150, w: 180, h: 14 },
  { x: 720, y: FLOOR_Y - 110, w: 140, h: 14 },
];

// The canvas stays 960px wide; combat uses a separate world width.
// There is one active GameEngine. Configure before creating its player/boss state.
export const WIDE_ARENA_W = 1440;
export let ARENA_W = CANVAS_W;
export function arenaWidthForBoss(bossId: string, training = false): number {
  return bossId === "calamitas" || training ? CANVAS_W : WIDE_ARENA_W;
}
export function configureArenaWorld(bossId: string, training = false): number {
  const width = arenaWidthForBoss(bossId, training);
  if (ARENA_W !== width) {
    ARENA_W = width;
    PLATFORMS.splice(0, PLATFORMS.length,
      { x: 80, y: FLOOR_Y - 110, w: 140, h: 14 },
      { x: width === CANVAS_W ? 380 : width / 2 - 90, y: FLOOR_Y - 150, w: 180, h: 14 },
      { x: width - 240, y: FLOOR_Y - 110, w: 140, h: 14 },
    );
  }
  return width;
}
export function arenaCameraTarget(focusX: number, worldWidth = ARENA_W): number {
  return Math.max(0, Math.min(worldWidth - CANVAS_W, focusX - CANVAS_W / 2));
}
export function voidBridgePlatforms(): Array<{ x: number; y: number; w: number; h: number }> {
  if (ARENA_W <= CANVAS_W) return [];
  // Keep the three original anchor platforms (the middle one can move),
  // and bridge their widened gaps with static surfaces at the side-platform height.
  return [0, 1].map(index => {
    const left = PLATFORMS[index], right = PLATFORMS[index + 1];
    return { x: (left.x + left.w + right.x) / 2 - 70, y: FLOOR_Y - 110, w: 140, h: 14 };
  });
}
