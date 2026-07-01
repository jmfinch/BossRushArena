export const CANVAS_W = 960;
export const CANVAS_H = 540;
export const FLOOR_Y = CANVAS_H - 80;
export const GRAVITY = 0.55;
export const PLAYER_SPEED = 4.5;
export const PLAYER_JUMP = -13;
export const PLAYER_MAX_HP = 120;
export const SHOOT_COOLDOWN = 18;
export const PLAYER_BULLET_SPEED = 14;
export const PLAYER_BULLET_DAMAGE = 10;

export const PLATFORMS: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 80,  y: FLOOR_Y - 110, w: 140, h: 14 },
  { x: 380, y: FLOOR_Y - 150, w: 180, h: 14 },
  { x: 720, y: FLOOR_Y - 110, w: 140, h: 14 },
];
