import { test } from "node:test";
import assert from "node:assert/strict";
import { createVictoryPortal, enterVictoryPortal, nearVictoryPortal, portalDeparture, portalThemeForBoss, PORTAL_STYLES } from "./victoryPortal";
import { CANVAS_W, FLOOR_Y, PLATFORMS } from "./constants";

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


test("each requested boss selects its own architecture, with a safe default", () => {
  const expected = {
    sandworm: "sand_temple", gorgath: "sky_temple", ignarath: "ember_ascent", void_leviathan: "void_ascent",
    temple_golem: "stone_dungeon", zyx: "hive", arachnia: "web_cavern", satan: "hell_gate", obliterator: "machine_temple",
  };
  for (const [boss, theme] of Object.entries(expected)) assert.equal(portalThemeForBoss(boss), theme);
  assert.equal(portalThemeForBoss("ukko"), "standard");
  assert.equal(portalThemeForBoss("unknown"), "standard");
});
test("themed exits preserve run routing and the fresh Jump requirement", () => {
  for (const boss of ["sandworm", "gorgath", "ignarath", "void_leviathan", "temple_golem", "zyx", "arachnia", "satan", "obliterator"]) {
    for (const destination of ["exit", "next", "finish"] as const) {
      const portal = createVictoryPortal("standard", false, destination, boss);
      const player = { pos: { x: portal.x - 14, y: portal.feetY - 44 }, w: 28, h: 44 };
      assert.equal(portal.destination, destination);
      assert.equal(enterVictoryPortal(portal, player, true, false), true);
      assert.equal(enterVictoryPortal(portal, player, true, true), false);
    }
  }
});
test("ascent moves upward before completion; doorways draw the player inward", () => {
  for (const boss of ["ignarath", "void_leviathan"]) {
    const portal = createVictoryPortal("standard", false, "next", boss);
    assert.equal(PORTAL_STYLES[portal.theme].ascent, true);
    const start = portalDeparture(portal, 0, 850, 438);
    const middle = portalDeparture(portal, 45, 850, 438);
    const end = portalDeparture(portal, 90, 850, 438);
    assert.equal(start.y, 438); assert.equal(start.alpha, 1);
    assert.ok(middle.y < start.y); assert.equal(middle.complete, false);
    assert.equal(end.y, 258); assert.equal(end.x, portal.x);
    assert.equal(end.complete, true); assert.equal(end.alpha, 0);
  }
  const door = createVictoryPortal("standard", false, "exit", "sandworm");
  const end = portalDeparture(door, 42, 840, 438);
  assert.equal(end.x, door.x); assert.equal(end.y, door.feetY - 46);
  assert.ok(end.scale < 1); assert.equal(end.complete, true);
});


test("temple entrances and ascent portals are centered in every run mode", () => {
  for (const boss of ["sandworm", "gorgath", "ignarath", "void_leviathan"]) {
    for (const destination of ["exit", "next", "finish"] as const) {
      assert.equal(createVictoryPortal("standard", false, destination, boss).x, CANVAS_W / 2);
      assert.equal(createVictoryPortal("ocean", true, destination, boss).x, CANVAS_W / 2);
    }
  }
});
test("dungeon exits stay on the left; ordinary portals keep their existing position", () => {
  for (const boss of ["temple_golem", "zyx", "arachnia", "satan", "obliterator"]) {
    const portal = createVictoryPortal("standard", false, "next", boss);
    assert.equal(portal.x, 65); assert.equal(portal.feetY, FLOOR_Y);
  }
  assert.equal(createVictoryPortal("standard", false, "exit", "ukko").x, CANVAS_W - 65);
});
test("the centered void ascent follows the stopped middle platform height", () => {
  const portal = createVictoryPortal("void", false, "next", "void_leviathan", 265);
  assert.equal(portal.x, CANVAS_W / 2); assert.equal(portal.feetY, 265);
  assert.ok(portal.x > PLATFORMS[1].x && portal.x < PLATFORMS[1].x + PLATFORMS[1].w);
  const player = { pos: { x: portal.x - 14, y: 265 - 44 }, w: 28, h: 44 };
  assert.equal(enterVictoryPortal(portal, player, true, false), true);
});
