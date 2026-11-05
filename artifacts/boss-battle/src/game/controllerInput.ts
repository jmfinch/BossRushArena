export type ControlMode = "browser" | "controller";
export type ControllerInput = {
  left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean;
  shoot: boolean; ability: boolean; dodge: boolean; nextWeapon: boolean; previousWeapon: boolean;
  pause: boolean; back: boolean; confirm: boolean; restart: boolean; toggleMode: boolean;
  moveX: number; moveY: number; aimX: number; aimY: number;
};
export const emptyControllerInput = (): ControllerInput => ({
  left: false, right: false, up: false, down: false, jump: false, shoot: false,
  ability: false, dodge: false, nextWeapon: false, previousWeapon: false,
  pause: false, back: false, confirm: false, restart: false, toggleMode: false,
  moveX: 0, moveY: 0, aimX: 0, aimY: 0,
});

// Radial dead zone, rescaled so small deflections produce small movements.
export function stick(x = 0, y = 0, deadZone = 0.2): [number, number] {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return [0, 0];
  const magnitude = Math.hypot(x, y);
  if (magnitude <= deadZone) return [0, 0];
  const strength = Math.min(1, (magnitude - deadZone) / (1 - deadZone));
  return [x / magnitude * strength, y / magnitude * strength];
}
export function readController(pad: Pick<Gamepad, "buttons" | "axes">): ControllerInput {
  const pressed = (i: number) => !!pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.5;
  const [sx, sy] = stick(pad.axes[0], pad.axes[1]);
  const [aimX, aimY] = stick(pad.axes[2], pad.axes[3]);
  const dx = Number(pressed(15)) - Number(pressed(14));
  const dy = Number(pressed(13)) - Number(pressed(12));
  const moveX = dx || sx, moveY = dy || sy;
  return {
    left: moveX < 0, right: moveX > 0, up: moveY < 0 || pressed(0), down: moveY > 0,
    jump: pressed(0), shoot: pressed(2) || pressed(7), ability: pressed(3) || pressed(6),
    dodge: pressed(1), previousWeapon: pressed(4), nextWeapon: pressed(5),
    pause: pressed(9), back: pressed(1), confirm: pressed(0), restart: pressed(2), toggleMode: pressed(8),
    moveX, moveY, aimX, aimY,
  };
}
export function rising(current: boolean, previous: boolean): boolean { return current && !previous; }
export function compatiblePad(pad: Gamepad | null): pad is Gamepad {
  // Some Xbox-compatible USB drivers expose an empty mapping despite the Xbox layout.
  return !!pad && pad.connected && (pad.mapping === "standard" ||
    (/xbox|xinput|gamesir|t4n|045e/i.test(pad.id) && pad.buttons.length >= 10 && pad.axes.length >= 2));
}
