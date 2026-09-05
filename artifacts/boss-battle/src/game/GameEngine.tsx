import React, { useRef, useEffect, useCallback, useState } from "react";
import { Player, BossState, Projectile, FloatingText, WeaponType } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y, GRAVITY, PLAYER_SPEED, PLAYER_JUMP, SHOOT_COOLDOWN, PLAYER_BULLET_SPEED, PLAYER_BULLET_DAMAGE, PLATFORMS, PLAYER_MAX_HP } from "./constants";
import { drawBackground, drawForestBackground, drawOceanBackground, drawSkyPalaceBackground, drawBomb, drawPlatforms, drawPlayer, drawProjectile, drawHUD, drawOverlayText, drawShockwave, drawGlowingFloor, drawSlamWarning, ShockwaveState } from "./draw";
import { BossDefinition, createBossState } from "./bosses";
import { playStep, playPlayerShoot, playBossShoot, playPlayerHit, playBossHit, startBossMusic, stopBossMusic, playVictory, resumeAudio, setAudioMuted } from "./audio";

// ── Keybind types ──────────────────────────────────────────────────────────────
interface Keybinds { left: string; right: string; jump: string; shoot: string; }
const DEFAULT_KEYBINDS: Keybinds = { left: "KeyA", right: "KeyD", jump: "Space", shoot: "KeyZ" };

const KEY_LABEL: Record<string, string> = {
  KeyA:"A",KeyB:"B",KeyC:"C",KeyD:"D",KeyE:"E",KeyF:"F",KeyG:"G",KeyH:"H",
  KeyI:"I",KeyJ:"J",KeyK:"K",KeyL:"L",KeyM:"M",KeyN:"N",KeyO:"O",KeyP:"P",
  KeyQ:"Q",KeyR:"R",KeyS:"S",KeyT:"T",KeyU:"U",KeyV:"V",KeyW:"W",KeyX:"X",
  KeyY:"Y",KeyZ:"Z",
  ArrowLeft:"← Left",ArrowRight:"→ Right",ArrowUp:"↑ Up",ArrowDown:"↓ Down",
  Space:"Space",Tab:"Tab",Enter:"Enter",Escape:"Escape",
  ShiftLeft:"L.Shift",ShiftRight:"R.Shift",
  Digit0:"0",Digit1:"1",Digit2:"2",Digit3:"3",Digit4:"4",Digit5:"5",
};
const kl = (c: string) => KEY_LABEL[c] ?? c;

const ACTION_LABELS: Record<keyof Keybinds, string> = {
  left: "Move Left", right: "Move Right", jump: "Jump", shoot: "Shoot",
};

// ── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  bossDef: BossDefinition;
  weapon: WeaponType;
  isBossRush: boolean;
  bossIndex: number;
  totalBosses: number;
  onVictory: () => void;
  onGameOver: () => void;
  onExit: () => void;
  playerHp?: number;
  onHpUpdate?: (hp: number) => void;
}

type Keys = { left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean; shoot: boolean; ability: boolean; };

let nextProjId = 1;
function pid() { return nextProjId++; }
let nextFtId = 1;

export default function GameEngine({ bossDef, weapon, isBossRush, bossIndex, totalBosses, onVictory, onGameOver, onExit, playerHp, onHpUpdate }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const keysRef = useRef<Keys>({ left: false, right: false, up: false, down: false, jump: false, shoot: false, ability: false });
  const frameRef = useRef<number>(0);
  const abilityWasDownRef = useRef(false);
  const abilityCooldownRef = useRef(0);
  const swordSwingRef = useRef(0);

  const playerRef = useRef<Player>({
    pos: { x: 80, y: bossDef.arena === "ocean" ? CANVAS_H / 2 - 22 : FLOOR_Y - 48 },
    vel: { x: 0, y: 0 },
    w: 28, h: 44,
    hp: playerHp ?? PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    onGround: false,
    iframes: 0,
    shootCooldown: 0,
    status: null,
    facing: 1,
  });
  const bossRef = useRef<BossState>(createBossState(bossDef));
  const projectilesRef = useRef<Projectile[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const overlayRef = useRef<{ text: string; sub: string; timer: number } | null>(null);
  const doneRef = useRef<boolean>(false);
  const prevPlayerHpRef = useRef<number>(playerHp ?? PLAYER_MAX_HP);
  const prevBossHpRef = useRef<number>(bossDef.maxHp);

  // ── UI state ─────────────────────────────────────────────────────────────────
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [keybinds, setKeybinds] = useState<Keybinds>(DEFAULT_KEYBINDS);
  const [remapping, setRemapping] = useState<keyof Keybinds | null>(null);

  // Refs synced to UI state (game loop reads these)
  const pausedRef = useRef(false);
  const keybindsRef = useRef<Keybinds>(DEFAULT_KEYBINDS);
  const remappingRef = useRef<keyof Keybinds | null>(null);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { keybindsRef.current = keybinds; }, [keybinds]);
  useEffect(() => { setAudioMuted(!soundOn); }, [soundOn]);
  useEffect(() => { remappingRef.current = remapping; }, [remapping]);

  // ── Input handling ────────────────────────────────────────────────────────────
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Remapping capture
    if (remappingRef.current !== null) {
      e.preventDefault();
      if (e.code === "Escape") { setRemapping(null); return; }
      const action = remappingRef.current;
      setKeybinds(prev => ({ ...prev, [action]: e.code }));
      setRemapping(null);
      return;
    }
    resumeAudio();
    if (e.code === "Tab") {
      e.preventDefault();
      setPaused(p => { if (p) setShowSettings(false); return !p; });
      return;
    }
    if (pausedRef.current) return;
    const k = keysRef.current;
    const kb = keybindsRef.current;
    if (e.code === kb.left  || e.code === "ArrowLeft")  k.left  = true;
    if (e.code === kb.right || e.code === "ArrowRight") k.right = true;
    if (e.code === kb.jump  || e.code === "ArrowUp" || e.code === "KeyW") k.up = true;
    if (e.code === "ArrowDown" || e.code === "KeyS") k.down = true;
    if (e.code === "KeyX") k.ability = true;
    // Space is jump/swim-up only; shooting stays on the configured shoot key.
    if (e.code === kb.shoot && e.code !== "Space") k.shoot = true;
    if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const k = keysRef.current;
    const kb = keybindsRef.current;
    if (e.code === kb.left  || e.code === "ArrowLeft")  k.left  = false;
    if (e.code === kb.right || e.code === "ArrowRight") k.right = false;
    if (e.code === kb.jump  || e.code === "ArrowUp" || e.code === "KeyW") k.up = false;
    if (e.code === "ArrowDown" || e.code === "KeyS") k.down = false;
    if (e.code === "KeyX") k.ability = false;
    if (e.code === kb.shoot && e.code !== "Space") k.shoot = false;
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    startBossMusic(bossDef.id);
    return () => { stopBossMusic(); };
  }, [bossDef.id]);

  // ── Game loop ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    function updatePlayer() {
      const p = playerRef.current;
      const k = keysRef.current;
      const frame = frameRef.current;
      if (swordSwingRef.current > 0) swordSwingRef.current--;

      if (bossDef.arena === "ocean") {
        // ── SWIMMING MODE ──────────────────────────────────────────────────────
        if (k.left)       { p.vel.x = -PLAYER_SPEED; p.facing = -1; }
        else if (k.right) { p.vel.x =  PLAYER_SPEED; p.facing =  1; }
        else p.vel.x *= 0.82;
        if (k.up)         p.vel.y = -PLAYER_SPEED;
        else if (k.down)  p.vel.y =  PLAYER_SPEED;
        else p.vel.y *= 0.88;
        p.pos.x += p.vel.x; p.pos.y += p.vel.y;
        p.pos.x = Math.max(0, Math.min(CANVAS_W - p.w, p.pos.x));
        p.pos.y = Math.max(0, Math.min(CANVAS_H - p.h - 30, p.pos.y));
        p.onGround = false;
      } else {
        // ── NORMAL LAND MOVEMENT ───────────────────────────────────────────────
        if (k.left)       { p.vel.x = -PLAYER_SPEED; p.facing = -1; }
        else if (k.right) { p.vel.x =  PLAYER_SPEED; p.facing =  1; }
        else p.vel.x *= 0.75;
        if ((k.left || k.right) && p.onGround) playStep(p.onGround);
        if (k.up && p.onGround) { p.vel.y = PLAYER_JUMP; p.onGround = false; }
        p.vel.y += GRAVITY;
        p.pos.x += p.vel.x; p.pos.y += p.vel.y;
        p.pos.x = Math.max(0, Math.min(CANVAS_W - p.w, p.pos.x));
        p.onGround = false;
        if (p.pos.y + p.h >= FLOOR_Y) { p.pos.y = FLOOR_Y - p.h; p.vel.y = 0; p.onGround = true; }
        for (const plat of PLATFORMS) {
          if (p.pos.x + p.w > plat.x && p.pos.x < plat.x + plat.w &&
              p.vel.y >= 0 && p.pos.y + p.h >= plat.y && p.pos.y + p.h <= plat.y + plat.h + 12) {
            p.pos.y = plat.y - p.h; p.vel.y = 0; p.onGround = true;
          }
        }
      }

      const abilityPressed = k.ability && !abilityWasDownRef.current;
      abilityWasDownRef.current = k.ability;
      if (abilityCooldownRef.current > 0) abilityCooldownRef.current--;

      // Normal weapon attack: both weapons deal 10 damage.
      if (k.shoot && p.shootCooldown <= 0) {
        p.shootCooldown = SHOOT_COOLDOWN;
        if (weapon === "sword") {
          swordSwingRef.current = 12;
          projectilesRef.current.push({
            id: pid(),
            pos: { x: p.pos.x + p.w / 2 + p.facing * 30, y: p.pos.y + p.h / 2 },
            vel: { x: p.facing, y: 0 },
            radius: 28, damage: PLAYER_BULLET_DAMAGE, color: "#fef3c7", fromBoss: false, life: 3, type: "slash",
          });
        } else {
          projectilesRef.current.push({
            id: pid(),
            pos: { x: p.pos.x + (p.facing === 1 ? p.w : 0), y: p.pos.y + p.h / 2 },
            vel: { x: PLAYER_BULLET_SPEED * p.facing, y: 0 },
            radius: 6, damage: PLAYER_BULLET_DAMAGE, color: "#a5f3fc", fromBoss: false, life: 120, type: "normal",
          });
        }
        playPlayerShoot();
      }
      if (p.shootCooldown > 0) p.shootCooldown--;

      // X ability: one activation per key press, with a short cooldown.
      if (abilityPressed && abilityCooldownRef.current <= 0) {
        abilityCooldownRef.current = 180;
        if (weapon === "sword") {
          swordSwingRef.current = 18;
          p.vel.x = p.facing * 14;
          p.vel.y = Math.min(p.vel.y, -2);
          projectilesRef.current.push({
            id: pid(),
            pos: { x: p.pos.x + p.w / 2 + p.facing * 38, y: p.pos.y + p.h / 2 },
            vel: { x: p.facing * 15, y: 0 },
            radius: 34, damage: 50, color: "#fbbf24", fromBoss: false, life: 18, type: "great_slash",
          });
        } else {
          projectilesRef.current.push({
            id: pid(),
            pos: { x: p.pos.x + (p.facing === 1 ? p.w + 4 : -4), y: p.pos.y + p.h / 2 },
            vel: { x: PLAYER_BULLET_SPEED * 1.35 * p.facing, y: 0 },
            radius: 17, damage: 50, color: "#f59e0b", fromBoss: false, life: 120, type: "big_orb",
          });
          playPlayerShoot();
        }
      }

      if (p.iframes > 0) p.iframes--;

      // HP regen: 1 HP per second
      if (frame % 60 === 0 && p.hp < p.maxHp && p.hp > 0) {
        p.hp = Math.min(p.maxHp, p.hp + 1);
      }

      if (p.hp < prevPlayerHpRef.current) playPlayerHit();
      prevPlayerHpRef.current = p.hp;

      if (p.status) {
        p.status.duration--;
        const tickInterval = p.status.type === "burn" ? 30 : 20;
        if (p.status.damagePerFrame && frame % tickInterval === 0) {
          const dmg = p.status.damagePerFrame;
          p.hp = Math.max(0, p.hp - dmg);
          floatingTextsRef.current.push({
            id: nextFtId++,
            x: p.pos.x + p.w / 2 + (Math.random() - 0.5) * 20,
            y: p.pos.y - 8,
            text: p.status.type === "burn" ? `🔥${dmg}` : `-${dmg}`,
            color: p.status.type === "burn" ? "#fb923c" : p.status.type === "freeze" ? "#7dd3fc" : "#a3e635",
            life: 50, maxLife: 50,
          });
        }
        if (p.status.duration <= 0) p.status = null;
      }
    }

    function updateBoss() {
      const boss = bossRef.current;
      const player = playerRef.current;
      const frame = frameRef.current;
      const projs = projectilesRef.current;

      if (boss.hp <= 0) { boss.deathTimer++; return; }

      // Phase transitions
      if (boss.phase + 1 < boss.def.phases.length) {
        const nextPhase = boss.def.phases[boss.phase + 1];
        if (boss.hp / boss.maxHp <= nextPhase.hpThreshold) {
          boss.phase++;
          boss.currentAttack = null;
          boss.attackTimer = 0;
          boss.actionTimer = 60;
          boss.state.slamming = false;
          boss.state.doingVoidBurst = false;
        }
      }

      if (boss.iframes > 0) boss.iframes--;
      if (boss.hp < prevBossHpRef.current) playBossHit();
      prevBossHpRef.current = boss.hp;

      // ─── MALEDICTUS: Emperor's phase 2 dive ───────────────────────────────────
      // The rise is deliberately telegraphed for three seconds before the cyan
      // skeleton commits to a fast, single-hit lunge.
      if (boss.def.id === "maledictus" && boss.state.maledictusDivePhase) {
        boss.state.maledictusDiveTimer = ((boss.state.maledictusDiveTimer as number) ?? 0) + 1;
        const t = boss.state.maledictusDiveTimer as number;
        const divePhase = boss.state.maledictusDivePhase as string;
        const centerX = CANVAS_W / 2 - boss.def.w / 2;

        if (divePhase === "rise") {
          boss.pos.x += Math.sign(centerX - boss.pos.x) * Math.min(Math.abs(centerX - boss.pos.x), 6);
          boss.pos.y += Math.sign(38 - boss.pos.y) * Math.min(Math.abs(38 - boss.pos.y), 5);
          if (t >= 180) {
            const dx = player.pos.x + player.w / 2 - (boss.pos.x + boss.def.w / 2);
            const dy = player.pos.y + player.h / 2 - (boss.pos.y + boss.def.h / 2);
            const dist = Math.hypot(dx, dy) || 1;
            boss.state.maledictusDivePhase = "lunge";
            boss.state.maledictusDiveTimer = 0;
            boss.vel.x = dx / dist * 16;
            boss.vel.y = dy / dist * 16;
            projs.push({
              id: pid(),
              pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
              vel: { x: dx / dist * 16, y: dy / dist * 16 },
              radius: 22, damage: 30, color: "#67e8f9", fromBoss: true, life: 42, type: "laser",
            });
          }
        } else {
          boss.pos.x += boss.vel.x;
          boss.pos.y += boss.vel.y;
          if (t >= 42 || boss.pos.x < -boss.def.w || boss.pos.x > CANVAS_W + boss.def.w || boss.pos.y > CANVAS_H + boss.def.h) {
            boss.state.maledictusDivePhase = undefined;
            boss.state.maledictusDiveTimer = 0;
            boss.pos.x = Math.max(20, Math.min(CANVAS_W - boss.def.w - 20, boss.pos.x));
            boss.pos.y = FLOOR_Y - boss.def.h;
            boss.vel.x = 0;
            boss.vel.y = 0;
            boss.currentAttack = null;
            boss.attackTimer = 0;
            boss.actionTimer = 65;
          }
        }
        return;
      }

      // ─── SCYLLA: Ceraunus ground-smash ────────────────────────────────────────
      if (boss.def.id === "scylla" && boss.state.scyllaSlamPhase) {
        boss.state.scyllaSlamTimer = ((boss.state.scyllaSlamTimer as number) ?? 0) + 1;
        const t = boss.state.scyllaSlamTimer as number;
        const centerX = CANVAS_W / 2 - boss.def.w / 2;
        const slamPhase = boss.state.scyllaSlamPhase as string;

        if (slamPhase === "move") {
          boss.pos.x += Math.sign(centerX - boss.pos.x) * Math.min(Math.abs(centerX - boss.pos.x), 7);
          boss.pos.y = FLOOR_Y - boss.def.h;
          if (Math.abs(centerX - boss.pos.x) < 8) {
            boss.state.scyllaSlamPhase = "windup";
            boss.state.scyllaSlamTimer = 0;
          }
        } else if (slamPhase === "windup") {
          boss.pos.y = FLOOR_Y - boss.def.h - Math.abs(Math.sin(t * 0.18)) * 5;
          if (t >= 120) {
            boss.state.scyllaSlamPhase = "jump";
            boss.state.scyllaSlamTimer = 0;
            boss.vel.y = -18;
          }
        } else if (slamPhase === "jump") {
          boss.vel.y += GRAVITY * 1.6;
          boss.pos.y += boss.vel.y;
          if (boss.pos.y + boss.def.h >= FLOOR_Y) {
            boss.pos.y = FLOOR_Y - boss.def.h;
            boss.vel.y = 0;
            boss.state.scyllaSlamPhase = "shockwave";
            boss.state.scyllaSlamTimer = 0;
            boss.state.shockwave = {
              x: boss.pos.x + boss.def.w / 2, y: FLOOR_Y, radius: 10, maxRadius: 480,
            } as ShockwaveState;
          }
        } else if (slamPhase === "shockwave") {
          const sw = boss.state.shockwave as ShockwaveState | null;
          if (sw) {
            sw.radius += 8;
            const playerNearGround = player.pos.y + player.h > FLOOR_Y - 130;
            const ringDistance = Math.abs(player.pos.x + player.w / 2 - sw.x) - sw.radius;
            if (playerNearGround && player.iframes <= 0 && Math.abs(ringDistance) < 34) {
              player.hp = Math.max(0, player.hp - 30);
              player.iframes = 50;
            }
            if (sw.radius >= sw.maxRadius) {
              boss.state.shockwave = null;
              boss.state.scyllaSlamPhase = undefined;
              boss.state.scyllaSlamTimer = 0;
              boss.currentAttack = null;
              boss.attackTimer = 0;
              boss.actionTimer = 70;
            }
          }
        }
        return;
      }

      // ─── SANDWORM: Ground Slam (phase 2 only) ────────────────────────────────
      if (boss.def.id === "sandworm" && boss.state.slamming && boss.phase >= 1) {
        boss.state.slamTimer = ((boss.state.slamTimer as number) ?? 0) + 1;
        const t = boss.state.slamTimer as number;
        const centerX = CANVAS_W / 2 - boss.def.w / 2;

        if (boss.state.slamPhase === "center") {
          const dx = centerX - boss.pos.x;
          boss.pos.x += Math.sign(dx) * Math.min(Math.abs(dx), 5);
          if (Math.abs(dx) < 8 || t > 80) {
            boss.state.slamPhase = "windup";
            boss.state.slamTimer = 0;
          }
          return;
        }
        if (boss.state.slamPhase === "windup") {
          if (t >= 80) {
            boss.state.slamPhase = "jump";
            boss.state.slamTimer = 0;
            boss.vel.y = -24;
          }
          return;
        }
        if (boss.state.slamPhase === "jump") {
          boss.vel.y += GRAVITY * 1.6;
          boss.pos.y += boss.vel.y;
          if (boss.pos.y + boss.def.h >= FLOOR_Y) {
            boss.pos.y = FLOOR_Y - boss.def.h;
            boss.vel.y = 0;
            boss.state.slamPhase = "shockwave";
            boss.state.slamTimer = 0;
            boss.state.shockwave = { x: boss.pos.x + boss.def.w / 2, y: FLOOR_Y, radius: 10, maxRadius: 420 } as ShockwaveState;
          }
          return;
        }
        if (boss.state.slamPhase === "shockwave") {
          const sw = boss.state.shockwave as ShockwaveState | null;
          if (sw) {
            sw.radius += 7;
            if (player.onGround && player.iframes <= 0) {
              const playerCX = player.pos.x + player.w / 2;
              const distFromRing = Math.abs(playerCX - sw.x) - sw.radius;
              if (Math.abs(distFromRing) < 32) {
                player.hp = Math.max(0, player.hp - 50);
                player.iframes = 50;
                playPlayerHit();
              }
            }
            if (sw.radius >= sw.maxRadius) {
              boss.state.slamming = false;
              boss.state.shockwave = null;
              boss.state.slamPhase = "center";
              boss.state.slamTimer = 0;
              boss.currentAttack = null;
              boss.attackTimer = 0;
              boss.actionTimer = 80;
            }
          }
          return;
        }
      }

      // ─── SHADOW GOLEM: Void Explosion ────────────────────────────────────────
      if (boss.def.id === "shadow_golem" && boss.state.doingVoidBurst) {
        boss.state.voidBurstTimer = ((boss.state.voidBurstTimer as number) ?? 0) + 1;
        const t = boss.state.voidBurstTimer as number;
        const centerX = CANVAS_W / 2 - boss.def.w / 2;

        if (boss.state.voidBurstPhase === "center") {
          const dx = centerX - boss.pos.x;
          boss.pos.x += Math.sign(dx) * Math.min(Math.abs(dx), 4);
          if (Math.abs(dx) < 8 || t > 90) {
            boss.state.voidBurstPhase = "charge";
            boss.state.voidBurstTimer = 0;
          }
          return;
        }
        if (boss.state.voidBurstPhase === "charge") {
          if (t >= 180) {
            boss.state.voidBurstPhase = "burst";
            boss.state.voidBurstTimer = 0;
          }
          return;
        }
        if (boss.state.voidBurstPhase === "burst") {
          if (t === 1) {
            for (let i = 0; i < 20; i++) {
              const angle = (i / 20) * Math.PI * 2;
              projs.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 9, y: Math.sin(angle) * 9 },
                radius: 9, damage: 15, color: "#a78bfa", fromBoss: true, life: 200, type: "normal",
              });
            }
            boss.state.floorGlowing = true;
            boss.state.floorGlowTimer = 480;
          }
          if (t >= 40) {
            boss.state.doingVoidBurst = false;
            boss.state.voidBurstPhase = "done";
            boss.currentAttack = null;
            boss.attackTimer = 0;
            boss.actionTimer = 80;
          }
          return;
        }
      }

      // Shadow Golem: floor damage (only on actual floor, not platforms)
      if (boss.def.id === "shadow_golem" && boss.state.floorGlowing) {
        boss.state.floorGlowTimer = ((boss.state.floorGlowTimer as number) ?? 0) - 1;
        if ((boss.state.floorGlowTimer as number) <= 0) boss.state.floorGlowing = false;
        const playerFeetY = player.pos.y + player.h;
        const isOnFloor = Math.abs(playerFeetY - FLOOR_Y) < 4;
        if (isOnFloor && frameRef.current % 12 === 0 && player.iframes <= 0) {
          player.hp = Math.max(0, player.hp - 1);
        }
      }

      // ─── Burrowing (Sandworm) ─────────────────────────────────────────────────
      if (boss.state.burrowing) {
        boss.state.burrowTimer = ((boss.state.burrowTimer as number) ?? 0) + 1;
        if ((boss.state.burrowTimer as number) < 45) {
          boss.pos.y += 2.5;
        } else if ((boss.state.burrowTimer as number) < 90) {
          boss.pos.x = Math.random() * (CANVAS_W - 200) + 80;
        } else {
          boss.pos.y -= 3;
          boss.state.emerged = Math.min(1, boss.pos.y < FLOOR_Y - boss.def.h ? 1 : 0);
          if ((boss.state.burrowTimer as number) >= 135) {
            boss.state.burrowing = false;
            boss.state.burrowTimer = 0;
            boss.pos.y = FLOOR_Y - boss.def.h;
          }
        }
        return;
      }

      if (boss.state.teleporting) {
        const target = boss.state.teleportTarget as { x: number; y: number };
        if (target) { boss.pos.x = target.x; boss.pos.y = Math.max(80, target.y); boss.state.teleporting = false; }
      }
      if (boss.state.swooping) {
        boss.vel.y = 4;
        if (boss.pos.y + boss.def.h >= FLOOR_Y) { boss.pos.y = FLOOR_Y - boss.def.h; boss.vel.y = -3; boss.state.swooping = false; }
      }

      const currentPhase = boss.def.phases[boss.phase];

      // ── UKKO: Forest Guardian (stationary) ───────────────────────────────────
      if (boss.def.id === "ukko") {
        if (!boss.state.ukkoInitialized) {
          boss.pos.x = CANVAS_W - boss.def.w - 50;
          boss.pos.y = FLOOR_Y - boss.def.h;
          boss.vel.x = 0; boss.vel.y = 0;
          boss.state.ukkoInitialized = true;
          boss.state.bombs = [];
          boss.state.bombTimer = 0;
        }
        // Bomb spawning every 30s
        boss.state.bombTimer = ((boss.state.bombTimer as number) ?? 0) + 1;
        if ((boss.state.bombTimer as number) > 0 && (boss.state.bombTimer as number) % 1800 === 0) {
          (boss.state.bombs as Array<{x: number; y: number; id: number}>).push({
            x: 80 + Math.random() * (CANVAS_W - 200), y: FLOOR_Y - 30, id: frame,
          });
        }
        // Phase 2 arena slam
        if (boss.state.ukkoSlamming) {
          boss.state.ukkoSlamTimer = ((boss.state.ukkoSlamTimer as number) ?? 0) + 1;
          const originX = CANVAS_W - boss.def.w - 50;
          const originY = FLOOR_Y - boss.def.h;
          if (boss.state.ukkoSlamPhase === "descend") {
            const tdx = CANVAS_W / 2 - boss.def.w / 2 - boss.pos.x;
            boss.pos.x += Math.sign(tdx) * Math.min(Math.abs(tdx), 6);
            boss.pos.y = Math.min(FLOOR_Y - boss.def.h, boss.pos.y + 4);
            if (boss.pos.y >= FLOOR_Y - boss.def.h && Math.abs(tdx) < 20) {
              boss.state.ukkoSlamPhase = "slam"; boss.state.ukkoSlamTimer = 0;
              boss.state.shockwave = { x: boss.pos.x + boss.def.w / 2, y: FLOOR_Y, radius: 10, maxRadius: 500 } as ShockwaveState;
            }
          } else if (boss.state.ukkoSlamPhase === "slam") {
            const sw2 = boss.state.shockwave as ShockwaveState | null;
            if (sw2) {
              sw2.radius += 8;
              if (player.onGround && player.iframes <= 0) {
                const distR = Math.abs((player.pos.x + player.w / 2) - sw2.x) - sw2.radius;
                if (Math.abs(distR) < 36) { player.hp = Math.max(0, player.hp - 40); player.iframes = 50; }
              }
              if (sw2.radius >= sw2.maxRadius) { boss.state.shockwave = null; boss.state.ukkoSlamPhase = "ascend"; boss.state.ukkoSlamTimer = 0; }
            }
          } else if (boss.state.ukkoSlamPhase === "ascend") {
            boss.pos.y = Math.max(originY, boss.pos.y - 4);
            const adx = originX - boss.pos.x;
            boss.pos.x += Math.sign(adx) * Math.min(Math.abs(adx), 4);
            if (boss.pos.y <= originY) {
              boss.state.ukkoSlamming = false; boss.state.ukkoSlamPhase = null;
              boss.currentAttack = null; boss.attackTimer = 0; boss.actionTimer = 80;
            }
          }
          if (boss.state.ukkoSlamPhase !== "ascend") return; // pause attack logic during slam
        }
      }

      // Gravity (skip for stationary forest bosses)
      if (boss.def.arena !== "forest") {
        if (boss.pos.y + boss.def.h < FLOOR_Y && !boss.state.burrowing) {
          boss.vel.y += GRAVITY * 0.4;
        } else if (!boss.state.swooping) {
          boss.pos.y = FLOOR_Y - boss.def.h;
          boss.vel.y = 0;
        }
      }

      // Chase player (skip for stationary forest bosses; ocean bosses also track Y)
      if (boss.def.arena !== "forest") {
        const dx = (player.pos.x + player.w / 2) - (boss.pos.x + boss.def.w / 2);
        const minDist = boss.def.id === "scylla" ? 72 : 160;
        if (Math.abs(dx) > minDist) boss.vel.x = Math.sign(dx) * currentPhase.speed;
        else boss.vel.x *= 0.85;
        if (boss.def.arena === "ocean") {
          // swim toward player's Y too
          const dy = (player.pos.y + player.h / 2) - (boss.pos.y + boss.def.h / 2);
          if (Math.abs(dy) > 80) boss.vel.y = Math.sign(dy) * (currentPhase.speed * 0.6);
          else boss.vel.y *= 0.9;
          boss.pos.y = Math.max(20, Math.min(CANVAS_H - boss.def.h - 20, boss.pos.y + boss.vel.y));
        }
        boss.pos.x += boss.vel.x;
        boss.pos.y += boss.def.arena !== "ocean" ? boss.vel.y : 0; // ocean Y already applied
        boss.pos.x = Math.max(0, Math.min(CANVAS_W - boss.def.w, boss.pos.x));
      }

      // Attack logic
      if (boss.currentAttack) {
        boss.attackTimer++;
        const attack = currentPhase.attacks.find(a => a.name === boss.currentAttack);
        if (attack) {
          attack.tick?.(boss, player, projs, frame);
          if (boss.attackTimer >= attack.duration) {
            boss.currentAttack = null; boss.attackTimer = 0; boss.actionTimer = 40 + Math.random() * 30;
          }
        }
      } else {
        boss.actionTimer--;
        if (boss.actionTimer <= 0) {
          const now = frame;
          const available = currentPhase.attacks.filter(a => now - a.lastUsed >= a.cooldown);
          if (available.length > 0) {
            const chosen = available[Math.floor(Math.random() * available.length)];
            chosen.lastUsed = now;
            boss.currentAttack = chosen.name;
            boss.attackTimer = 0;
            chosen.execute(boss, player, projs, frame);
            playBossShoot(boss.def.id);
          }
          boss.actionTimer = 40 + Math.random() * 30;
        }
      }
    }

    function updateProjectiles() {
      const player = playerRef.current;
      const boss = bossRef.current;
      const projs = projectilesRef.current;

      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];
        p.pos.x += p.vel.x; p.pos.y += p.vel.y; p.life--;

        if (p.life <= 0 || p.pos.x < -50 || p.pos.x > CANVAS_W + 50 || p.pos.y < -100 || p.pos.y > CANVAS_H + 50) {
          projs.splice(i, 1); continue;
        }

        if (!p.fromBoss && boss.hp > 0 && boss.iframes <= 0) {
          const bx = boss.pos.x + boss.def.w / 2, by = boss.pos.y + boss.def.h / 2;
          if (Math.hypot(p.pos.x - bx, p.pos.y - by) < Math.max(boss.def.w, boss.def.h) / 2 + p.radius) {
            boss.hp = Math.max(0, boss.hp - p.damage); boss.iframes = 8;
            floatingTextsRef.current.push({
              id: nextFtId++,
              x: bx + (Math.random() - 0.5) * 30,
              y: boss.pos.y - 4,
              text: `-${p.damage}`,
              color: "#fde68a",
              life: 55, maxLife: 55,
            });
            projs.splice(i, 1); continue;
          }
        }

        if (p.fromBoss && player.iframes <= 0) {
          const px = player.pos.x + player.w / 2, py = player.pos.y + player.h / 2;
          if (Math.hypot(p.pos.x - px, p.pos.y - py) < player.w / 2 + p.radius) {
            player.hp = Math.max(0, player.hp - p.damage); player.iframes = 40;
            floatingTextsRef.current.push({
              id: nextFtId++,
              x: px + (Math.random() - 0.5) * 20,
              y: player.pos.y - 4,
              text: `-${p.damage}`,
              color: "#f87171",
              life: 55, maxLife: 55,
            });
            if (p.type === "fire"   && Math.random() < 0.6) player.status = { type: "burn",   duration: 300, damagePerFrame: 1 };
            else if (p.type === "ice"    && Math.random() < 0.3)  player.status = { type: "freeze", duration: 100, damagePerFrame: 0.5 };
            else if (p.type === "poison" && Math.random() < 0.4)  player.status = { type: "poison", duration: 150, damagePerFrame: 0.8 };
            else if (p.type === "web") { player.vel.x *= 0.25; player.vel.y *= 0.25; } // Arachnia: snare
            if (!p.minionHp) { projs.splice(i, 1); continue; } // minions persist until killed
          }
        }
      }

      // ── Minion chasing (persistent fromBoss projectiles with minionHp) ────────
      for (const p of projs) {
        if (p.fromBoss && p.minionHp !== undefined) {
          const dx = (player.pos.x + player.w / 2) - p.pos.x;
          p.vel.x = Math.sign(dx) * 2.2;
          p.pos.y = FLOOR_Y - p.radius; p.vel.y = 0;
          p.life = Math.max(p.life, 1); // never expire
        }
      }

      // ── Player bullets vs minions ─────────────────────────────────────────────
      for (let i = projs.length - 1; i >= 0; i--) {
        const m = projs[i];
        if (!m.fromBoss || m.minionHp === undefined) continue;
        for (let j = projs.length - 1; j >= 0; j--) {
          if (j === i) continue;
          const b = projs[j];
          if (b.fromBoss) continue;
          if (Math.hypot(m.pos.x - b.pos.x, m.pos.y - b.pos.y) < m.radius + b.radius) {
            m.minionHp! -= b.damage;
            floatingTextsRef.current.push({ id: nextFtId++, x: m.pos.x, y: m.pos.y - 14, text: `-${b.damage}`, color: "#fde68a", life: 45, maxLife: 45 });
            projs.splice(j, 1); if (j < i) i--;
            if (m.minionHp! <= 0) { const mi = projs.indexOf(m); if (mi >= 0) projs.splice(mi, 1); }
            break;
          }
        }
      }

      // ── Bombs: player bullets hitting Ukko's placed bombs ────────────────────
      if (boss.def.id === "ukko" && boss.state.bombs) {
        const bombs = boss.state.bombs as Array<{x: number; y: number; id: number}>;
        for (let bi = bombs.length - 1; bi >= 0; bi--) {
          const bomb = bombs[bi];
          for (let pi = projs.length - 1; pi >= 0; pi--) {
            const pb = projs[pi];
            if (pb.fromBoss) continue;
            if (Math.hypot(pb.pos.x - bomb.x, pb.pos.y - bomb.y) < 18 + pb.radius) {
              boss.hp = Math.max(0, boss.hp - 100); boss.iframes = 20;
              floatingTextsRef.current.push({ id: nextFtId++, x: bomb.x, y: bomb.y - 24, text: `-100 💥`, color: "#ef4444", life: 70, maxLife: 70 });
              bombs.splice(bi, 1); projs.splice(pi, 1);
              break;
            }
          }
        }
      }
    }

    function draw() {
      const player = playerRef.current;
      const boss = bossRef.current;
      const frame = frameRef.current;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      if (boss.def.arena === "forest") drawForestBackground(ctx, frame);
      else if (boss.def.arena === "ocean") drawOceanBackground(ctx, frame);
      else if (boss.def.arena === "sky") drawSkyPalaceBackground(ctx, frame);
      else drawBackground(ctx, boss.def.bgGradient, frame);

      // Shadow Golem glowing floor
      if (boss.def.id === "shadow_golem" && boss.state.floorGlowing) {
        const ft = boss.state.floorGlowTimer as number ?? 0;
        drawGlowingFloor(ctx, Math.max(0, Math.min(1, ft / 60)), frame);
      }

      if (boss.def.arena !== "ocean") drawPlatforms(ctx);

      // Ukko bombs
      if (boss.def.id === "ukko" && boss.state.bombs) {
        const ub = boss.state.bombs as Array<{x: number; y: number; id: number}>;
        for (const bomb of ub) drawBomb(ctx, bomb.x, bomb.y, frame);
      }

      // Sandworm windup warning
      if (boss.def.id === "sandworm" && boss.state.slamPhase === "windup") {
        const t = boss.state.slamTimer as number ?? 0;
        drawSlamWarning(ctx, boss.pos.x + boss.def.w / 2, Math.min(1, t / 40));
      }

      // Boss
      if (boss.hp > 0 || boss.deathTimer < 60) {
        if (boss.deathTimer > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - boss.deathTimer / 60);
          if (Math.floor(boss.deathTimer / 4) % 2 === 0) ctx.filter = "brightness(3) saturate(0)";
        }

        // Shadow Golem charge glow
        if (boss.def.id === "shadow_golem" && boss.state.voidBurstPhase === "charge") {
          const t = boss.state.voidBurstTimer as number ?? 0;
          const chargeAlpha = Math.min(0.7, t / 180 * 0.7);
          const pulse = 0.8 + Math.sin(frame * 0.15) * 0.2;
          ctx.save();
          ctx.globalAlpha = chargeAlpha * pulse;
          ctx.fillStyle = "#a78bfa";
          ctx.shadowColor = "#a78bfa";
          ctx.shadowBlur = 40;
          ctx.beginPath();
          ctx.arc(boss.pos.x + boss.def.w / 2, boss.pos.y + boss.def.h / 2, 55 + pulse * 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        const isPartialBurrow = boss.state.burrowing && (boss.state.burrowTimer as number ?? 0) < 90;
        if (isPartialBurrow) {
          const pct = Math.min(1, (boss.state.burrowTimer as number) / 45);
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, CANVAS_W, FLOOR_Y - boss.def.h * (1 - pct) + boss.def.h);
          ctx.clip();
          boss.def.drawBoss(ctx, boss, frame);
          ctx.restore();
        } else if (!boss.state.burrowing || (boss.state.burrowTimer as number ?? 0) > 90) {
          boss.def.drawBoss(ctx, boss, frame);
        }

        if (boss.deathTimer > 0) ctx.restore();
      }

      // Shockwave ring
      const sw = boss.state.shockwave as ShockwaveState | null;
      if (sw && sw.radius < sw.maxRadius) drawShockwave(ctx, sw);

      // Projectiles
      for (const p of projectilesRef.current) drawProjectile(ctx, p, frame);

      // Player
      drawPlayer(ctx, player, frame, weapon, swordSwingRef.current);

      // HUD
      drawHUD(ctx, player, boss, bossIndex, totalBosses, isBossRush);

      // Phase flash
      if (boss.iframes > 0 && boss.hp > 0) {
        ctx.save();
        ctx.globalAlpha = boss.iframes / 20 * 0.3;
        ctx.fillStyle = boss.def.phases[boss.phase]?.glowColor ?? "#fff";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.restore();
      }

      // Overlay text
      const ov = overlayRef.current;
      if (ov && ov.timer > 0) {
        drawOverlayText(ctx, ov.text, ov.sub, Math.min(1, ov.timer / 30));
        ov.timer--;
      }

      // Floating damage numbers
      const fts = floatingTextsRef.current;
      ctx.save();
      ctx.textAlign = "center";
      for (let i = fts.length - 1; i >= 0; i--) {
        const ft = fts[i];
        const alpha = ft.life / ft.maxLife;
        const rise = (ft.maxLife - ft.life) * 0.9;
        ctx.globalAlpha = alpha;
        ctx.font = `bold 16px monospace`;
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 8;
        ctx.fillText(ft.text, ft.x, ft.y - rise);
        ft.life--;
        if (ft.life <= 0) fts.splice(i, 1);
      }
      ctx.shadowBlur = 0;
      ctx.textAlign = "left";
      ctx.restore();

      // Controls hint
      if (frame < 300) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (300 - frame) / 60);
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(CANVAS_W / 2 - 170, CANVAS_H - 44, 340, 32);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "12px monospace";
        ctx.textAlign = "center";
        const hint = boss.def.arena === "ocean"
          ? `A/D: Swim  |  W/Space: Up  |  S/Down: Down  |  Z: ${weapon === "sword" ? "Slash" : "Fire"}  |  X: Ability  |  Tab: Pause`
          : `WASD/Arrows: Move  |  W/Space: Jump  |  Z: ${weapon === "sword" ? "Slash" : "Fire"}  |  X: Ability  |  Tab: Pause`;
        ctx.fillText(hint, CANVAS_W / 2, CANVAS_H - 24);
        ctx.textAlign = "left";
        ctx.restore();
      }
    }

    function gameLoop() {
      if (doneRef.current) return;
      if (pausedRef.current) {
        animRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      const frame = frameRef.current;
      const player = playerRef.current;
      const boss = bossRef.current;

      updatePlayer();
      updateBoss();
      updateProjectiles();
      draw();

      if (boss.hp <= 0 && boss.deathTimer === 0) {
        boss.deathTimer = 1;
        overlayRef.current = { text: "BOSS DEFEATED!", sub: "Incredible victory!", timer: 120 };
        stopBossMusic();
        playVictory();
      }
      if (boss.deathTimer >= 90 && !doneRef.current) {
        doneRef.current = true;
        onHpUpdate?.(player.hp);
        onVictory();
        return;
      }
      if (player.hp <= 0 && !doneRef.current) {
        if (!overlayRef.current) {
          overlayRef.current = { text: "DEFEATED!", sub: "You fell in battle...", timer: 120 };
          stopBossMusic();
        }
        if (frame > 120) { doneRef.current = true; onGameOver(); return; }
      }

      frameRef.current++;
      animRef.current = requestAnimationFrame(gameLoop);
    }

    animRef.current = requestAnimationFrame(gameLoop);
    return () => { cancelAnimationFrame(animRef.current); };
  }, [bossDef, weapon, isBossRush, bossIndex, totalBosses, onVictory, onGameOver, onHpUpdate, playerHp]);

  // ── Pause overlay handlers ────────────────────────────────────────────────────
  const handleResume = () => { setPaused(false); setShowSettings(false); };

  const handleExit = () => {
    doneRef.current = true;
    cancelAnimationFrame(animRef.current);
    stopBossMusic();
    onExit();
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onClick={resumeAudio}
        style={{ display: "block", width: "100%", height: "100%", imageRendering: "auto" }}
        tabIndex={0}
      />

      {paused && (
        <div style={{
          position: "absolute", inset: 0,
          background: "rgba(0,0,0,0.65)",
          display: "flex", alignItems: "center", justifyContent: "center",
          backdropFilter: "blur(3px)",
        }}>
          <div style={{
            background: "rgba(10,8,25,0.97)",
            border: "2px solid #6366f1",
            borderRadius: 18,
            width: 420,
            padding: "32px 36px 28px",
            boxShadow: "0 0 48px rgba(99,102,241,0.35)",
            fontFamily: "monospace",
            color: "#e0e7ff",
          }}>
            {!showSettings ? (
              /* ── Main pause menu ── */
              <>
                <div style={{ textAlign: "center", marginBottom: 24 }}>
                  <div style={{ fontSize: 28, fontWeight: "bold", letterSpacing: 2, color: "#c7d2fe", textShadow: "0 0 20px #818cf8" }}>
                    ⏸ PAUSED
                  </div>
                  <div style={{ marginTop: 8, height: 1, background: "linear-gradient(90deg, transparent, #6366f1, transparent)" }} />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <PauseBtn color="#6366f1" hoverColor="#4f46e5" onClick={handleResume}>
                    ▶ Resume
                  </PauseBtn>
                  <PauseBtn color="#374151" hoverColor="#1f2937" onClick={() => setShowSettings(true)}>
                    ⚙ Settings
                  </PauseBtn>
                  <PauseBtn color="#7f1d1d" hoverColor="#991b1b" onClick={handleExit}>
                    ✕ Exit to Menu
                  </PauseBtn>
                </div>

                <div style={{ marginTop: 18, textAlign: "center", color: "#4b5563", fontSize: 11 }}>
                  Press Tab to resume
                </div>
              </>
            ) : (
              /* ── Settings panel ── */
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <button
                    onClick={() => setShowSettings(false)}
                    style={{ background: "none", border: "none", color: "#818cf8", cursor: "pointer", fontSize: 20, lineHeight: 1, padding: 0 }}
                  >
                    ←
                  </button>
                  <div style={{ fontSize: 20, fontWeight: "bold", color: "#c7d2fe", letterSpacing: 1 }}>Settings</div>
                </div>

                {/* Sound toggle */}
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Sound</div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
                    background: "#111827", borderRadius: 10, padding: "10px 14px" }}>
                    <span style={{ fontSize: 13, color: "#cbd5e1" }}>🔊 Sound Effects & Music</span>
                    <button
                      onClick={() => setSoundOn(v => !v)}
                      style={{
                        background: soundOn ? "#6366f1" : "#374151",
                        border: "none", borderRadius: 20, cursor: "pointer",
                        width: 44, height: 24, position: "relative", transition: "background 0.2s",
                      }}
                    >
                      <div style={{
                        position: "absolute", top: 3,
                        left: soundOn ? 22 : 4,
                        width: 18, height: 18,
                        background: "#fff", borderRadius: "50%",
                        transition: "left 0.15s",
                      }} />
                    </button>
                  </div>
                </div>

                {/* Keybinds */}
                <div>
                  <div style={{ fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Keybinds</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {(Object.keys(keybinds) as (keyof Keybinds)[]).map(action => (
                      <div key={action} style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        background: "#111827", borderRadius: 8, padding: "8px 12px",
                      }}>
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>{ACTION_LABELS[action]}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{
                            background: "#1e1b4b", border: `1px solid ${remapping === action ? "#f59e0b" : "#4338ca"}`,
                            borderRadius: 6, padding: "3px 10px",
                            fontSize: 12, color: remapping === action ? "#fde68a" : "#a5b4fc",
                            minWidth: 72, textAlign: "center",
                          }}>
                            {remapping === action ? "Press a key…" : kl(keybinds[action])}
                          </div>
                          <button
                            onClick={() => setRemapping(remapping === action ? null : action)}
                            style={{
                              background: remapping === action ? "#78350f" : "#1e3a5f",
                              border: "none", borderRadius: 6, cursor: "pointer",
                              color: "#93c5fd", fontSize: 11, padding: "3px 8px",
                            }}
                          >
                            {remapping === action ? "Cancel" : "Change"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: 8, fontSize: 10, color: "#4b5563", textAlign: "center" }}>
                    Arrow keys always work as a fallback
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Small reusable button ─────────────────────────────────────────────────────
function PauseBtn({ children, onClick, color, hoverColor }: {
  children: React.ReactNode;
  onClick: () => void;
  color: string;
  hoverColor: string;
}) {
  const [hov, setHov] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? hoverColor : color,
        border: "none", borderRadius: 10, cursor: "pointer",
        color: "#f1f5f9", fontFamily: "monospace", fontWeight: "bold",
        fontSize: 15, padding: "13px 0", width: "100%",
        transition: "background 0.15s",
        letterSpacing: 1,
      }}
    >
      {children}
    </button>
  );
}
