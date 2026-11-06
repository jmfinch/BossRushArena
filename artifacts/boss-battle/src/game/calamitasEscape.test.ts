import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceCalamitasEscape, beginCalamitasExplosion, calamitasExitPortal, calamitasInstability, calamitasPlatforms, calamitasWhiteout, CALAMITAS_MAIN_PLATFORM, createCalamitasEscape, ESCAPE_CUTSCENE_MS, ESCAPE_RISE_MS, type CalamitasEscape } from "./calamitasEscape";
import { CANVAS_W, CANVAS_H, FLOOR_Y } from "./constants";
function tick(state: CalamitasEscape, ms: number, x = 500, feet = FLOOR_Y) {
  for (let elapsed = 0; elapsed < ms; elapsed += 50) advanceCalamitasEscape(state, Math.min(50, ms - elapsed), x, feet);
}
test("Calamitas fights on a bounded floating island with real collision surfaces", () => {
  const [floor] = calamitasPlatforms(null);
  assert.equal(floor.y, FLOOR_Y); assert.ok(floor.x > 0); assert.ok(floor.x + floor.w < CANVAS_W);
  assert.ok(floor.y + floor.h < CANVAS_H); assert.equal(floor.solid, true);
  assert.equal(floor.w, CALAMITAS_MAIN_PLATFORM.w);
});
test("platforms rise from the far left and form a jumpable path to the exit", () => {
  const state = createCalamitasEscape(); tick(state, 800);
  const partial = calamitasPlatforms(state);
  assert.equal(partial.find(p => p.id === "step-3")?.solid, true);
  assert.equal(partial.find(p => p.id === "step-0")?.solid, false);
  tick(state, ESCAPE_RISE_MS - 800);
  assert.equal(state.phase, "escape");
  const route = calamitasPlatforms(state);
  assert.equal(route.filter(p => p.solid).length, 5);
  for (let i = 1; i < route.length; i++) {
    assert.ok(route[i - 1].y - route[i].y <= 100);
    assert.ok(route[i - 1].x - route[i].x <= 200);
  }
  const exit = calamitasExitPortal("next");
  assert.ok(exit.x >= route[4].x && exit.x <= route[4].x + route[4].w);
  assert.equal(exit.feetY, route[4].y); assert.equal(exit.destination, "next");
});
test("collapse waits until the player approaches the exit, then removes platforms in order", () => {
  const state = createCalamitasEscape(); tick(state, ESCAPE_RISE_MS + 5000);
  assert.equal(state.phase, "escape"); assert.equal(state.collapseMs, 0);
  const ordinaryGlow = calamitasInstability(state);
  tick(state, 800, 200, 280);
  assert.equal(state.phase, "collapse"); assert.ok(calamitasInstability(state) > ordinaryGlow);
  let platforms = calamitasPlatforms(state);
  assert.equal(platforms[0].solid, false); assert.equal(platforms[1].solid, true);
  tick(state, 1000, 200, 280); platforms = calamitasPlatforms(state);
  assert.equal(platforms[1].solid, false); assert.equal(platforms[2].solid, true);
  tick(state, 4000, 200, 280); platforms = calamitasPlatforms(state);
  assert.equal(platforms[3].solid, false); assert.equal(platforms[4].solid, true);
  assert.ok(platforms[0].y > FLOOR_Y);
});
test("the exit starts an explosion, white fade, and white hold before completion", () => {
  const state = createCalamitasEscape(); assert.equal(beginCalamitasExplosion(state, 95, 170), false);
  tick(state, ESCAPE_RISE_MS); assert.equal(beginCalamitasExplosion(state, 95, 170), true);
  assert.equal(state.phase, "explosion"); assert.equal(beginCalamitasExplosion(state, 95, 170), false);
  tick(state, 1000); assert.equal(state.phase, "explosion"); assert.equal(calamitasWhiteout(state), 0);
  tick(state, 1000); assert.ok(calamitasWhiteout(state) > 0 && calamitasWhiteout(state) < 1);
  tick(state, 900); assert.equal(calamitasWhiteout(state), 1); assert.equal(state.phase, "explosion");
  tick(state, ESCAPE_CUTSCENE_MS - 2900); assert.equal(state.phase, "complete"); assert.equal(calamitasWhiteout(state), 1);
  const time = state.cutsceneMs; tick(state, 500); assert.equal(state.cutsceneMs, time);
});
test("fall recovery can recreate the escape without changing the victory destination", () => {
  const original = createCalamitasEscape(); tick(original, ESCAPE_RISE_MS + 900, 150, 250);
  const retry = createCalamitasEscape(original.attempts + 1);
  assert.equal(retry.phase, "rising"); assert.equal(retry.collapseMs, 0); assert.equal(retry.attempts, 1);
  assert.equal(calamitasExitPortal("finish").destination, "finish");
});
