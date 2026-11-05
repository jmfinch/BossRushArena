import { test } from "node:test";
import assert from "node:assert/strict";
import { compatiblePad, emptyControllerInput, readController, rising, stick } from "./controllerInput";
import { createWeaponAttack } from "./weapons";
import type { Player } from "./types";
const pad = (buttons: number[] = [], axes = [0, 0, 0, 0], mapping = "standard", id = "Xbox") => ({
  buttons: Array.from({ length: 17 }, (_, index) => ({ pressed: buttons.includes(index), value: buttons.includes(index) ? 1 : 0, touched: false })),
  axes, mapping, id, connected: true, index: 0, timestamp: 0, vibrationActuator: null,
}) as unknown as Gamepad;
test("radial dead zone removes drift and preserves proportional movement", () => {
  assert.deepEqual(stick(0.1, -0.1), [0, 0]);
  assert.ok(Math.abs(stick(0.6, 0)[0] - 0.5) < 1e-9);
  assert.equal(Math.hypot(...stick(1, 1)), 1);
  assert.deepEqual(stick(NaN, 1), [0, 0]);
});
test("Xbox USB fallback accepts GameSir with empty mapping but rejects unknown layouts", () => {
  assert.equal(compatiblePad(pad([], undefined, "", "GameSir T4n Lite")), true);
  assert.equal(compatiblePad(pad([], undefined, "", "Unknown joystick")), false);
  assert.equal(compatiblePad(null), false);
  assert.equal(compatiblePad({ ...pad(), connected: false }), false);
});
test("Xbox buttons, analog trigger values, and d-pad map to separate actions", () => {
  const p = pad([0, 1, 2, 3, 4, 5, 8, 9, 13, 14]);
  const state = readController(p);
  for (const action of ["jump", "dodge", "shoot", "ability", "previousWeapon", "nextWeapon", "toggleMode", "pause", "back", "confirm", "restart"] as const) assert.equal(state[action], true, action);
  assert.equal(state.moveX, -1); assert.equal(state.moveY, 1);
  const trigger = pad(); trigger.buttons[7] = { pressed: false, value: 0.8, touched: true };
  assert.equal(readController(trigger).shoot, true);
  assert.equal(readController(pad([6])).ability, true);
  assert.deepEqual(readController(pad()), emptyControllerInput());
});
test("button edges fire once and re-arm after release", () => {
  assert.equal(rising(true, false), true);
  assert.equal(rising(true, true), false);
  assert.equal(rising(false, true), false);
  assert.equal(rising(true, false), true);
});
test("right stick aims projectiles while melee attacks keep their facing", () => {
  const player = { pos: { x: 100, y: 100 }, w: 28, h: 44, facing: 1 } as Player;
  let id = 0;
  const bow = createWeaponAttack("bow", player, 10, false, () => ++id, { x: 0, y: -1 })[0];
  assert.equal(bow.vel.x, 0); assert.equal(bow.vel.y, -18);
  const melee = createWeaponAttack("sword", player, 10, false, () => ++id, { x: 0, y: -1 })[0];
  assert.equal(melee.vel.x, 1); assert.equal(melee.vel.y, 0);
  const normal = createWeaponAttack("hand_cannon", player, 10, false, () => ++id)[0];
  assert.equal(normal.vel.x, 14); assert.equal(normal.vel.y, 0);
});

test("stick and D-pad up are movement, while only A requests a jump", () => {
  const stickUp = readController(pad([], [0, -1, 0, 0]));
  assert.equal(stickUp.up, true); assert.equal(stickUp.jump, false);
  const dpadUp = readController(pad([12]));
  assert.equal(dpadUp.up, true); assert.equal(dpadUp.jump, false);
  const a = readController(pad([0]));
  assert.equal(a.jump, true); assert.equal(a.up, false); assert.equal(a.moveY, 0);
});
