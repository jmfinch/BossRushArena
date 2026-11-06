import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTempleEscape, advanceTempleEscape, enterTempleExit, templeDialogue, templeBlackout } from './obliteratorEscape';
function tick(s: ReturnType<typeof createTempleEscape>, ms: number, x = s.exitX) { for (let i = 0; i < ms; i += 100) advanceTempleEscape(s, Math.min(100, ms - i), x); }
test('signal, arrival and all intro lines precede chase', () => {
 const s = createTempleEscape(600); assert.match(templeDialogue(s), /signal/);
 tick(s, 3800); assert.equal(templeDialogue(s), 'Master...?'); tick(s, 2000); assert.equal(templeDialogue(s), 'You... You killed him...'); tick(s, 3200); assert.equal(templeDialogue(s), 'Master... I will avenge you...'); tick(s, 3500); assert.equal(s.phase, 'chase'); assert.equal(s.timer, 0);
});
test('exit stays locked for a full 20 seconds, requires nearby fresh jump', () => {
 const s = createTempleEscape(600); tick(s, 12500); tick(s, 19900);
 assert.equal(s.phase, 'chase'); assert.equal(enterTempleExit(s,s.exitX,460,true,false),false);
 tick(s,100); assert.equal(s.phase,'exit');
 assert.equal(enterTempleExit(s,s.exitX+100,460,true,false),false);
 assert.equal(enterTempleExit(s,s.exitX,460,true,true),false);
 assert.equal(enterTempleExit(s,s.exitX,460,true,false),true);
});
test('caught restarts chase without replaying intro', () => {
 const s=createTempleEscape(600); tick(s,12500); s.pursuerX=650;
 assert.equal(advanceTempleEscape(s,16,600),true); assert.equal(s.phase,'chase'); assert.equal(s.timer,0); assert.equal(s.attempts,1);
});
test('final dialogue and full black hold finish before victory', () => {
 const s=createTempleEscape(600); s.phase='exit'; enterTempleExit(s,s.exitX,460,true,false);
 assert.equal(templeDialogue(s),'NOO!'); tick(s,1800); assert.equal(templeDialogue(s),'I failed...'); tick(s,2200); assert.equal(templeDialogue(s),'CURSE YOU PLAYER!!!');
 tick(s,4000); assert.equal(templeBlackout(s),1); assert.equal(s.phase,'outro'); tick(s,500); assert.equal(s.phase,'complete');
});
test('sealed ward protects early arrivals and paused time does not advance', () => {
 const s=createTempleEscape(600); tick(s,12500); s.pursuerX=s.exitX+50;
 assert.equal(advanceTempleEscape(s,0,s.exitX),false); assert.equal(s.timer,0);
 tick(s,10000); assert.equal(s.attempts,0); assert.ok(s.pursuerX>=s.exitX+235);
});
