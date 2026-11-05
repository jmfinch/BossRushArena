import { test } from "node:test";
import assert from "node:assert/strict";
import { createVictoryPortal, enterVictoryPortal, nearVictoryPortal } from "./victoryPortal";
import { FLOOR_Y, PLATFORMS } from "./constants";

test("normal exits stand on the arena floor and run paths keep their destination", () => {
  const exit = createVictoryPortal("standard", false, "exit");
  assert.equal(exit.feetY, FLOOR_Y); assert.equal(exit.destination, "exit");
  assert.equal(createVictoryPortal("standard", false, "next").destination, "next");
  assert.equal(createVictoryPortal("standard", false, "finish").destination, "finish");
});
test("void exits use a real static platform; floating arenas use a reachable height", () => {
  const portal = createVictoryPortal("void", false, "exit");
  assert.equal(portal.feetY, PLATFORMS[0].y);
  assert.ok(portal.x > PLATFORMS[0].x && portal.x < PLATFORMS[0].x + PLATFORMS[0].w);
  assert.ok(createVictoryPortal("ocean", true, "next").feetY < FLOOR_Y);
});
test("only a fresh Jump press beside the portal enters it", () => {
  const portal = createVictoryPortal("standard", false, "exit");
  const player = { pos: { x: portal.x - 14, y: portal.feetY - 44 }, w: 28, h: 44 };
  assert.equal(nearVictoryPortal(portal, player), true);
  assert.equal(enterVictoryPortal(portal, player, false, false), false);
  assert.equal(enterVictoryPortal(portal, player, true, true), false);
  assert.equal(enterVictoryPortal(portal, player, true, false), true);
  assert.equal(enterVictoryPortal(portal, { ...player, pos: { x: 50, y: player.pos.y } }, true, false), false);
  assert.equal(enterVictoryPortal(portal, { ...player, pos: { x: player.pos.x, y: 0 } }, true, false), false);
});
