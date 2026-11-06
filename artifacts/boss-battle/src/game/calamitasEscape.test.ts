import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceCalamitasEscape, beginCalamitasExplosion, calamitasExitPortal, calamitasInstability, calamitasPlatforms, calamitasWhiteout, CALAMITAS_MAIN_PLATFORM, CALAMITAS_WORLD_LEFT, CALAMITAS_EXIT, calamitasCameraTarget, calamitasOrbCenter, createCalamitasEscape, ESCAPE_CUTSCENE_MS, ESCAPE_RISE_MS, type CalamitasEscape } from "./calamitasEscape";
import { CANVAS_W, CANVAS_H, FLOOR_Y, GRAVITY, PLAYER_JUMP, PLAYER_SPEED } from "./constants";
function tick(state: CalamitasEscape, ms: number, x = 500, feet = FLOOR_Y) {
  for (let elapsed = 0; elapsed < ms; elapsed += 50) advanceCalamitasEscape(state, Math.min(50, ms - elapsed), x, feet);
}
test("Calamitas fights on a bounded floating island with real collision surfaces", () => {
  const [floor] = calamitasPlatforms(null);
  assert.equal(floor.y, FLOOR_Y); assert.ok(floor.x > 0); assert.ok(floor.x + floor.w < CANVAS_W);
  assert.ok(floor.y + floor.h < CANVAS_H); assert.equal(floor.solid, true);
  assert.equal(floor.w, CALAMITAS_MAIN_PLATFORM.w);
});
test("six platforms rise from the far left and form a flat bridge to the exit", () => {
  const state = createCalamitasEscape(); tick(state, 800);
  const partial = calamitasPlatforms(state);
  assert.equal(partial.find(p => p.id === "step-5")?.solid, true);
  assert.equal(partial.find(p => p.id === "step-0")?.solid, false);
  tick(state, ESCAPE_RISE_MS - 800);
  assert.equal(state.phase, "escape");
  const route = calamitasPlatforms(state);
  assert.equal(route.filter(p => p.solid).length, 7);
  for (let i = 1; i < route.length; i++) {
    assert.equal(route[i].y, FLOOR_Y);
    assert.equal(route[i - 1].x - (route[i].x + route[i].w), 40);
  }
  const exit = calamitasExitPortal("next");
  assert.ok(exit.x >= route[6].x && exit.x <= route[6].x + route[6].w);
  assert.equal(exit.feetY, route[6].y); assert.equal(exit.destination, "next");
});
test("collapse waits until the player approaches the exit, then removes platforms in order", () => {
  const state = createCalamitasEscape(); tick(state, ESCAPE_RISE_MS + 5000);
  assert.equal(state.phase, "escape"); assert.equal(state.collapseMs, 0);
  const ordinaryGlow = calamitasInstability(state);
  tick(state, 800, -700, FLOOR_Y);
  assert.equal(state.phase, "collapse"); assert.ok(calamitasInstability(state) > ordinaryGlow);
  let platforms = calamitasPlatforms(state);
  assert.equal(platforms[0].solid, false); assert.equal(platforms[1].solid, true);
  tick(state, 1000, -700, FLOOR_Y); platforms = calamitasPlatforms(state);
  assert.equal(platforms[1].solid, false); assert.equal(platforms[2].solid, true);
  tick(state, 4000, -700, FLOOR_Y); platforms = calamitasPlatforms(state);
  assert.equal(platforms[3].solid, false); assert.equal(platforms[6].solid, true);
  assert.ok(platforms[0].y > FLOOR_Y);
});
test("the exit starts an explosion, white fade, and white hold before completion", () => {
  const state = createCalamitasEscape(); assert.equal(beginCalamitasExplosion(state, CALAMITAS_EXIT.x, FLOOR_Y - 22), false);
  tick(state, ESCAPE_RISE_MS); assert.equal(beginCalamitasExplosion(state, CALAMITAS_EXIT.x, FLOOR_Y - 22), true);
  assert.equal(state.phase, "explosion"); assert.equal(beginCalamitasExplosion(state, CALAMITAS_EXIT.x, FLOOR_Y - 22), false);
  tick(state, 1000); assert.equal(state.phase, "explosion"); assert.equal(calamitasWhiteout(state), 0);
  tick(state, 1000); assert.ok(calamitasWhiteout(state) > 0 && calamitasWhiteout(state) < 1);
  tick(state, 900); assert.equal(calamitasWhiteout(state), 1); assert.equal(state.phase, "explosion");
  tick(state, ESCAPE_CUTSCENE_MS - 2900); assert.equal(state.phase, "complete"); assert.equal(calamitasWhiteout(state), 1);
  const time = state.cutsceneMs; tick(state, 500); assert.equal(state.cutsceneMs, time);
});
test("fall recovery can recreate the escape without changing the victory destination", () => {
  const original = createCalamitasEscape(); tick(original, ESCAPE_RISE_MS + 900, -700, FLOOR_Y);
  const retry = createCalamitasEscape(original.attempts + 1);
  assert.equal(retry.phase, "rising"); assert.equal(retry.collapseMs, 0); assert.equal(retry.attempts, 1);
  assert.equal(calamitasExitPortal("finish").destination, "finish");
});


test("every gap is jumpable using the game's default player speed and gravity", () => {
  const state = createCalamitasEscape(); tick(state, ESCAPE_RISE_MS);
  const route = calamitasPlatforms(state);
  for (let step = 1; step < route.length; step++) {
    let x = route[step - 1].x + 80, feet = FLOOR_Y, velocityY = PLAYER_JUMP;
    const target = route[step];
    let landed = false;
    for (let frame = 0; frame < 100; frame++) {
      velocityY += GRAVITY; feet += velocityY; x -= PLAYER_SPEED;
      if (velocityY >= 0 && feet >= target.y && feet <= target.y + target.h + 12 && x + 14 > target.x && x - 14 < target.x + target.w) {
        landed = true; break;
      }
      if (feet > CANVAS_H) break;
    }
    assert.equal(landed, true, `gap ${step} must be traversable without upgrades`);
  }
});
test("camera follows the horizontal escape but the distant orb barely shifts", () => {
  assert.equal(calamitasCameraTarget(800), 0);
  assert.equal(calamitasCameraTarget(-2000), CALAMITAS_WORLD_LEFT);
  const state = createCalamitasEscape(); const initialOrb = calamitasOrbCenter(state);
  tick(state, 2000, -500);
  assert.ok(state.cameraX < 0 && state.cameraX >= CALAMITAS_WORLD_LEFT);
  const orbShift = Math.abs(calamitasOrbCenter(state).x - initialOrb.x);
  assert.ok(orbShift < Math.abs(state.cameraX) * 0.1);
  const exitCamera = calamitasCameraTarget(CALAMITAS_EXIT.x);
  assert.ok(CALAMITAS_EXIT.x - exitCamera > 0 && CALAMITAS_EXIT.x - exitCamera < CANVAS_W);
});

test("the escape camera locks during the explosion while the white-out completes", () => {
  const state = createCalamitasEscape(); tick(state, ESCAPE_RISE_MS, -800);
  const camera = state.cameraX;
  beginCalamitasExplosion(state, CALAMITAS_EXIT.x, FLOOR_Y - 22);
  tick(state, 1000, -1100);
  assert.equal(state.cameraX, camera);
  assert.equal(state.phase, "explosion");
});
