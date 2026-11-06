import { test } from "node:test";
import assert from "node:assert/strict";
import { ARENA_W, CANVAS_W, CANVAS_H, FLOOR_Y, PLATFORMS, WIDE_ARENA_W, arenaCameraTarget, arenaWidthForBoss, configureArenaWorld, voidBridgePlatforms } from "./constants";
import { ALL_BOSSES, createBossState } from "./bosses";
import { arceus } from "./arceus";
import { createVictoryPortal, enterVictoryPortal } from "./victoryPortal";

test("all other bosses get 50% wider worlds while the viewport, training, and Calamitas stay unchanged", () => {
  for (const boss of [...ALL_BOSSES, arceus]) {
    assert.equal(arenaWidthForBoss(boss.id), boss.id === "calamitas" ? CANVAS_W : WIDE_ARENA_W);
  }
  assert.equal(arenaWidthForBoss("training_dummy", true), CANVAS_W);
  assert.equal(CANVAS_W, 960); assert.equal(CANVAS_H, 540);
});
test("boss spawning and platform positions use the active world rather than the visible canvas", () => {
  const original = PLATFORMS.map(p => ({ ...p }));
  try {
    configureArenaWorld("ukko");
    assert.equal(ARENA_W, 1440);
    const boss = createBossState(ALL_BOSSES.find(b => b.id === "ukko")!);
    assert.ok(boss.pos.x > CANVAS_W); assert.ok(boss.pos.x + boss.def.w < ARENA_W);
    assert.equal(PLATFORMS[1].x + PLATFORMS[1].w / 2, ARENA_W / 2);
    assert.ok(PLATFORMS[2].x > CANVAS_W);
    configureArenaWorld("calamitas");
    assert.equal(ARENA_W, CANVAS_W); assert.deepEqual(PLATFORMS, original);
  } finally { configureArenaWorld("calamitas"); }
});
test("camera follows the player and clamps to both arena edges", () => {
  assert.equal(arenaCameraTarget(80, 1440), 0);
  assert.equal(arenaCameraTarget(720, 1440), 240);
  assert.equal(arenaCameraTarget(1400, 1440), 480);
  assert.equal(arenaCameraTarget(900, 960), 0);
});
test("extra void platforms make every expanded gap jumpable", () => {
  try {
    configureArenaWorld("void_leviathan");
    const platforms = [...PLATFORMS, ...voidBridgePlatforms()].sort((a, b) => a.x - b.x);
    assert.equal(platforms.length, 5);
    for (let i = 1; i < platforms.length; i++) {
      const gap = platforms[i].x - (platforms[i - 1].x + platforms[i - 1].w);
      assert.ok(gap <= 140, `void gap ${i} must remain reachable`);
      assert.ok(Math.abs(platforms[i].y - platforms[i - 1].y) <= 40);
    }
    configureArenaWorld("calamitas"); assert.deepEqual(voidBridgePlatforms(), []);
  } finally { configureArenaWorld("calamitas"); }
});
test("wide-arena exits retain their side, center, screen visibility, and Jump interaction", () => {
  try {
    configureArenaWorld("sandworm");
    assert.equal(createVictoryPortal("desert", false, "next", "sandworm").x, 720);
    assert.equal(createVictoryPortal("standard", false, "next", "temple_golem").x, 65);
    const exit = createVictoryPortal("forest", false, "exit", "ukko");
    assert.equal(exit.x, ARENA_W - 65);
    const camera = arenaCameraTarget(exit.x);
    assert.ok(exit.x - camera > 0 && exit.x - camera < CANVAS_W);
    const player = { pos: { x: exit.x - 14, y: FLOOR_Y - 44 }, w: 28, h: 44 };
    assert.equal(enterVictoryPortal(exit, player, true, false), true);
    assert.equal(enterVictoryPortal(exit, player, true, true), false);
  } finally { configureArenaWorld("calamitas"); }
});
