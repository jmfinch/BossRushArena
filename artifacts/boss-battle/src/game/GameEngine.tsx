import { drawTempleHorde } from "./templeHorde";
import { createTempleEscape, advanceTempleEscape, enterTempleExit, drawTempleCorridor, drawTempleOverlay, drawPursuer, type TempleEscape } from "./obliteratorEscape";
import { advanceCalamitasEscape, beginCalamitasExplosion, calamitasExitPortal, calamitasInstability, calamitasPlatforms, CALAMITAS_MAIN_PLATFORM, CALAMITAS_EXIT, createCalamitasEscape, drawCalamitasEscapeOverlay, drawCalamitasPlatforms, drawCalamitasHorizon, CALAMITAS_WORLD_LEFT, type CalamitasEscape } from "./calamitasEscape";
import { createVictoryPortal, drawVictoryPortal, enterVictoryPortal, nearVictoryPortal, portalDeparture, type VictoryPortal } from "./victoryPortal";
import { useBattleController } from "./controller";
import type { BattleResult } from "./battleProgress";

const BOOST_SPAWN_COOLDOWN_MS = 13_000;
import { WEAPONS, BOW_CAPACITY, tickBow, spendArrow, createWeaponAttack } from "./weapons";
import React, { useRef, useEffect, useCallback, useState } from "react";
import { Player, BossState, Projectile, FloatingText, WeaponType, PlayerSkin, } from "./types";
import { CANVAS_W, ARENA_W, configureArenaWorld, arenaCameraTarget, voidBridgePlatforms, CANVAS_H, FLOOR_Y, GRAVITY, PLAYER_SPEED, PLAYER_JUMP, SHOOT_COOLDOWN, PLAYER_BULLET_SPEED, PLAYER_BULLET_DAMAGE, PLATFORMS, PLAYER_MAX_HP } from "./constants";
import {
  drawBackground,
  drawForestBackground,
  drawDesertBackground,
  drawSwampBackground,
  drawWitchTowerTopBackground,
  drawOceanBackground,
  drawHiveBackground,
  drawCorruptedServerBackground,
  drawVolcanoBackground,
  drawHellGateBackground,
  drawHellThroneBackground,
  drawBlizzardPeakBackground,
  drawSkyPalaceGateBackground,
  drawSkyPalaceInteriorBackground,
  drawSkyPalaceTopBackground,
  drawObliteratorTempleBackground,
  drawMaledictusHallBackground,
  drawCrystalCavernBackground,
  drawChaosBackground,
  drawCateusArenaBackground,
  drawArceusArenaBackground,
  drawBomb,
  drawPlatforms,
  drawVoidBackground,
  drawAstralHaloBackground,
  drawVoidPlatforms,
  drawPlayer,
  drawPixelSword,
  drawArenaHazards,
  drawArenaDestruction,
  drawBossVictoryAftermath,
  drawBossEntranceEffects,
  drawObliteratorEntrance,
  drawBossDeathSequence,
  getBossDeathDuration,
  drawBossPhase2Transformation,
  getBossPhase2Duration,
  drawProjectile,
  drawHUD,
  drawOverlayText,
  drawShockwave,
  drawGlowingFloor,
  drawSlamWarning,
  type ShockwaveState,
} from "./draw";
import { BossDefinition, createBossState } from "./bosses";
import {
  DEFAULT_PLAYER_UPGRADES,
  PlayerUpgradeState,
} from "./playerUpgrades";

import {
  CheatSettings,
  DEFAULT_CHEAT_SETTINGS,
  getCheatAdjustedMaxHp,
} from "./cheatSettings";
import {
  drawBossDesperationEffects,
  tryActivateBossDesperation,
  updateBossDesperation,
} from "./bossDesperation";
import { drawBossPhase3Transformation, getBossPhase3Duration } from "./phase3Transformations";
import {
  playStep,
  playPlayerShoot,
  playBossShoot,
  playPlayerHit,
  playBossHit,
  startBossMusic,
  setBossMusicStage,
  stopBossMusic,
  playVictory,
  resumeAudio,
  setAudioMuted,
} from "./audio";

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
  skin: PlayerSkin;
  isBossRush: boolean;
  isEndless?: boolean;
  training?: boolean;
  bossIndex: number;
  totalBosses: number;
  onVictory: (finalHp?: number) => void;
  onBattleResult?: (result: BattleResult) => void;
  onGameOver: () => void;
  onExit: () => void;
  onRestart?: () => void;
  playerHp?: number;
  onHpUpdate?: (hp: number) => void;
  playerUpgrades?: PlayerUpgradeState;
  cheatSettings?: CheatSettings;
}

type Keys = { left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean; shoot: boolean; ability: boolean; };

let nextProjId = 1;
function pid() { return nextProjId++; }
let nextFtId = 1;
const BOSS_INTRO_FRAMES = 240;

function getBossPhase2Subtitle(bossId: string): string {
  const subtitles: Record<string, string> = {
    ukko:
      "The storm answers his fury.",

    sandworm:
      "As the dust blows, it becomes enraged.",

    temple_golem:
      "The ancient core burns brighter.",

    ocean_leviathan:
      "The depths churn as the beast awakens.",

    ignarath:
      "The mountain cracks beneath his rage.",

    dragon_tyrant:
      "The fires burst out as the battle goes on.",

    plague_bringer:
      "The plague thickens, choking the battlefield.",

    mirefall:
      "The swamp itself rises to defend its master.",

    frost_titan:
      "The blizzard howls with renewed fury.",

    crystallex:
      "The crystal heart resonates with violent power.",

    shadow_golem:
      "The darkness consumes what remains of its restraint.",

    void_leviathan:
      "The void bends as the leviathan fully awakens.",

    zyx:
      "The hive roars as its guardian enters a frenzy.",

    arachnia:
      "Her web tightens around the arena.",

    gorgath:
      "The temple's guardian unleashes its true strength.",

    clawdian:
      "The Warden abandons restraint.",

    scylla:
      "The storm crown answers its Empress.",

    eclipse_specter:
      "Light and darkness collapse into one.",

    nexus:
      "Corruption spreads through every system.",

    seraphel:
      "Radiance pours from the breaking seal.",

    malachar:
      "The curse deepens as the battle drags on.",

    maledictus:
      "The Emperor of Curse unleashes his full power.",

    vharos:
      "The stars spiral faster around the Starforged King.",

    cerberus:
      "The fires of Hell ignite within all three heads.",

    satan:
      "Hell itself bends to its master's rage.",

    obliterator:
      "The ancient core is unsealed.",

    calamitas:
      "Chaos erupts as the final calamity awakens.",

    cateus:
      "The arena bows as its god reveals more of his power.",

    arceus:
      "Golden light floods the Rush as its true god awakens.",
  };

  return (
    subtitles[bossId] ??
    "The battle enters its final stage."
  );
}

function getBossPhase3Subtitle(bossId: string): string {
  if (bossId === "void_leviathan") {
    return "The void calls your name as it roars.";
  }

  if (bossId === "calamitas") {
    return "The world nears it's end as The Event begins.";
  }

  return "The final phase begins.";
}

export default function GameEngine({
  bossDef,
  weapon,
  skin,
  isBossRush,
  isEndless = false,
  training = false,
  bossIndex,
  totalBosses,
  onVictory,
  onBattleResult,
  onGameOver,
  onExit,
  onRestart,
  playerHp,
  onHpUpdate,
  playerUpgrades = DEFAULT_PLAYER_UPGRADES,
  cheatSettings = DEFAULT_CHEAT_SETTINGS,
}: Props) {
  configureArenaWorld(bossDef.id, training);
  const arenaCameraRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const keysRef = useRef<Keys>({ left: false, right: false, up: false, down: false, jump: false, shoot: false, ability: false });
  const activeWeaponRef = useRef(weapon);
  const [weaponLabel, setWeaponLabel] = useState(WEAPONS[weapon].name);
  const dodgeCooldownRef = useRef(0);
  const dodgeFramesRef = useRef(0);
  const keyboardDodgeRef = useRef(false);
  const keyboardWeaponRef = useRef(0);
  const frameRef = useRef<number>(0);
  const hazardFrameRef = useRef<number>(0);
  const abilityWasDownRef = useRef(false);
  const abilityCooldownRef = useRef(0);
  const battleStatsRef = useRef({ elapsedMs: 0, damageTaken: 0 });
  const finishedResultRef = useRef<BattleResult | null>(null);
  const resultCallbackRef = useRef(onBattleResult);
  useEffect(() => { resultCallbackRef.current = onBattleResult; }, [onBattleResult]);
  const swordSwingRef = useRef(0);
  const bowRef = useRef({ arrows: BOW_CAPACITY, reloadFrames: 0 });

  const playerRef = useRef<Player>({
    pos:
  bossDef.arena === "void"
    ? {
        x: PLATFORMS[0].x + 30,
        y: PLATFORMS[0].y - 44,
      }
    : {
        // Blizzard Peak has a shelter cave on the far left, so start the
        // player outside it instead of spawning already sheltered.
        x: bossDef.arena === "blizzard_peak" ? 260 : 80,
        y:
          (
            bossDef.arena === "ocean" ||
            bossDef.id === "cateus" ||
            bossDef.id === "arceus" ||
            (bossDef.arena as string) === "cateus_sky" ||
            (bossDef.arena as string) === "arceus_heaven"
          )
            ? CANVAS_H / 2 - 22
            : FLOOR_Y - 48,
      },
    vel: { x: 0, y: 0 },
    w: 28, h: 44,
    hp: Math.min(
      playerHp ??
        getCheatAdjustedMaxHp(
          cheatSettings,
          PLAYER_MAX_HP +
            playerUpgrades.maxHpBonus
        ),
      getCheatAdjustedMaxHp(
        cheatSettings,
        PLAYER_MAX_HP +
          playerUpgrades.maxHpBonus
      )
    ),
    maxHp:
      getCheatAdjustedMaxHp(
        cheatSettings,
        PLAYER_MAX_HP +
          playerUpgrades.maxHpBonus
      ),
    onGround: false,
    iframes: 0,
    shootCooldown: 0,
    status: null,
    facing: 1,
  });
  const bossRef = useRef<BossState>(createBossState(bossDef));
  const projectilesRef = useRef<Projectile[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const introTimerRef = useRef(training ? 0 : BOSS_INTRO_FRAMES);
  const boostRef = useRef({ elapsed: 0, next: BOOST_SPAWN_COOLDOWN_MS, count: 0, pickup: -1, powerUntil: 0, hasteUntil: 0, healUntil: 0 });
  const dummyDamage = useRef({ hits: 0, last: 0, total: 0 });
  const overlayRef = useRef<{ text: string; sub: string; timer: number } | null>(training ? null : { text: bossDef.name.toUpperCase(), sub: bossDef.introText ?? bossDef.subtitle, timer: 150,});
  const templeEscapeRef = useRef<TempleEscape | null>(null);
  const calamitasEscapeRef = useRef<CalamitasEscape | null>(null);
  const [escapeCutscene, setEscapeCutscene] = useState(false);
  const victoryPortalRef = useRef<VictoryPortal | null>(null);
  const portalJourneyRef = useRef<{ frame: number; fromX: number; fromY: number } | null>(null);
  const portalJumpHeldRef = useRef(false);
  const victoryHpRef = useRef<number | null>(null);
  const doneRef = useRef<boolean>(false);
  const prevPlayerHpRef = useRef<number>(playerHp ?? PLAYER_MAX_HP);
  const prevBossHpRef = useRef<number>(bossDef.maxHp);

  // ── UI state ─────────────────────────────────────────────────────────────────
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [keybinds, setKeybinds] = useState<Keybinds>(DEFAULT_KEYBINDS);
  const [remapping, setRemapping] = useState<keyof Keybinds | null>(null);

  // ── Mobile / touch controls ──────────────────────────────────────────────────
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [showRotateHint, setShowRotateHint] = useState(false);
  const [joystickKnob, setJoystickKnob] = useState({ x: 0, y: 0 });
  const joystickPointerRef = useRef<number | null>(null);

  // Refs synced to UI state (game loop reads these)
  const pausedRef = useRef(false);
  const keybindsRef = useRef<Keybinds>(DEFAULT_KEYBINDS);
  const remappingRef = useRef<keyof Keybinds | null>(null);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  const controller = useBattleController(
    () => {
      resumeAudio();
      setPaused(value => { if (value) setShowSettings(false); return !value; });
    },
    () => setPaused(true),
  );

  useEffect(() => { keybindsRef.current = keybinds; }, [keybinds]);
  useEffect(() => { setAudioMuted(!soundOn); }, [soundOn]);
  useEffect(() => { remappingRef.current = remapping; }, [remapping]);

  // Detect phones/tablets and show a landscape hint on portrait screens.
  useEffect(() => {
    const syncTouchLayout = () => {
      const coarsePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches;

      const touchCapable =
        coarsePointer ||
        (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);

      const portrait =
        touchCapable &&
        window.innerHeight > window.innerWidth;

      setIsTouchDevice(touchCapable);
      setShowRotateHint(portrait);

      if (portrait) {
        const k = keysRef.current;
        k.left = false;
        k.right = false;
        k.up = false;
        k.down = false;
        k.jump = false;
        k.shoot = false;
        k.ability = false;
        setJoystickKnob({ x: 0, y: 0 });
        joystickPointerRef.current = null;
      }
    };

    syncTouchLayout();

    window.addEventListener(
      "resize",
      syncTouchLayout
    );

    window.addEventListener(
      "orientationchange",
      syncTouchLayout
    );

    return () => {
      window.removeEventListener(
        "resize",
        syncTouchLayout
      );

      window.removeEventListener(
        "orientationchange",
        syncTouchLayout
      );
    };
  }, []);

  const releaseMobileMovement =
    useCallback(() => {
      const k = keysRef.current;

      k.left = false;
      k.right = false;
      k.up = false;
      k.down = false;

      setJoystickKnob({
        x: 0,
        y: 0,
      });
    }, []);

  const updateMobileJoystick =
    useCallback(
      (
        e: React.PointerEvent<HTMLDivElement>
      ) => {
        const rect =
          e.currentTarget.getBoundingClientRect();

        const centerX =
          rect.left +
          rect.width / 2;

        const centerY =
          rect.top +
          rect.height / 2;

        const rawX =
          e.clientX - centerX;

        const rawY =
          e.clientY - centerY;

        const maxDistance =
          rect.width * 0.32;

        const distance =
          Math.hypot(
            rawX,
            rawY
          ) || 1;

        const scale =
          Math.min(
            1,
            maxDistance / distance
          );

        const knobX =
          rawX * scale;

        const knobY =
          rawY * scale;

        setJoystickKnob({
          x: knobX,
          y: knobY,
        });

        const normalizedX =
          knobX / maxDistance;

        const normalizedY =
          knobY / maxDistance;

        const deadZone = 0.24;

        const k =
          keysRef.current;

        k.left =
          normalizedX < -deadZone;

        k.right =
          normalizedX > deadZone;

        k.up =
          normalizedY < -deadZone;

        k.down =
          normalizedY > deadZone;
      },
      []
    );

  const handleJoystickPointerDown =
    useCallback(
      (
        e: React.PointerEvent<HTMLDivElement>
      ) => {
        e.preventDefault();
        resumeAudio();

        joystickPointerRef.current =
          e.pointerId;

        e.currentTarget.setPointerCapture(
          e.pointerId
        );

        updateMobileJoystick(e);
      },
      [updateMobileJoystick]
    );

  const handleJoystickPointerMove =
    useCallback(
      (
        e: React.PointerEvent<HTMLDivElement>
      ) => {
        if (
          joystickPointerRef.current !==
          e.pointerId
        ) {
          return;
        }

        e.preventDefault();
        updateMobileJoystick(e);
      },
      [updateMobileJoystick]
    );

  const handleJoystickPointerEnd =
    useCallback(
      (
        e: React.PointerEvent<HTMLDivElement>
      ) => {
        if (
          joystickPointerRef.current !==
          e.pointerId
        ) {
          return;
        }

        joystickPointerRef.current = null;
        releaseMobileMovement();
      },
      [releaseMobileMovement]
    );

  const setMobileKey =
    useCallback(
      (
        key:
          | "jump"
          | "shoot"
          | "ability",
        down: boolean
      ) => {
        if (down) {
          resumeAudio();
        }

        keysRef.current[key] = down;
      },
      []
    );

  useEffect(() => {
    return () => {
      const k = keysRef.current;

      k.left = false;
      k.right = false;
      k.up = false;
      k.down = false;
      k.jump = false;
      k.shoot = false;
      k.ability = false;
    };
  }, []);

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
    if (!e.repeat && !pausedRef.current) {
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") keyboardDodgeRef.current = true;
      if (e.code === "KeyQ") keyboardWeaponRef.current = -1;
      if (e.code === "KeyE") keyboardWeaponRef.current = 1;
    }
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
    if (e.code === kb.jump) k.jump = true;
    if (e.code === "ArrowUp" || e.code === "KeyW") k.up = true;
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
    if (e.code === kb.jump) k.jump = false;
    if (e.code === "ArrowUp" || e.code === "KeyW") k.up = false;
    if (e.code === "ArrowDown" || e.code === "KeyS") k.down = false;
    if (e.code === "KeyX") k.ability = false;
    if (e.code === kb.shoot && e.code !== "Space") k.shoot = false;
  }, []);

  useEffect(() => {
    const clearKeys = () => {
      keysRef.current = { left: false, right: false, up: false, down: false, jump: false, shoot: false, ability: false };
      keyboardDodgeRef.current = false;
      keyboardWeaponRef.current = 0;
    };
    window.addEventListener("blur", clearKeys);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("blur", clearKeys);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    startBossMusic(
      bossDef.id,
      0
    );
    return () => { stopBossMusic(); };
  }, [bossDef.id]);

  // ── Game loop ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    let previousFrameTime = performance.now();
    let elapsedFrameMs = 1000 / 60;

    function trackHealth(previous: number, next: number): number {
      if (!finishedResultRef.current) battleStatsRef.current.damageTaken += Math.max(0, previous - next);
      return next;
    }
    function battleResult(won: boolean): BattleResult {
      return {
        bossId: bossDef.id, bossName: bossDef.name, weapon: activeWeaponRef.current,
        ...battleStatsRef.current, won,
        assisted: cheatSettings.damageMultiplier !== 1 || cheatSettings.speedMultiplier !== 1 ||
          cheatSettings.healthMultiplier !== 1 || cheatSettings.flying ||
          cheatSettings.noCooldowns || cheatSettings.godMode,
      };
    }

    function updatePlayer(victoryWalk = false) {
      const p = playerRef.current;
      const keyboard = keysRef.current;
      const pad = controller.input.current;
      const switchDirection = Number(pad.nextWeapon) - Number(pad.previousWeapon) || keyboardWeaponRef.current;
      keyboardWeaponRef.current = 0;
      if (switchDirection) {
        const weapons = Object.keys(WEAPONS) as WeaponType[];
        activeWeaponRef.current = weapons[(weapons.indexOf(activeWeaponRef.current) + switchDirection + weapons.length) % weapons.length];
        setWeaponLabel(WEAPONS[activeWeaponRef.current].name);
      }
      const weapon = activeWeaponRef.current;
      const k: Keys = {
        left: keyboard.left || pad.left, right: keyboard.right || pad.right,
        up: keyboard.up || pad.up, down: keyboard.down || pad.down,
        jump: keyboard.jump || pad.jump, shoot: keyboard.shoot || pad.shoot,
        ability: keyboard.ability || pad.ability,
      };
      const frame = frameRef.current;
      const minPlayerX = templeEscapeRef.current ? templeEscapeRef.current.exitX - 110 : calamitasEscapeRef.current ? CALAMITAS_WORLD_LEFT : 0;
      const maxPlayerX = templeEscapeRef.current ? templeEscapeRef.current.startX + 150 : ARENA_W - p.w;
      const moveX = keyboard.left || keyboard.right ? Number(keyboard.right) - Number(keyboard.left) : pad.moveX;
      const moveY = keyboard.up || keyboard.jump || keyboard.down ? Number(keyboard.down) - Number(keyboard.up || keyboard.jump) : pad.moveY || (pad.jump ? -1 : 0);
      if (dodgeCooldownRef.current > 0) dodgeCooldownRef.current--;
      if ((pad.dodge || keyboardDodgeRef.current) && dodgeCooldownRef.current <= 0) {
        dodgeFramesRef.current = 10;
        dodgeCooldownRef.current = 60;
        p.iframes = Math.max(p.iframes, 12);
      }
      keyboardDodgeRef.current = false;
      if (swordSwingRef.current > 0) swordSwingRef.current--;
      tickBow(bowRef.current, elapsedFrameMs);

      const upgradedPlayerSpeed =
        PLAYER_SPEED *
        playerUpgrades.moveSpeedMultiplier *
        cheatSettings.speedMultiplier;

      const upgradedJump =
        PLAYER_JUMP *
        playerUpgrades.jumpMultiplier;

      if (
        bossDef.arena === "ocean" ||
        bossDef.id === "cateus" ||
        bossDef.id === "arceus" ||
        (bossDef.arena as string) === "cateus_sky" ||
        (bossDef.arena as string) === "arceus_heaven" ||
        cheatSettings.flying
      ) {
        // ── SWIMMING / CHEAT FLYING MODE ───────────────────────────────────────
        if (moveX !== 0) { p.vel.x = moveX * upgradedPlayerSpeed; p.facing = moveX < 0 ? -1 : 1; }
        else p.vel.x *= 0.82;
        if (moveY !== 0) p.vel.y = moveY * upgradedPlayerSpeed;
        else p.vel.y *= 0.88;
        if (dodgeFramesRef.current > 0) { p.vel.x = p.facing * upgradedPlayerSpeed * 2.5; dodgeFramesRef.current--; }
        p.pos.x += p.vel.x; p.pos.y += p.vel.y;
        p.pos.x = Math.max(minPlayerX, Math.min(maxPlayerX, p.pos.x));
        p.pos.y = Math.max(0, Math.min(CANVAS_H - p.h - 30, p.pos.y));
        p.onGround = false;
      } 
      
      else {
        // ── NORMAL LAND MOVEMENT ───────────────────────────────────────────────
        if (moveX !== 0) { p.vel.x = moveX * upgradedPlayerSpeed; p.facing = moveX < 0 ? -1 : 1; }
        else p.vel.x *= 0.75;
        
        if ((k.left || k.right) && p.onGround) playStep(p.onGround);
        
        if (k.jump && p.onGround) { p.vel.y = upgradedJump; p.onGround = false; }
        p.vel.y += GRAVITY;
        if (dodgeFramesRef.current > 0) { p.vel.x = p.facing * upgradedPlayerSpeed * 2.5; dodgeFramesRef.current--; }
        p.pos.x += p.vel.x; p.pos.y += p.vel.y;
        p.pos.x = Math.max(minPlayerX, Math.min(maxPlayerX, p.pos.x));
        p.onGround = false;
        
        if (
          bossDef.arena !== "void" && bossDef.id !== "calamitas" &&
          p.pos.y + p.h >= FLOOR_Y
          ) {
            p.pos.y = FLOOR_Y - p.h;
            p.vel.y = 0;
            p.onGround = true;
        }

        // Void's middle platform can move.
        const collisionPlatforms = templeEscapeRef.current ? [] :
          bossDef.id === "calamitas" ? calamitasPlatforms(calamitasEscapeRef.current).filter(platform => platform.solid) :
          bossDef.arena === "void"
            ? [
                PLATFORMS[0],
                {
                  ...PLATFORMS[1],
                  y:
                    (bossRef.current.state
                      .voidMiddlePlatformY as number) ??
                    PLATFORMS[1].y,
                },
                PLATFORMS[2],
                ...voidBridgePlatforms(),
              ]
            : PLATFORMS;

        // Platform collision
        for (const plat of collisionPlatforms) {
          if (
            p.pos.x + p.w > plat.x &&
            p.pos.x < plat.x + plat.w &&
            p.vel.y >= 0 &&
            p.pos.y + p.h >= plat.y &&
            p.pos.y + p.h <= plat.y + plat.h + 12
          ) {
            p.pos.y = plat.y - p.h;
            p.vel.y = 0;
            p.onGround = true;
          }
        }

        // ── FALLING INTO THE VOID ───────────────────────────────────────────
        if (
          (bossDef.arena === "void" || (bossDef.id === "calamitas" && !calamitasEscapeRef.current)) &&
          p.pos.y > CANVAS_H
        ) {
          // Take 40 damage
          if (!victoryWalk) p.hp = trackHealth(p.hp, (Math.max(0, p.hp - 40)));

          // Prevent immediate extra damage
          p.iframes = 60;

          // Put player back on LEFT platform
          const leftPlatform = bossDef.id === "calamitas" ? CALAMITAS_MAIN_PLATFORM : PLATFORMS[0];

          p.pos.x =
            leftPlatform.x +
            leftPlatform.w / 2 -
            p.w / 2;

          p.pos.y =
            leftPlatform.y -
            p.h;

          p.vel.x = 0;
          p.vel.y = 0;

          p.onGround = true;

          floatingTextsRef.current.push({
            id: nextFtId++,
            x: p.pos.x + p.w / 2,
            y: p.pos.y - 10,
            text: "-40 VOID",
            color: "#c084fc",
            life: 70,
            maxLife: 70,
          });
        }
      }

      if (victoryWalk) {
        // The battle is finished. Walking to the portal cannot change its result.
        p.hp = victoryHpRef.current ?? p.hp;
        p.iframes = 0;
        p.status = null;
        return;
      }
      if (Math.abs(pad.aimX) > 0.01) p.facing = pad.aimX < 0 ? -1 : 1;
      const aim = Math.hypot(pad.aimX, pad.aimY) > 0 ? { x: pad.aimX, y: pad.aimY } : undefined;
      const abilityPressed = k.ability && !abilityWasDownRef.current;
      abilityWasDownRef.current = k.ability;
      if (abilityCooldownRef.current > 0) abilityCooldownRef.current--;

      // Blizzard Peak shelter: the campfire cave is safe, but weapons are
      // disabled while the player is inside it.
      const inBlizzardShelter =
        bossDef.arena === "blizzard_peak" &&
        p.pos.x + p.w / 2 <= 215 &&
        p.pos.y + p.h >= FLOOR_Y - 155;

      // Normal weapon attack. Boss Rush upgrades can improve both
      // weapons without changing the base damage constant.
      if (k.shoot && p.shootCooldown <= 0 && !inBlizzardShelter && (weapon !== "bow" || spendArrow(bowRef.current))) {
        p.shootCooldown =
          cheatSettings.noCooldowns
            ? 0
            : Math.max(
                3,
                Math.round(
                  (boostRef.current.hasteUntil > boostRef.current.elapsed ? 0.7 : 1) * WEAPONS[weapon].cooldown *
                  playerUpgrades
                    .shootCooldownMultiplier
                )
              );

        const normalAttackDamage =
          Math.max(
            0,
            Math.round(
              (
                (
                  (
                    bossDef.id === "cateus" ||
                    bossDef.id === "arceus"
                  )
                    ? 50
                    : bossDef.id === "calamitas"
                    ? 10
                    : PLAYER_BULLET_DAMAGE
                ) +
                playerUpgrades
                  .normalDamageBonus
              ) *
              cheatSettings
                .damageMultiplier
            )
          );
        if (["sword", "daggers", "greatsword", "spear"].includes(weapon)) swordSwingRef.current = 12;
        projectilesRef.current.push(...createWeaponAttack(
          weapon, p, Math.round(normalAttackDamage * WEAPONS[weapon].damage / 10 * (boostRef.current.powerUntil > boostRef.current.elapsed ? 1.25 : 1)), false, pid, aim
        ));
        playPlayerShoot();
      }
      if (p.shootCooldown > 0) p.shootCooldown--;

      // X ability: one activation per key press, with a short cooldown.
      if (abilityPressed && abilityCooldownRef.current <= 0 && !inBlizzardShelter && (weapon !== "bow" || spendArrow(bowRef.current))) {
        abilityCooldownRef.current =
          cheatSettings.noCooldowns
            ? 0
            : Math.max(
                45,
                Math.round(
                  180 *
                  playerUpgrades
                    .abilityCooldownMultiplier
                )
              );

        const abilityDamage =
          Math.max(
            0,
            Math.round(
              (
                (
                  (
                    bossDef.id === "cateus" ||
                    bossDef.id === "arceus"
                  )
                    ? 100
                    : 50
                ) +
                playerUpgrades
                  .abilityDamageBonus
              ) *
              cheatSettings
                .damageMultiplier
            )
          );
        if (["sword", "daggers", "greatsword", "spear"].includes(weapon)) swordSwingRef.current = 18;
        if (weapon === "sword" || weapon === "daggers") {
          p.vel.x = p.facing * (weapon === "daggers" ? 18 : 14);
          p.vel.y = Math.min(p.vel.y, -2);
        }
        projectilesRef.current.push(...createWeaponAttack(weapon, p, Math.round(abilityDamage * (boostRef.current.powerUntil > boostRef.current.elapsed ? 1.25 : 1)), true, pid, aim));
        playPlayerShoot();
      }

      if (p.iframes > 0) p.iframes--;

      // HP regen: base 1 HP/sec plus Boss Rush Regenerator upgrades.
      if (
        frame % 60 === 0 &&
        p.hp < p.maxHp &&
        p.hp > 0
      ) {
        p.hp = trackHealth(p.hp, (Math.min(
            p.maxHp,
            p.hp +
            1 +
            playerUpgrades
              .regenBonus
          )));
      }

      if (p.hp < prevPlayerHpRef.current) playPlayerHit();
      prevPlayerHpRef.current = p.hp;

      if (p.status) {
        p.status.duration--;
        const tickInterval = p.status.type === "burn" ? 30 : 20;
        if (p.status.damagePerFrame && frame % tickInterval === 0) {
          const dmg = p.status.damagePerFrame;
          p.hp = trackHealth(p.hp, (Math.max(0, p.hp - dmg)));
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

      if (cheatSettings.godMode) {
        p.hp = trackHealth(p.hp, (p.maxHp));

        // God Mode should NOT use normal hit i-frames.
        // drawPlayer() intentionally blinks/hides the player during i-frames,
        // so keeping i-frames active made the character appear invisible.
        p.iframes = 0;
        p.status = null;
      }
    }

    function updateBoss() {
      const boss = bossRef.current;
      const player = playerRef.current;
      const frame = frameRef.current;
      const projs = projectilesRef.current;

      if (boss.hp <= 0) { boss.deathTimer++; return; }

      // ── VOID LEVIATHAN INITIAL POSITION ─────────────────────────────────
if (
  boss.def.id === "void_leviathan" &&
  !boss.state.voidArenaInitialized
) {
  boss.state.voidArenaInitialized = true;

  // Spawn high above the platforms
  boss.pos.x =
    ARENA_W / 2 -
    boss.def.w / 2;

  boss.pos.y = 45;

  boss.vel.x = 0;
  boss.vel.y = 0;

  // Start 15-second descent timer
  boss.state.voidDescentTimer = 0;

  // Middle platform starts raised
  boss.state.voidMiddlePlatformY =
    PLATFORMS[1].y;
}

      // Phase transitions
      if (
        boss.phase + 1 <
        boss.def.phases.length
      ) {
        const nextPhase =
          boss.def.phases[
            boss.phase + 1
          ];

        if (
          boss.hp /
            boss.maxHp <=
          nextPhase.hpThreshold
        ) {
          boss.phase++;

          // Transform the boss's own theme along with the fight.
          setBossMusicStage(
            boss.def.id,
            boss.phase,
            false
          );

          if (
            boss.def.id ===
              "void_leviathan" &&
            boss.phase === 1
          ) {
            // Phase 2 begins back at the top of the Void arena.
            boss.pos.x =
              ARENA_W / 2 -
              boss.def.w / 2;

            boss.pos.y = 45;

            boss.vel.x = 0;
            boss.vel.y = 0;

            boss.state
              .voidDescentTimer = 0;

            boss.state
              .voidMiddlePlatformY =
              PLATFORMS[1].y;
          }

          boss.currentAttack = null;
          boss.attackTimer = 0;
          boss.actionTimer = 60;
          boss.vel.x = 0;
          boss.vel.y = 0;

          boss.state.slamming = false;
          boss.state.doingVoidBurst = false;

          // Cateus has four phases. Phase 2 uses the normal transformation
          // cinematic; Phases 3 and 4 get immediate title cards.
          if (
            boss.def.id === "cateus" &&
            boss.phase === 2
          ) {
            overlayRef.current = {
              text: "PHASE 3",
              sub:
                "The god's gaze sharpens. The Cat Beam awakens.",
              timer: 105,
            };
          }

          if (
            boss.def.id === "cateus" &&
            boss.phase === 3
          ) {
            overlayRef.current = {
              text: "PHASE 4",
              sub:
                "The CAT Event begins.",
              timer: 120,
            };
          }

          if (
            boss.def.id === "arceus" &&
            boss.phase === 2
          ) {
            overlayRef.current = {
              text: "PHASE 3",
              sub:
                "The Golden Beam descends.",
              timer: 110,
            };
          }

          if (
            boss.def.id === "arceus" &&
            boss.phase === 3
          ) {
            overlayRef.current = {
              text: "PHASE 4",
              sub:
                "THE GOLDEN EVENT begins.",
              timer: 125,
            };
          }

          // Phase 2 cinematic for all bosses.
          // Void Leviathan and Calamitas also get a Phase 3 cinematic.
          const startsPhase2 =
            boss.phase === 1;

          const startsPhase3 =
            boss.phase === 2 &&
            (
              boss.def.id ===
                "void_leviathan" ||
              boss.def.id ===
                "calamitas"
            );

          if (
            startsPhase2 ||
            startsPhase3
          ) {
            boss.state
              .phaseTransformTimer = 1;

            boss.state
              .phaseTransformPhase =
              boss.phase;

            // Clear attacks from the previous phase.
            projectilesRef.current =
              projectilesRef.current.filter(
                p => !p.fromBoss
              );

            overlayRef.current = null;

            return;
          }
        }
      }

      // ── BOSS DESPERATION (20% HP) ────────────────────────────────────────
      const desperationStarted =
        tryActivateBossDesperation(
          boss
        );

      if (desperationStarted) {
        // The final 20% also pushes the boss's theme into its
        // fastest / most intense desperation arrangement.
        setBossMusicStage(
          boss.def.id,
          boss.phase,
          true
        );

        // Clear old boss bullets so the desperation mechanic starts cleanly.
        projectilesRef.current = [];
        player.status = null;

        boss.currentAttack = null;
        boss.attackTimer = 0;
        boss.actionTimer = 18;
        boss.vel.x = 0;
        boss.vel.y = 0;

        overlayRef.current = {
          text:
            desperationStarted.name,
          sub:
            desperationStarted.subtitle,
          timer: 105,
        };
      }

      updateBossDesperation(
        boss,
        player,
        projs,
        frame,
        pid
      );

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
        const centerX = ARENA_W / 2 - boss.def.w / 2;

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
          if (t >= 42 || boss.pos.x < -boss.def.w || boss.pos.x > ARENA_W + boss.def.w || boss.pos.y > CANVAS_H + boss.def.h) {
            boss.state.maledictusDivePhase = undefined;
            boss.state.maledictusDiveTimer = 0;
            boss.pos.x = Math.max(20, Math.min(ARENA_W - boss.def.w - 20, boss.pos.x));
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
        const centerX = ARENA_W / 2 - boss.def.w / 2;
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
              player.hp = trackHealth(player.hp, (Math.max(0, player.hp - 30)));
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
        const centerX = ARENA_W / 2 - boss.def.w / 2;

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
                player.hp = trackHealth(player.hp, (Math.max(0, player.hp - 50)));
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
        const centerX = ARENA_W / 2 - boss.def.w / 2;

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
          player.hp = trackHealth(player.hp, (Math.max(0, player.hp - 1)));
        }
      }

      // ─── Burrowing (Sandworm) ─────────────────────────────────────────────────
      if (boss.state.burrowing) {
        boss.state.burrowTimer = ((boss.state.burrowTimer as number) ?? 0) + 1;
        if ((boss.state.burrowTimer as number) < 45) {
          boss.pos.y += 2.5;
        } else if ((boss.state.burrowTimer as number) < 90) {
          boss.pos.x = Math.random() * (ARENA_W - 200) + 80;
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

      const desperationSpeedMultiplier =
        boss.state
          .desperationActive
          ? 1.18
          : 1;

      // ── VOID LEVIATHAN DESCENT ──────────────────────────────────────────
if (boss.def.id === "void_leviathan") {
  const START_Y = 45;

  // Height where player can comfortably shoot Leviathan
  const ATTACK_Y =
    PLATFORMS[0].y -
    boss.def.h +
    10;

  // 60 FPS × 15 seconds
  const DESCENT_TIME = 900;

  boss.state.voidDescentTimer =
    ((boss.state.voidDescentTimer as number) ?? 0) + 1;

  const timer =
    boss.state.voidDescentTimer as number;

  if (timer <= DESCENT_TIME) {
  const progress =
    timer / DESCENT_TIME;

  const eased =
    progress * progress *
    (3 - 2 * progress);

  boss.pos.x =
    ARENA_W / 2 -
    boss.def.w / 2;

  boss.pos.y =
    START_Y +
    (ATTACK_Y - START_Y) *
      eased;

  boss.vel.x = 0;
  boss.vel.y = 0;

  // Mark Leviathan as descending.
  // Attacks are still allowed.
  boss.state.voidDescending = true;
}
else {
  boss.state.voidDescending = false;

  // Lower the middle platform until it matches
  // the height of the left and right platforms.
  const targetY = PLATFORMS[0].y; // 350

  let middleY =
    (boss.state.voidMiddlePlatformY as number) ??
    PLATFORMS[1].y; // starts at 310

  if (middleY < targetY) {
    middleY += 0.35;

    if (middleY > targetY) {
      middleY = targetY;
    }

    boss.state.voidMiddlePlatformY = middleY;
  }
}

  // Once Leviathan has arrived,
  // lower middle platform to side-platform height.
  const targetY = PLATFORMS[0].y;

  let middleY =
    (boss.state.voidMiddlePlatformY as number) ??
    PLATFORMS[1].y;

  if (middleY < targetY) {
    middleY = Math.min(
      targetY,
      middleY + 0.5
    );

    boss.state.voidMiddlePlatformY =
      middleY;
  }
}

      // ── UKKO: Forest Guardian (stationary) ───────────────────────────────────
      if (boss.def.id === "ukko") {
        if (!boss.state.ukkoInitialized) {
          boss.pos.x = ARENA_W - boss.def.w - 50;
          boss.pos.y = FLOOR_Y - boss.def.h;
          boss.vel.x = 0; boss.vel.y = 0;
          boss.state.ukkoInitialized = true;
          boss.state.bombs = [];
          boss.state.bombTimer = 0;
        }
        // Bomb spawning every 30s
        boss.state.bombTimer = ((boss.state.bombTimer as number) ?? 0) + 1;
        if ((boss.state.bombTimer as number) > 0 && (boss.state.bombTimer as number) % 600 === 0) {
          (boss.state.bombs as Array<{x: number; y: number; id: number}>).push({
            x: 80 + Math.random() * (ARENA_W - 200), y: FLOOR_Y - 30, id: frame,
          });
        }
        // Phase 2 arena slam
        if (boss.state.ukkoSlamming) {
          boss.state.ukkoSlamTimer = ((boss.state.ukkoSlamTimer as number) ?? 0) + 1;
          const originX = ARENA_W - boss.def.w - 50;
          const originY = FLOOR_Y - boss.def.h;
          if (boss.state.ukkoSlamPhase === "descend") {
            const tdx = ARENA_W / 2 - boss.def.w / 2 - boss.pos.x;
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
                if (Math.abs(distR) < 36) { player.hp = trackHealth(player.hp, (Math.max(0, player.hp - 40))); player.iframes = 50; }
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

// ── VOID LEVIATHAN FLIGHT ───────────────────────────────────────────
if (boss.def.id === "void_leviathan") {

  if (!boss.state.voidDescending) {
    const dx =
      (player.pos.x + player.w / 2) -
      (boss.pos.x + boss.def.w / 2);

    const dy =
      (player.pos.y + player.h / 2) -
      (boss.pos.y + boss.def.h / 2);

    if (Math.abs(dx) > 150) {
      boss.vel.x =
        Math.sign(dx) *
        currentPhase.speed *
        desperationSpeedMultiplier;
    } else {
      boss.vel.x *= 0.86;
    }

    if (Math.abs(dy) > 60) {
      boss.vel.y =
        Math.sign(dy) *
        currentPhase.speed *
        0.55;
    } else {
      boss.vel.y *= 0.88;
    }

    boss.pos.x += boss.vel.x;
    boss.pos.y += boss.vel.y;

    boss.pos.x = Math.max(
      20,
      Math.min(
        ARENA_W - boss.def.w - 20,
        boss.pos.x
      )
    );

    boss.pos.y = Math.max(
      60,
      Math.min(
        PLATFORMS[0].y -
          boss.def.h +
          70,
        boss.pos.y
      )
    );
  }
}

// ── CATEUS FLIGHT ──────────────────────────────────────────────────
else if (
  boss.def.id === "cateus" ||
  boss.def.id === "arceus"
) {
  const signatureAttack =
    boss.currentAttack?.startsWith(
      "cateus_"
    ) ||
    boss.currentAttack?.startsWith(
      "arceus_"
    );

  // Signature attacks control Cateus's position themselves.
  if (!signatureAttack) {
    const dx =
      (
        player.pos.x +
        player.w / 2
      ) -
      (
        boss.pos.x +
        boss.def.w / 2
      );

    const dy =
      (
        player.pos.y +
        player.h / 2
      ) -
      (
        boss.pos.y +
        boss.def.h / 2
      );

    if (Math.abs(dx) > 215) {
      boss.vel.x =
        Math.sign(dx) *
        currentPhase.speed *
        desperationSpeedMultiplier;
    }
    else {
      boss.vel.x *= 0.88;
    }

    if (Math.abs(dy) > 80) {
      boss.vel.y =
        Math.sign(dy) *
        currentPhase.speed *
        desperationSpeedMultiplier *
        0.72;
    }
    else {
      boss.vel.y *= 0.90;
    }

    boss.vel.y +=
      Math.sin(
        frame * 0.045
      ) * 0.018;

    boss.pos.x += boss.vel.x;
    boss.pos.y += boss.vel.y;

    boss.pos.x =
      Math.max(
        35,
        Math.min(
          ARENA_W -
          boss.def.w -
          35,
          boss.pos.x
        )
      );

    boss.pos.y =
      Math.max(
        25,
        Math.min(
          CANVAS_H -
          boss.def.h -
          55,
          boss.pos.y
        )
      );
  }
}

// ── THE HIVE MIND ──────────────────────────────────────────────────
else if (
  boss.def.id === "hive_mind"
) {
  // Hive Mind never chases the player.
  // Keep the sprite mathematically centered in the 960x540 arena.
  boss.vel.x = 0;
  boss.vel.y = 0;

  boss.pos.x =
    ARENA_W / 2 -
    boss.def.w / 2;

  boss.pos.y =
    CANVAS_H / 2 -
    boss.def.h / 2;
}

// ── EVERY OTHER BOSS ────────────────────────────────────────────────
else {
  // Gravity
  if (boss.def.arena !== "forest") {
    if (
      boss.pos.y + boss.def.h < FLOOR_Y &&
      !boss.state.burrowing
    ) {
      boss.vel.y += GRAVITY * 0.4;
    }
    else if (!boss.state.swooping) {
      boss.pos.y =
        FLOOR_Y - boss.def.h;

      boss.vel.y = 0;
    }
  }

  // Chase player
  if (boss.def.arena !== "forest") {
    const dx =
      (player.pos.x + player.w / 2) -
      (boss.pos.x + boss.def.w / 2);

    const minDist =
      boss.def.id === "scylla"
        ? 72
        : 160;

    if (Math.abs(dx) > minDist) {
      boss.vel.x =
        Math.sign(dx) *
        currentPhase.speed;
    } else {
      boss.vel.x *= 0.85;
    }

    if (boss.def.arena === "ocean") {
      const dy =
        (player.pos.y + player.h / 2) -
        (boss.pos.y + boss.def.h / 2);

      if (Math.abs(dy) > 80) {
        boss.vel.y =
          Math.sign(dy) *
          currentPhase.speed *
          desperationSpeedMultiplier *
          0.6;
      } else {
        boss.vel.y *= 0.9;
      }

      boss.pos.y = Math.max(
        20,
        Math.min(
          CANVAS_H - boss.def.h - 20,
          boss.pos.y + boss.vel.y
        )
      );
    }

    boss.pos.x += boss.vel.x;

    boss.pos.y +=
      boss.def.arena !== "ocean"
        ? boss.vel.y
        : 0;

    boss.pos.x = Math.max(
      0,
      Math.min(
        ARENA_W - boss.def.w,
        boss.pos.x
      )
     );
     }
     }
      // Attack logic
      if (boss.currentAttack) {
        boss.attackTimer++;
        const attack = currentPhase.attacks.find(a => a.name === boss.currentAttack);
        if (attack) {
          attack.tick?.(boss, player, projs, frame);
          if (boss.attackTimer >= attack.duration) {
            boss.currentAttack = null;
            boss.attackTimer = 0;
            boss.actionTimer =
              boss.state
                .desperationActive
                ? 22 +
                  Math.random() * 18
                : 40 +
                  Math.random() * 30;
          }
        }
      } else {
        boss.actionTimer--;
        if (boss.actionTimer <= 0) {
          const now = frame;
          const cooldownMultiplier =
            boss.def.id !== "hive_mind" && boss.state
              .desperationActive
              ? 0.72
              : 1;

          const available =
            currentPhase.attacks.filter(
              a => {
                if (boss.def.id === "hive_mind") {
                  const lastSpecial =
                    a.name === "hiveMinionSummon"
                      ? boss.state.hiveLastSummonFrame
                      : a.name === "mouthSuck"
                        ? boss.state.hiveLastMouthSuckFrame
                        : undefined;
                  if (typeof lastSpecial === "number") {
                    return now - lastSpecial >= a.cooldown;
                  }
                }
                return now - a.lastUsed >= a.cooldown * cooldownMultiplier;
              }
            );
          if (available.length > 0) {
            // Hive Mind uses orbs between specials instead of randomly
            // spending a turn on a special whose boss-state timer blocks it.
            const chosen = boss.def.id === "hive_mind"
              ? available.find(a => a.name === "hiveMinionSummon")
                ?? available.find(a => a.name === "mouthSuck")
                ?? available.find(a => a.name === "hiveOrbShot")
                ?? available[0]
              : available[Math.floor(Math.random() * available.length)];
            chosen.lastUsed = now;
            boss.currentAttack = chosen.name;
            boss.attackTimer = 0;
            chosen.execute(boss, player, projs, frame);
            playBossShoot(boss.def.id);
          }
          boss.actionTimer =
            boss.state
              .desperationActive
              ? 22 +
                Math.random() * 18
              : 40 +
                Math.random() * 30;
        }
      }
    }

    function updateProjectiles() {
      const player = playerRef.current;
      const boss = bossRef.current;
      const projs = projectilesRef.current;

      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];

        // When the player is inside Blizzard Peak's campfire cave, the boss
        // and its already-fired projectiles pause until the player leaves.
        const blizzardBossPaused =
          boss.def.arena === "blizzard_peak" &&
          !!boss.state.blizzardSheltered &&
          boss.hp > 0;

        if (blizzardBossPaused && p.fromBoss) continue;

        p.pos.x += p.vel.x; p.pos.y += p.vel.y; p.life--;

        if (p.life <= 0 || p.pos.x < -50 || p.pos.x > ARENA_W + 50 || p.pos.y < -100 || p.pos.y > CANVAS_H + 50) {
          projs.splice(i, 1); continue;
        }

        if (
         !p.fromBoss &&
         boss.hp > 0 &&
         boss.iframes <= 0 &&
         boss.def.id !== "ukko"
         ) {
          const bx = boss.pos.x + boss.def.w / 2, by = boss.pos.y + boss.def.h / 2;
          if (Math.hypot(p.pos.x - bx, p.pos.y - by) < Math.max(boss.def.w, boss.def.h) / 2 + p.radius) {
            if (training) {
              dummyDamage.current.hits++;
              dummyDamage.current.last = p.damage;
              dummyDamage.current.total += p.damage;
            } else {
              boss.hp = Math.max(0, boss.hp - p.damage);
            }
            boss.iframes = 8;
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
            player.hp = trackHealth(player.hp, (Math.max(0, player.hp - p.damage))); player.iframes = 40;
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
        if (
          p.fromBoss &&
          p.minionHp !== undefined
        ) {
          const dx =
            (
              player.pos.x +
              player.w / 2
            ) -
            p.pos.x;

          const dy =
            (
              player.pos.y +
              player.h / 2
            ) -
            p.pos.y;

          if (
            boss.def.id === "cateus" ||
            boss.def.id === "arceus"
          ) {
            // Cateus and Arceus minions fly freely in 2D with the player.
            const dist =
              Math.hypot(
                dx,
                dy
              ) || 1;

            const minionSpeed =
              boss.def.id === "arceus"
                ? 3.0
                : 2.7;

            p.vel.x =
              dx / dist * minionSpeed;

            p.vel.y =
              dy / dist * minionSpeed;
          }
          else {
            p.vel.x =
              Math.sign(dx) * 2.2;

            p.pos.y =
              FLOOR_Y -
              p.radius;

            p.vel.y = 0;
          }

          // Most minions use their normal projectile lifetime rules.
          // ARCEUS minions specifically have life: 360 and are removed
          // automatically after about 6 seconds.
          if (
            !(
              boss.def.id === "arceus" &&
              p.color === "#ffd700"
            )
          ) {
            p.life =
              Math.max(
                p.life,
                1
              );
          }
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
            const isArceusMinion =
              boss.def.id === "arceus" &&
              m.color === "#ffd700";

            if (isArceusMinion) {
              // ARCEUS's golden minions cannot be killed.
              // Player shots still collide with them, but deal no damage.
              floatingTextsRef.current.push({
                id: nextFtId++,
                x: m.pos.x,
                y: m.pos.y - 14,
                text: "IMMUNE",
                color: "#fde047",
                life: 38,
                maxLife: 38,
              });

              projs.splice(j, 1);
              if (j < i) i--;
              break;
            }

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

    function updateBossEntrance(boss: BossState, entranceFrame: number) {
      const state = boss.state;
      const total = BOSS_INTRO_FRAMES - 1;
      const progress = Math.max(0, Math.min(1, entranceFrame / total));
      const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
      const easeInOut = (t: number) => t * t * (3 - 2 * t);
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      if (!state.entranceInitialized) {
        state.entranceInitialized = true;

        // Hive Mind begins directly in the center instead of snapping there
        // after the intro animation finishes.
        if (boss.def.id === "hive_mind") {
          state.entranceTargetX =
            ARENA_W / 2 -
            boss.def.w / 2;

          state.entranceTargetY =
            CANVAS_H / 2 -
            boss.def.h / 2;
        }
        else {
          state.entranceTargetX = boss.pos.x;
          state.entranceTargetY = boss.pos.y;
        }
      }

      const tx = state.entranceTargetX as number;
      const ty = state.entranceTargetY as number;

      state.entranceProgress = progress;
      state.entranceAlpha = 1;
      state.entranceScaleX = 1;
      state.entranceScaleY = 1;
      state.entranceRotation = 0;
      state.entranceHidden = false;
      state.entranceClipToFloor = false;
      state.entranceEffect = "generic";

      switch (boss.def.id) {
        case "sandworm": {
          state.entranceEffect = "sand_erupt";
          state.entranceClipToFloor = true;
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.10) / 0.70)));
          boss.pos.x = tx;
          boss.pos.y = lerp(ty + boss.def.h * 0.95, ty, q);
          state.entranceAlpha = Math.min(1, 0.35 + q * 0.85);
          state.entranceRotation = Math.sin(entranceFrame * 0.22) * (1 - q) * 0.06;
          break;
        }

        case "temple_golem": {
          state.entranceEffect = "stone_assemble";
          const q = easeInOut(Math.max(0, Math.min(1, (progress - 0.08) / 0.76)));
          boss.pos.x = tx;
          boss.pos.y = ty + (1 - q) * 22;
          state.entranceAlpha = 0.12 + q * 0.88;
          state.entranceScaleX = 0.25 + q * 0.75;
          state.entranceScaleY = 0.18 + q * 0.82;
          state.entranceRotation = Math.sin(entranceFrame * 0.18) * (1 - q) * 0.08;
          break;
        }

        case "clawdian": {
          state.entranceEffect = "clawdian_jump";
          const balconyX = ARENA_W * 0.76 - boss.def.w / 2;
          const balconyY = 190;
          const startY = balconyY - boss.def.h;
          state.entranceBalconyY = balconyY;

          if (progress < 0.22) {
            boss.pos.x = balconyX;
            boss.pos.y = startY;
          } else {
            const q = easeInOut(Math.max(0, Math.min(1, (progress - 0.22) / 0.64)));
            boss.pos.x = lerp(balconyX, tx, q);
            boss.pos.y = lerp(startY, ty, q) - Math.sin(q * Math.PI) * 130;
          }
          break;
        }

        case "satan": {
          state.entranceEffect = "satan_throne";
          const throneX = ARENA_W / 2 - boss.def.w / 2;
          const seatedY = FLOOR_Y - 88 - boss.def.h * 0.72;
          const standingY = FLOOR_Y - boss.def.h - 48;

          if (progress < 0.18) {
            boss.pos.x = throneX;
            boss.pos.y = seatedY;
            state.entranceScaleY = 0.72;
          } else if (progress < 0.34) {
            const q = easeInOut((progress - 0.18) / 0.16);
            boss.pos.x = throneX;
            boss.pos.y = lerp(seatedY, standingY, q);
            state.entranceScaleY = lerp(0.72, 1, q);
          } else {
            const q = easeInOut(Math.max(0, Math.min(1, (progress - 0.34) / 0.54)));
            boss.pos.x = lerp(throneX, tx, q);
            boss.pos.y = lerp(standingY, ty, q) - Math.sin(q * Math.PI) * 115;
          }
          break;
        }

        case "obliterator": {
  state.entranceEffect = "obliterator_assemble";

  const q = easeInOut(
    Math.max(
      0,
      Math.min(
        1,
        (progress - 0.15) / 0.70
      )
    )
  );

  boss.pos.x = tx;
  boss.pos.y = ty;

  // Hide the complete boss while its pieces are assembling.
  state.entranceAlpha =
    q > 0.92
      ? (q - 0.92) / 0.08
      : 0;

  state.entranceScaleX =
    0.95 + q * 0.05;

  state.entranceScaleY =
    0.95 + q * 0.05;

  break;
        }

        case "calamitas": {
          state.entranceEffect = "calamitas_portal";
          const portalX = ARENA_W * 0.72;
          const portalY = FLOOR_Y - 145;
          state.entrancePortalX = portalX;
          state.entrancePortalY = portalY;

          if (progress < 0.28) {
            boss.pos.x = portalX - boss.def.w / 2;
            boss.pos.y = portalY - boss.def.h / 2;
            state.entranceHidden = true;
            state.entranceAlpha = 0;
          } else {
            const q = easeOut(Math.max(0, Math.min(1, (progress - 0.28) / 0.55)));
            boss.pos.x = lerp(portalX - boss.def.w / 2, tx, q);
            boss.pos.y = lerp(portalY - boss.def.h / 2, ty, q);
            state.entranceAlpha = q;
            state.entranceScaleX = 0.28 + q * 0.72;
            state.entranceScaleY = 0.28 + q * 0.72;
          }
          break;
        }

        case "ignarath": {
          state.entranceEffect = "lava_rise";
          state.entranceClipToFloor = true;
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.12) / 0.68)));
          boss.pos.x = tx;
          boss.pos.y = lerp(ty + boss.def.h * 0.85, ty, q);
          state.entranceAlpha = 0.4 + q * 0.6;
          break;
        }

        case "mirefall": {
          state.entranceEffect = "swamp_rise";
          state.entranceClipToFloor = true;
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.12) / 0.68)));
          boss.pos.x = tx;
          boss.pos.y = lerp(ty + boss.def.h * 0.72, ty, q);
          state.entranceAlpha = 0.35 + q * 0.65;
          break;
        }

        case "frost_titan": {
          state.entranceEffect = "blizzard_reveal";
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.16) / 0.62)));
          boss.pos.x = tx;
          boss.pos.y = ty;
          state.entranceAlpha = q;
          state.entranceScaleX = 1.15 - q * 0.15;
          state.entranceScaleY = 1.15 - q * 0.15;
          break;
        }

        case "crystallex": {
          state.entranceEffect = "crystal_assemble";
          const q = easeInOut(Math.max(0, Math.min(1, (progress - 0.10) / 0.72)));
          boss.pos.x = tx;
          boss.pos.y = ty;
          state.entranceAlpha = 0.15 + q * 0.85;
          state.entranceScaleX = 0.30 + q * 0.70;
          state.entranceScaleY = 0.30 + q * 0.70;
          break;
        }

        case "nexus": {
          state.entranceEffect = "glitch_in";
          const q = Math.max(0, Math.min(1, (progress - 0.10) / 0.70));
          boss.pos.x = tx + Math.sin(entranceFrame * 1.7) * (1 - q) * 10;
          boss.pos.y = ty;
          state.entranceAlpha = 0.2 + q * 0.8;
          state.entranceScaleX = 0.65 + q * 0.35;
          state.entranceScaleY = 1.3 - q * 0.3;
          break;
        }

        case "vharos": {
          state.entranceEffect = "astral_descend";
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.12) / 0.68)));
          boss.pos.x = tx;
          boss.pos.y = lerp(-boss.def.h * 0.7, ty, q);
          state.entranceAlpha = 0.25 + q * 0.75;
          break;
        }

        case "zyx": {
          state.entranceEffect = "swarm_arrival";
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.10) / 0.70)));
          boss.pos.x = lerp(ARENA_W + 90, tx, q);
          boss.pos.y = lerp(70, ty, q) - Math.sin(q * Math.PI) * 45;
          state.entranceAlpha = 0.35 + q * 0.65;
          break;
        }

        case "cerberus": {
          state.entranceEffect = "hell_charge";
          const gateX = ARENA_W / 2 - boss.def.w / 2;
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.22) / 0.62)));
          boss.pos.x = lerp(gateX, tx, q);
          boss.pos.y = ty - Math.sin(q * Math.PI * 3) * 9;
          state.entranceAlpha = progress < 0.18 ? progress / 0.18 : 1;
          break;
        }

        case "gorgath": {
          state.entranceEffect = "sky_drop";
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.14) / 0.68)));
          boss.pos.x = tx;
          boss.pos.y = lerp(-boss.def.h - 25, ty, q);
          state.entranceAlpha = 0.3 + q * 0.7;
          break;
        }

        case "scylla": {
          state.entranceEffect = "lightning_drop";
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.18) / 0.62)));
          boss.pos.x = tx;
          boss.pos.y = lerp(-boss.def.h - 15, ty, q);
          state.entranceAlpha = q;
          break;
        }

        case "maledictus": {
          state.entranceEffect = "spectral_form";
          const q = easeOut(Math.max(0, Math.min(1, (progress - 0.12) / 0.70)));
          boss.pos.x = tx;
          boss.pos.y = ty - (1 - q) * 30;
          state.entranceAlpha = q;
          state.entranceScaleX = 0.75 + q * 0.25;
          state.entranceScaleY = 1.25 - q * 0.25;
          break;
        }

        default: {
          const q = easeOut(Math.max(0, Math.min(1, progress / 0.55)));
          boss.pos.x = tx;
          boss.pos.y = ty;
          state.entranceAlpha = 0.2 + q * 0.8;
          break;
        }
      }

      if (progress >= 0.995) {
        boss.pos.x = tx;
        boss.pos.y = ty;
        state.entranceAlpha = 1;
        state.entranceScaleX = 1;
        state.entranceScaleY = 1;
        state.entranceRotation = 0;
        state.entranceHidden = false;
        state.entranceClipToFloor = false;
      }
    }

    function draw() {
      const player = playerRef.current;
      const boss = bossRef.current;
      const frame = frameRef.current;
      const temple = templeEscapeRef.current;
      if (temple) {
        const cinematic = temple.phase === "intro" || temple.phase === "outro" || temple.phase === "complete";
        drawTempleCorridor(ctx, temple, frame);
        if (temple.phase === "intro") {
          ctx.save(); ctx.translate(480, FLOOR_Y - 20); ctx.rotate(Math.PI / 2); ctx.scale(.6, .6);
          boss.def.drawBoss(ctx, { ...boss, pos: { x: -boss.def.w / 2, y: -boss.def.h / 2 } }, frame); ctx.restore();
          const stagedPlayer = { ...player, iframes: 0, pos: { x: 175, y: FLOOR_Y - player.h } };
          drawPlayer(ctx, stagedPlayer, frame, activeWeaponRef.current, skin, 0);
          if (temple.timer >= 1800) {
            const leaderX = 1080 - Math.min(1, (temple.timer - 1800) / 2000) * 430;
            drawTempleHorde(ctx, leaderX, frame, temple.timer < 3800);
            drawPursuer(ctx, leaderX, FLOOR_Y, frame, temple.timer < 3800, temple.timer >= 9000);
          }
        } else if (cinematic) {
          drawTempleHorde(ctx, 530, frame, false);
          drawPursuer(ctx, 530, FLOOR_Y, frame, false, temple.timer >= 1800 && temple.timer < 4000);
        } else {
          ctx.save(); ctx.translate(-temple.cameraX, 0);
          drawTempleHorde(ctx, temple.pursuerX, frame, temple.phase === "chase");
          drawPursuer(ctx, temple.pursuerX, FLOOR_Y, frame, temple.phase === "chase");
          drawPlayer(ctx, player, frame, activeWeaponRef.current, skin, 0); ctx.restore();
          const portal = { x: temple.exitX - temple.cameraX, feetY: FLOOR_Y, theme: "machine_temple" as const, destination: "exit" as const };
          if (portal.x > -80 && portal.x < CANVAS_W + 80) {
            drawVictoryPortal(ctx, portal, frame, temple.phase === "exit" && Math.abs(player.pos.x - temple.exitX) < 75, controller.connected ? "A" : isTouchDevice ? "JUMP" : kl(keybindsRef.current.jump));
            if (temple.phase === "chase") { ctx.fillStyle = "#9affaf"; for (let i = -2; i <= 2; i++) ctx.fillRect(portal.x + i * 13, FLOOR_Y - 115, 4, 115); }
          }
        }
        drawTempleOverlay(ctx, temple, controller.connected ? "A" : isTouchDevice ? "JUMP" : kl(keybindsRef.current.jump));
        return;
      }
      const escapeScene = calamitasEscapeRef.current;
      if (escapeScene) {
        drawCalamitasHorizon(ctx, escapeScene, frame);
        ctx.save(); ctx.translate(-escapeScene.cameraX, 0);
        drawCalamitasPlatforms(ctx, escapeScene, frame);
        const cinematic = escapeScene.phase === "explosion" || escapeScene.phase === "complete";
        ctx.save();
        if (cinematic) ctx.globalAlpha = Math.max(0, 1 - escapeScene.cutsceneMs / 650);
        drawPlayer(ctx, player, frame, activeWeaponRef.current, skin, swordSwingRef.current);
        ctx.restore(); ctx.restore();
        const portal = victoryPortalRef.current;
        if (portal) {
          const screenPortal = { ...portal, x: portal.x - escapeScene.cameraX };
          if (screenPortal.x > -50 && screenPortal.x < CANVAS_W + 50) {
            drawVictoryPortal(ctx, screenPortal, frame, !cinematic && nearVictoryPortal(portal, player), controller.connected ? "A" : isTouchDevice ? "JUMP" : kl(keybindsRef.current.jump));
          }
        }
        drawCalamitasEscapeOverlay(ctx, escapeScene, frame, controller.connected ? "A" : isTouchDevice ? "JUMP" : kl(keybindsRef.current.jump));
        return;
      }

      const focusX = introTimerRef.current > 0 ? boss.pos.x + boss.def.w / 2 : player.pos.x + player.w / 2;
      const targetCamera = arenaCameraTarget(focusX);
      arenaCameraRef.current += (targetCamera - arenaCameraRef.current) * (1 - Math.exp(-elapsedFrameMs / 120));
      ctx.save(); ctx.translate(-arenaCameraRef.current, 0);

     if (
       boss.def.id === "arceus" ||
       (boss.def.arena as string) === "arceus_heaven"
     ) {
       drawArceusArenaBackground(
         ctx,
         frame,
         boss.phase
       );
     }
     else if (
       boss.def.id === "cateus" ||
       (boss.def.arena as string) === "cateus_sky"
     ) {
       drawCateusArenaBackground(
         ctx,
         frame,
         boss.phase
       );
     }
     else if (boss.def.arena === "forest") drawForestBackground(ctx, frame);
     else if (boss.def.arena === "desert") drawDesertBackground(ctx, frame);
     else if (boss.def.arena === "swamp") drawSwampBackground(ctx, frame);
     else if (boss.def.arena === "witch_tower_top") drawWitchTowerTopBackground(ctx, frame);
     else if (boss.def.arena === "ocean") drawOceanBackground(ctx, frame);
     else if (boss.def.arena === "hive") drawHiveBackground(ctx, frame);
     else if (boss.def.arena === "corrupt_server") drawCorruptedServerBackground(ctx, frame);
     else if (boss.def.arena === "void") drawVoidBackground(ctx, frame);
     else if (boss.def.arena === "astral_halo") drawAstralHaloBackground(ctx, frame, boss.phase >= 1);
     else if (boss.def.arena === "obliterator_temple") drawObliteratorTempleBackground(ctx, frame);
     else if (boss.def.arena === "volcano") drawVolcanoBackground(ctx, frame);
     else if (boss.def.arena === "hell_gate") drawHellGateBackground(ctx, frame);
     else if (boss.def.arena === "hell_throne") drawHellThroneBackground(ctx, frame);
     else if (boss.def.arena === "blizzard_peak") drawBlizzardPeakBackground(ctx,frame,boss.phase >= 1);
     else if (boss.def.id === "calamitas") drawCalamitasHorizon(ctx, null, frame);
     else if (boss.def.arena === "chaos") drawChaosBackground(ctx, frame, boss.phase >= 1, calamitasInstability(calamitasEscapeRef.current));
     else if (boss.def.arena === "sky_palace_gate") drawSkyPalaceGateBackground(ctx, frame);
     else if (boss.def.arena === "sky_palace_interior") drawSkyPalaceInteriorBackground(ctx, frame);
     else if (boss.def.arena === "sky_palace_top") drawSkyPalaceTopBackground(ctx, frame);
     else if (boss.def.arena === "maledictus_hall") drawMaledictusHallBackground(ctx, frame);
     else if (boss.def.arena === "crystal_cavern") drawCrystalCavernBackground(ctx, frame);
     else drawBackground(ctx, boss.def.bgGradient, frame);

      // Progressive visual damage to the arena as the fight gets worse.
      if (!calamitasEscapeRef.current) drawArenaDestruction(
        ctx,
        boss,
        frame
      );

      // Desperation aura / screen-edge pulse at <=20% HP.
      if (!calamitasEscapeRef.current) drawBossDesperationEffects(
        ctx,
        boss,
        frame
      );

      // Shadow Golem glowing floor
      if (boss.def.id === "shadow_golem" && boss.state.floorGlowing) {
        const ft = boss.state.floorGlowTimer as number ?? 0;
        drawGlowingFloor(ctx, Math.max(0, Math.min(1, ft / 60)), frame);
      }

      if (boss.def.id === "calamitas") {
  drawCalamitasPlatforms(ctx, calamitasEscapeRef.current, frame);
}
else if (boss.def.arena === "void") {
  drawVoidPlatforms(
    ctx,
    frame,
    (boss.state.voidMiddlePlatformY as number) ??
      PLATFORMS[1].y
  );
}
else if (
  boss.def.id !== "cateus" &&
  boss.def.id !== "arceus" &&
  boss.def.arena !== "ocean"
) {
  drawPlatforms(ctx, boss, frame);
}

 // Hazards draw ON TOP of the arena floor
 if (!calamitasEscapeRef.current) drawArenaHazards(ctx, boss, frame);

      // Draw hazards after the normal platforms/floor so quicksand, poison,
      // lava warnings, and Blizzard Peak's cave/whiteout stay clearly visible.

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

      // Boss entrance particles / portals / dust draw behind the boss sprite.
      if (introTimerRef.current > 0) {
        drawBossEntranceEffects(ctx, boss, frame);
      }

     // Boss
     const bossDeathDuration =
       getBossDeathDuration(
         boss.def.id
       );

     if (
       boss.hp > 0 ||
       boss.deathTimer <
         bossDeathDuration
     ) {

        // Shadow Golem charge glow
        if (
          boss.hp > 0 &&
          boss.def.id === "shadow_golem" &&
          boss.state.voidBurstPhase === "charge"
        ) {
          const t =
            boss.state.voidBurstTimer as number ?? 0;

          const chargeAlpha =
            Math.min(
              0.7,
              t / 180 * 0.7
            );

          const pulse =
            0.8 +
            Math.sin(frame * 0.15) *
              0.2;

          ctx.save();
          ctx.globalAlpha =
            chargeAlpha * pulse;
          ctx.fillStyle = "#a78bfa";
          ctx.shadowColor = "#a78bfa";
          ctx.shadowBlur = 40;

          ctx.beginPath();
          ctx.arc(
            boss.pos.x +
              boss.def.w / 2,
            boss.pos.y +
              boss.def.h / 2,
            55 + pulse * 15,
            0,
            Math.PI * 2
          );
          ctx.fill();

          ctx.restore();
        }

        const drawBossSprite = () => {
          if (
            boss.state.entranceHidden
          ) {
            return;
          }

          ctx.save();

          if (
            introTimerRef.current > 0
          ) {
            const alpha =
              (boss.state
                .entranceAlpha as number) ??
              1;

            const scaleX =
              (boss.state
                .entranceScaleX as number) ??
              1;

            const scaleY =
              (boss.state
                .entranceScaleY as number) ??
              1;

            const rotation =
              (boss.state
                .entranceRotation as number) ??
              0;

            const centerX =
              boss.pos.x +
              boss.def.w / 2;

            const centerY =
              boss.pos.y +
              boss.def.h / 2;

            ctx.globalAlpha *= alpha;

            if (
              boss.state
                .entranceClipToFloor
            ) {
              ctx.beginPath();
              ctx.rect(
                0,
                0,
                ARENA_W,
                FLOOR_Y + 4
              );
              ctx.clip();
            }

            ctx.translate(
              centerX,
              centerY
            );

            ctx.rotate(
              rotation
            );

            ctx.scale(
              scaleX,
              scaleY
            );

            ctx.translate(
              -centerX,
              -centerY
            );
          }

          boss.def.drawBoss(
            ctx,
            boss,
            frame
          );

          ctx.restore();
        };

        if (
          boss.deathTimer > 0
        ) {
          drawBossDeathSequence(
            ctx,
            boss,
            frame,
            drawBossSprite
          );
        }
        else if (
          (
            boss.state
              .phaseTransformTimer as number ??
            0
          ) > 0
        ) {
          const transformationPhase =
            (
              boss.state
                .phaseTransformPhase as number ??
              1
            );

          if (
            transformationPhase === 2
          ) {
            drawBossPhase3Transformation(
              ctx,
              boss,
              frame,
              drawBossSprite
            );
          }
          else {
            drawBossPhase2Transformation(
              ctx,
              boss,
              frame,
              drawBossSprite
            );
          }
        }
        else {
          const isPartialBurrow =
            boss.state.burrowing &&
            (
              boss.state
                .burrowTimer as number ??
              0
            ) < 90;

          if (isPartialBurrow) {
            const pct =
              Math.min(
                1,
                (
                  boss.state
                    .burrowTimer as number
                ) / 45
              );

            ctx.save();

            ctx.beginPath();

            ctx.rect(
              0,
              0,
              ARENA_W,
              FLOOR_Y -
                boss.def.h *
                  (1 - pct) +
                boss.def.h
            );

            ctx.clip();

            drawBossSprite();

            ctx.restore();
          }
          else if (
            !boss.state.burrowing ||
            (
              boss.state
                .burrowTimer as number ??
              0
            ) > 90
          ) {
            drawBossSprite();
          }
        }
      }

      // Boss-specific remains / scars left after the death cinematic.
      if (
        boss.deathTimer > 0 && !calamitasEscapeRef.current
      ) {
        drawBossVictoryAftermath(
          ctx,
          boss,
          frame
        );
      }

      // Shockwave ring
      const sw = boss.state.shockwave as ShockwaveState | null;
      if (sw && sw.radius < sw.maxRadius) drawShockwave(ctx, sw);

      // Projectiles
      for (const p of projectilesRef.current) drawProjectile(ctx, p, frame);

      const portal = victoryPortalRef.current;


      // Player
      const journey = portalJourneyRef.current;
      ctx.save();
      if (portal && journey) {
        const pose = portalDeparture(portal, journey.frame, journey.fromX, journey.fromY);
        const centerX = player.pos.x + player.w / 2, centerY = player.pos.y + player.h / 2;
        ctx.globalAlpha = pose.alpha;
        ctx.translate(centerX, centerY); ctx.scale(pose.scale, pose.scale); ctx.translate(-centerX, -centerY);
      }
      const escape = calamitasEscapeRef.current;
      if (escape && (escape.phase === "explosion" || escape.phase === "complete")) {
        ctx.globalAlpha *= Math.max(0, 1 - escape.cutsceneMs / 650);
      }
      drawPlayer(ctx, player, frame, activeWeaponRef.current, skin, swordSwingRef.current );
      ctx.restore();
      const aim = controller.input.current;
      if (Math.hypot(aim.aimX, aim.aimY) > 0 && ["hand_cannon", "bow", "staff", "spear"].includes(activeWeaponRef.current)) {
        const length = Math.hypot(aim.aimX, aim.aimY);
        const x = player.pos.x + player.w / 2 + aim.aimX / length * 90;
        const y = player.pos.y + player.h / 2 + aim.aimY / length * 90;
        ctx.save(); ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.moveTo(x, y - 11); ctx.lineTo(x, y + 11); ctx.stroke(); ctx.restore();
      }

      ctx.restore();
      if (portal) {
        const screenPortal = { ...portal, x: portal.x - arenaCameraRef.current };
        if (screenPortal.x > -55 && screenPortal.x < CANVAS_W + 55) drawVictoryPortal(ctx, screenPortal, frame, !portalJourneyRef.current && nearVictoryPortal(portal, player), controller.connected ? "A" : isTouchDevice ? "JUMP" : kl(keybindsRef.current.jump));
        else {
          const right = screenPortal.x >= CANVAS_W;
          const route = portal.destination === "next" ? "Next boss" : portal.destination === "finish" ? "Finish run" : "Exit";
          const label = right ? `${route} →` : `← ${route}`;
          ctx.save(); ctx.font = "bold 14px monospace"; ctx.textAlign = right ? "right" : "left";
          const width = ctx.measureText(label).width + 16;
          ctx.fillStyle = "rgba(2,6,23,.85)"; ctx.fillRect(right ? CANVAS_W - width - 10 : 10, 105, width, 26);
          ctx.fillStyle = "#67e8f9"; ctx.fillText(label, right ? CANVAS_W - 18 : 18, 123); ctx.restore();
        }
      }
      // HUD
      if (!calamitasEscapeRef.current) drawHUD(ctx, player, boss, bossIndex, totalBosses, isBossRush);
      if (boss.hp > 0 && ARENA_W > CANVAS_W) {
        const bossX = boss.pos.x + boss.def.w / 2 - arenaCameraRef.current;
        if (bossX < 0 || bossX > CANVAS_W) {
          const right = bossX > CANVAS_W;
          ctx.save(); ctx.font = "bold 13px monospace"; ctx.textAlign = right ? "right" : "left";
          const label = right ? `${boss.def.name} →` : `← ${boss.def.name}`;
          const width = ctx.measureText(label).width + 16;
          ctx.fillStyle = "rgba(2,6,23,.85)"; ctx.fillRect(right ? CANVAS_W - width - 10 : 10, 105, width, 25);
          ctx.fillStyle = "#fef08a"; ctx.fillText(label, right ? CANVAS_W - 18 : 18, 122); ctx.restore();
        }
      }
      const boosts = boostRef.current;
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "bold 16px monospace";
      if (boosts.pickup >= 0) {
        const color = ["#fbbf24", "#67e8f9", "#86efac"][boosts.pickup];
        const x = ARENA_W / 2 - arenaCameraRef.current;
        const y = FLOOR_Y - 25 + Math.sin(frame * 0.09) * 4;
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 16;
        const glow = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 17);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.45, color);
        glow.addColorStop(1, "#111827");
        ctx.fillStyle = glow;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#111827";
        ctx.font = "bold 19px monospace";
        ctx.textBaseline = "middle";
        ctx.fillText(["↑", "»", "+"][boosts.pickup], x, y);
        ctx.textBaseline = "alphabetic";
        ctx.font = "bold 13px monospace";
        ctx.fillStyle = color;
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 3;
        const label = ["POWER", "QUICK", "HEAL"][boosts.pickup];
        ctx.strokeText(label, x, FLOOR_Y - 49);
        ctx.fillText(label, x, FLOOR_Y - 49);
        ctx.restore();
      }
      const active = [
        boosts.powerUntil > boosts.elapsed ? "Power ×1.25" : "",
        boosts.hasteUntil > boosts.elapsed ? "Quick attacks" : "",
        boosts.healUntil > boosts.elapsed ? "Health restored" : "",
      ].filter(Boolean).join("  •  ");
      ctx.fillStyle = "#fde68a";
      if (active && !calamitasEscapeRef.current) ctx.fillText(active, CANVAS_W / 2, 68);
      if (training) {
        const { hits, last, total } = dummyDamage.current;
        ctx.fillText(`Hits: ${hits}   Last hit: ${last}   Total damage: ${total}`, CANVAS_W / 2, 94);
      }
      ctx.restore();

      if (activeWeaponRef.current === "bow") {
        const ammo = bowRef.current;
        ctx.save();
        ctx.font = "bold 18px monospace";
        ctx.textAlign = "center";
        const label = ammo.reloadFrames > 0
          ? "RELOADING " + (ammo.reloadFrames / 60).toFixed(1) + "s"
          : "ARROWS " + ammo.arrows + " / " + BOW_CAPACITY;
        const labelWidth = ctx.measureText(label).width + 24;
        ctx.fillStyle = "rgba(2,6,23,0.85)";
        ctx.fillRect((CANVAS_W - labelWidth) / 2, CANVAS_H - 38, labelWidth, 30);
        ctx.fillStyle = ammo.reloadFrames > 0 ? "#fde047" : "#d9f99d";
        ctx.fillText(label, CANVAS_W / 2, CANVAS_H - 17);
        ctx.restore();
      }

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
      ctx.save(); ctx.translate(-arenaCameraRef.current, 0);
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
      const escapeOverlay = calamitasEscapeRef.current;
      if (escapeOverlay) drawCalamitasEscapeOverlay(ctx, escapeOverlay, frame, controller.connected ? "A" : isTouchDevice ? "JUMP" : kl(keybindsRef.current.jump));
    }

    function gameLoop() {
      const now = performance.now();
      controller.poll(now);
      elapsedFrameMs = Math.min(100, Math.max(0, now - previousFrameTime));
      previousFrameTime = now;
      if (doneRef.current) return;
      if (pausedRef.current) {
        animRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      const frame = frameRef.current;
const player = playerRef.current;
const boss = bossRef.current;

// Defeat leaves the player in the arena until they choose to take the exit.
// Keep this before every arena hazard, attack, pickup, and combat timer update.
if (!training && boss.hp <= 0 && boss.deathTimer > 0) {
  const duration = getBossDeathDuration(boss.def.id);
  const jumpDown = keysRef.current.jump || controller.input.current.confirm;
  if (boss.deathTimer >= Math.max(60, duration - 55) && !boss.state.deathVictoryCuePlayed) {
    boss.state.deathVictoryCuePlayed = true;
    overlayRef.current = { text: "BOSS DEFEATED!", sub: bossDef.id === "calamitas" ? "The chaos core is destabilizing…" : "A way forward is opening…", timer: 55 };
    if (bossDef.id !== "calamitas" && bossDef.id !== "obliterator") playVictory();
  }
  if (bossDef.id === "obliterator" && boss.deathTimer >= duration) {
    if (!templeEscapeRef.current) {
      templeEscapeRef.current = createTempleEscape(player.pos.x);
      player.vel.x = 0; player.vel.y = 0; player.pos.y = FLOOR_Y - player.h;
      overlayRef.current = null; setEscapeCutscene(true);
      portalJumpHeldRef.current = jumpDown;
    }
    const scene = templeEscapeRef.current;
    const before = scene.phase;
    if (scene.phase === "chase" || scene.phase === "exit") updatePlayer(true);
    player.hp = victoryHpRef.current ?? player.hp; player.iframes = 0;
    const caught = advanceTempleEscape(scene, elapsedFrameMs, player.pos.x, player.pos.y, player.h, frame);
    if (caught) { player.pos.x = scene.startX; player.pos.y = FLOOR_Y - player.h; player.vel.x = 0; player.vel.y = 0; }
    if (enterTempleExit(scene, player.pos.x + player.w / 2, player.pos.y + player.h, jumpDown, portalJumpHeldRef.current)) { player.vel.x = 0; player.vel.y = 0; }
    const cinematic = scene.phase === "intro" || scene.phase === "outro" || scene.phase === "complete";
    if (scene.phase !== before) setEscapeCutscene(cinematic);
    if (!cinematic) {
      const target = Math.max(scene.exitX - 160, Math.min(scene.startX - 280, player.pos.x - CANVAS_W * .4));
      scene.cameraX += (target - scene.cameraX) * (1 - Math.exp(-elapsedFrameMs / 120));
    }
    portalJumpHeldRef.current = jumpDown; draw();
    if (scene.phase === "complete") {
      doneRef.current = true; playVictory(); onHpUpdate?.(player.hp);
      resultCallbackRef.current?.(finishedResultRef.current ?? battleResult(true)); onVictory(player.hp); return;
    }
    boss.deathTimer++; frameRef.current++; animRef.current = requestAnimationFrame(gameLoop); return;
  }
  if (bossDef.id === "calamitas" && boss.deathTimer >= duration) {
    if (!calamitasEscapeRef.current) {
      calamitasEscapeRef.current = createCalamitasEscape();
      portalJumpHeldRef.current = jumpDown;
      overlayRef.current = null;
    }
    const escape = calamitasEscapeRef.current;
    advanceCalamitasEscape(escape, elapsedFrameMs, player.pos.x + player.w / 2, player.pos.y + player.h);
    if (escape.phase !== "rising" && !victoryPortalRef.current) {
      const destination = isBossRush ? (bossIndex + 1 < totalBosses ? "next" : "finish") : isEndless ? "next" : "exit";
      victoryPortalRef.current = calamitasExitPortal(destination);
      portalJumpHeldRef.current = jumpDown;
    }
    const exit = victoryPortalRef.current;
    if (exit && enterVictoryPortal(exit, player, jumpDown, portalJumpHeldRef.current) &&
        beginCalamitasExplosion(escape, player.pos.x + player.w / 2, player.pos.y + player.h / 2)) {
      setEscapeCutscene(true);
      player.vel.x = 0; player.vel.y = 0;
      playBossHit();
    }
    if (escape.phase === "explosion" || escape.phase === "complete") {
      const progress = Math.min(1, escape.cutsceneMs / 650);
      player.pos.x = escape.departureX + (CALAMITAS_EXIT.x - escape.departureX) * progress - player.w / 2;
      player.pos.y = escape.departureY + (CALAMITAS_EXIT.feetY - 46 - escape.departureY) * progress - player.h / 2;
    } else {
      updatePlayer(true);
      if (player.pos.y > CANVAS_H + 75) {
        // A missed jump retries only the escape, preserving the earned boss clear.
        calamitasEscapeRef.current = createCalamitasEscape(escape.attempts + 1);
        victoryPortalRef.current = null;
        player.pos.x = ARENA_W / 2 - player.w / 2;
        player.pos.y = FLOOR_Y - player.h;
        player.vel.x = 0; player.vel.y = 0; player.onGround = true;
      }
    }
    portalJumpHeldRef.current = jumpDown;
    draw();
    if (escape.phase === "complete") {
      doneRef.current = true;
      playVictory();
      onHpUpdate?.(player.hp);
      resultCallbackRef.current?.(finishedResultRef.current ?? battleResult(true));
      onVictory(player.hp);
      return;
    }
    boss.deathTimer++; frameRef.current++;
    animRef.current = requestAnimationFrame(gameLoop);
    return;
  }
  if (boss.deathTimer >= duration && !victoryPortalRef.current) {
    const floating = bossDef.arena === "ocean" || bossDef.id === "cateus" || bossDef.id === "arceus" ||
      ["cateus_sky", "arceus_heaven"].includes(bossDef.arena as string) || cheatSettings.flying;
    const destination = isBossRush ? (bossIndex + 1 < totalBosses ? "next" : "finish") : isEndless ? "next" : "exit";
    victoryPortalRef.current = createVictoryPortal(bossDef.arena ?? "standard", floating, destination, bossDef.id, (boss.state.voidMiddlePlatformY as number | undefined) ?? PLATFORMS[1].y);
    // Require a fresh press; holding Jump through the kill must not skip the portal.
    portalJumpHeldRef.current = jumpDown;
    overlayRef.current = null;
  }
  const portal = victoryPortalRef.current;
  if (portal && !portalJourneyRef.current && enterVictoryPortal(portal, player, jumpDown, portalJumpHeldRef.current)) {
    portalJourneyRef.current = { frame: 0, fromX: player.pos.x + player.w / 2, fromY: player.pos.y + player.h / 2 };
    player.vel.x = 0;
    player.vel.y = 0;
  }
  const journey = portalJourneyRef.current;
  if (portal && journey) {
    const departure = portalDeparture(portal, journey.frame++, journey.fromX, journey.fromY);
    player.pos.x = departure.x - player.w / 2;
    player.pos.y = departure.y - player.h / 2;
    if (departure.complete) {
      doneRef.current = true;
      onHpUpdate?.(player.hp);
      resultCallbackRef.current?.(finishedResultRef.current ?? battleResult(true));
      onVictory(player.hp);
      return;
    }
  } else {
    updatePlayer(true);
  }
  portalJumpHeldRef.current = jumpDown;
  draw();
  boss.deathTimer++;
  frameRef.current++;
  animRef.current = requestAnimationFrame(gameLoop);
  return;
}

// ── Boss intro ───────────────────────────────────────────────────
if (introTimerRef.current > 0) {
  // Don't let old held keys activate immediately after the intro.
  keysRef.current.left = false;
  keysRef.current.right = false;
  keysRef.current.up = false;
  keysRef.current.down = false;
  keysRef.current.jump = false;
  keysRef.current.shoot = false;
  keysRef.current.ability = false;

  const entranceFrame = BOSS_INTRO_FRAMES - introTimerRef.current;
  updateBossEntrance(boss, entranceFrame);
  draw();

  introTimerRef.current--;
  frameRef.current++;

  animRef.current = requestAnimationFrame(gameLoop);
  return;
}

if (introTimerRef.current > 0) {
  keysRef.current.left = false;
  keysRef.current.right = false;
  keysRef.current.up = false;
  keysRef.current.down = false;
  keysRef.current.jump = false;
  keysRef.current.shoot = false;
  keysRef.current.ability = false;

  // Freeze movement during boss entrance
  player.vel.x = 0;
  player.vel.y = 0;

  boss.vel.x = 0;
  boss.vel.y = 0;

  const entranceFrame =
    BOSS_INTRO_FRAMES - introTimerRef.current;

  updateBossEntrance(
    boss,
    entranceFrame
  );

  draw();

  introTimerRef.current--;
  frameRef.current++;

  animRef.current =
    requestAnimationFrame(gameLoop);

  return;
}

// ── Phase 2 transformation ───────────────────────────────────────
const phaseTransformTimer =
  (
    boss.state
      .phaseTransformTimer as number ??
    0
  );

if (
  phaseTransformTimer > 0 &&
  boss.hp > 0
) {
  // Lock all controls while the transformation cinematic plays.
  keysRef.current.left = false;
  keysRef.current.right = false;
  keysRef.current.up = false;
  keysRef.current.down = false;
  keysRef.current.jump = false;
  keysRef.current.shoot = false;
  keysRef.current.ability = false;

  player.vel.x = 0;
  player.vel.y = 0;

  boss.vel.x = 0;
  boss.vel.y = 0;

  const transformationPhase =
    (
      boss.state
        .phaseTransformPhase as number ??
      1
    );

  const isPhase3Transformation =
    transformationPhase === 2;

  const transformDuration =
    isPhase3Transformation
      ? getBossPhase3Duration(
          boss.def.id
        )
      : getBossPhase2Duration(
          boss.def.id
        );

  draw();

  if (
    phaseTransformTimer >=
    transformDuration
  ) {
    boss.state
      .phaseTransformTimer = 0;

    boss.state
      .phaseTransformPhase = undefined;

    // A short recovery window prevents an attack from firing on the
    // exact frame the cinematic ends.
    boss.actionTimer =
      Math.max(
        boss.actionTimer,
        45
      );

    player.iframes =
      Math.max(
        player.iframes,
        30
      );

    boss.iframes =
      Math.max(
        boss.iframes,
        18
      );

    overlayRef.current = {
      text:
        isPhase3Transformation
          ? "PHASE 3"
          : "PHASE 2",

      sub:
        isPhase3Transformation
          ? getBossPhase3Subtitle(
              boss.def.id
            )
          : getBossPhase2Subtitle(
              boss.def.id
            ),

      timer:
        isPhase3Transformation
          ? 105
          : 75
    };
  }
  else {
    boss.state
      .phaseTransformTimer =
      phaseTransformTimer + 1;
  }

  frameRef.current++;

  animRef.current =
    requestAnimationFrame(
      gameLoop
    );

  return;
}

// ── Normal fight ─────────────────────────────────────────────────
const hazardFrame = hazardFrameRef.current++;
if (boss.hp > 0) battleStatsRef.current.elapsedMs += elapsedFrameMs;
updatePlayer();
const p = player;

// ═════════════════════════════════════════════════════════════════════════════
// ARENA HAZARDS
// ═════════════════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────────────────
// DESERT — QUICKSAND
//
// 0–10 sec  = normal
// 10–15 sec = quicksand
// then repeat
// ─────────────────────────────────────────────────────────────────────────────
if (boss.def.arena === "desert") {
  const hazardTime = hazardFrame % 900; // starts when the fight actually begins

  const quicksandWarning =
    hazardTime >= 480 && hazardTime < 600;

  const quicksandActive =
    hazardTime >= 600;

  boss.state.quicksandWarning = quicksandWarning;
  boss.state.quicksandActive = quicksandActive;

  const touchingFloor =
    p.pos.y + p.h >= FLOOR_Y - 6;

  if (quicksandActive && touchingFloor) {
    // Slow the player while stuck in sand
    p.vel.x *= 0.90;

    const exposure =
      ((boss.state.quicksandExposure as number) ?? 0) + 1;

    boss.state.quicksandExposure = exposure;

    // Stay in quicksand for 2 seconds → 35 damage
    if (
      exposure >= 120 &&
      !boss.state.quicksandDamageTaken
    ) {
      p.hp = trackHealth(p.hp, (Math.max(0, p.hp - 35)));
      p.iframes = Math.max(p.iframes, 45);

      floatingTextsRef.current.push({
        id: nextFtId++,
        x: p.pos.x + p.w / 2,
        y: p.pos.y - 10,
        text: "-35 QUICKSAND",
        color: "#fbbf24",
        life: 70,
        maxLife: 70,
      });

      boss.state.quicksandDamageTaken = true;
    }
  } else {
    boss.state.quicksandExposure = 0;
  }

  // Reset damage allowance for the next quicksand cycle
  if (!quicksandActive) {
    boss.state.quicksandDamageTaken = false;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// VOLCANO — LAVA ERUPTIONS
//
// 0–8 sec   = safe
// 8–10 sec  = warning
// 10–11 sec = eruption
// ─────────────────────────────────────────────────────────────────────────────
if (boss.def.arena === "volcano") {
  const hazardTime = hazardFrame % 660;

  const eruptionWarning =
    hazardTime >= 480 && hazardTime < 600;

  const eruptionActive =
    hazardTime >= 600;

  boss.state.volcanoWarning = eruptionWarning;
  boss.state.volcanoErupting = eruptionActive;

  const cycle = Math.floor(hazardFrame / 660);

  // Change eruption positions every cycle
  const eruptionPatterns = [
    [180, 650],
    [330, 800],
    [150, 480, 820],
    [280, 690],
  ];

  const eruptionPoints =
    eruptionPatterns[cycle % eruptionPatterns.length];

  boss.state.volcanoEruptionPoints = eruptionPoints;

  const playerCenterX =
    p.pos.x + p.w / 2;

  const touchingFloor =
    p.pos.y + p.h >= FLOOR_Y - 8;

  if (eruptionActive && touchingFloor) {
    const hitByEruption = eruptionPoints.some(
      x => Math.abs(playerCenterX - x) < 48
    );

    if (
      hitByEruption &&
      !boss.state.volcanoHazardHit
    ) {
      p.hp = trackHealth(p.hp, (Math.max(0, p.hp - 25)));
      p.iframes = Math.max(p.iframes, 50);

      floatingTextsRef.current.push({
        id: nextFtId++,
        x: p.pos.x + p.w / 2,
        y: p.pos.y - 10,
        text: "-25 LAVA",
        color: "#fb923c",
        life: 70,
        maxLife: 70,
      });

      boss.state.volcanoHazardHit = true;
    }
  }

  if (!eruptionActive) {
    boss.state.volcanoHazardHit = false;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// SWAMP — POISON WATER
//
// Standing in the swamp water for 1.5 sec causes poison damage.
// Platforms remain safe.
// ─────────────────────────────────────────────────────────────────────────────
if (boss.def.arena === "swamp") {
  const touchingPoisonWater =
    p.pos.y + p.h >= FLOOR_Y - 6;

  if (touchingPoisonWater) {
    // Water slows movement slightly
    p.vel.x *= 0.96;

    const exposure =
      ((boss.state.poisonWaterExposure as number) ?? 0) + 1;

    boss.state.poisonWaterExposure = exposure;

    // Every 1.5 seconds in the water
    if (exposure >= 90) {
      p.hp = trackHealth(p.hp, (Math.max(0, p.hp - 8)));
      p.iframes = Math.max(p.iframes, 20);

      floatingTextsRef.current.push({
        id: nextFtId++,
        x: p.pos.x + p.w / 2,
        y: p.pos.y - 10,
        text: "-8 POISON",
        color: "#a3e635",
        life: 60,
        maxLife: 60,
      });

      // Reset so it can damage again if they stay in it
      boss.state.poisonWaterExposure = 0;
    }
  } else {
    boss.state.poisonWaterExposure = 0;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// WITCH TOWER — PLAGUE GAS ZONES
//
// Every 7 seconds:
//   1 second warning
//   5 seconds active gas
//
// Standing in active gas = 10 damage per second.
// Move out of the gas to stop taking damage.
// ─────────────────────────────────────────────────────────────────────────────
if (boss.def.arena === "witch_tower_top") {
  type PlagueGasZone = {
    x: number;
    radius: number;
    timer: number;
  };

  boss.state.plagueGasSpawnTimer =
    ((boss.state.plagueGasSpawnTimer as number) ?? 0) + 1;

  const gasZones =
    (boss.state.plagueGasZones as PlagueGasZone[]) ?? [];

  boss.state.plagueGasZones = gasZones;

  // Spawn a new set every 7 seconds
  if ((boss.state.plagueGasSpawnTimer as number) >= 420) {
    boss.state.plagueGasSpawnTimer = 0;

    const playerCenterX =
      p.pos.x + p.w / 2;

    // One zone targets where the player currently is
    const targetX = Math.max(
      90,
      Math.min(ARENA_W - 90, playerCenterX)
    );

    // Second zone appears somewhere else
    let randomX =
      100 + Math.random() * (ARENA_W - 200);

    // Try not to overlap the targeted zone too much
    if (Math.abs(randomX - targetX) < 180) {
      randomX =
        targetX < ARENA_W / 2
          ? ARENA_W - 160
          : 160;
    }

    gasZones.push({
      x: targetX,
      radius: 82,
      timer: 0,
    });

    gasZones.push({
      x: randomX,
      radius: 70,
      timer: 0,
    });
  }

  // Update existing gas zones
  for (let i = gasZones.length - 1; i >= 0; i--) {
    const zone = gasZones[i];

    zone.timer++;

    // 60 frame warning + 300 frame gas = 6 seconds total
    if (zone.timer > 360) {
      gasZones.splice(i, 1);
    }
  }

  const playerCenterX =
    p.pos.x + p.w / 2;

  // Gas becomes dangerous after its 1-second warning
  const playerInsideGas = gasZones.some(zone => {
    const gasActive =
      zone.timer >= 60 &&
      zone.timer <= 360;

    const insideHorizontally =
      Math.abs(playerCenterX - zone.x) <
      zone.radius;

    // Gas rises above the ground, so normal jumps
    // won't completely avoid it.
    const playerLowEnough =
      p.pos.y + p.h >
      FLOOR_Y - 125;

    return (
      gasActive &&
      insideHorizontally &&
      playerLowEnough
    );
  });

  if (playerInsideGas) {
    boss.state.plagueGasExposure =
      ((boss.state.plagueGasExposure as number) ?? 0) + 1;

    // 10 damage every full second spent inside gas
    if ((boss.state.plagueGasExposure as number) >= 60) {
      p.hp = trackHealth(p.hp, (Math.max(0, p.hp - 10)));

      boss.state.plagueGasExposure = 0;

      floatingTextsRef.current.push({
        id: nextFtId++,
        x: p.pos.x + p.w / 2,
        y: p.pos.y - 10,
        text: "-10 PLAGUE",
        color: "#a3e635",
        life: 60,
        maxLife: 60,
      });

      playPlayerHit();
    }
  } else {
    // Moving out of the cloud resets exposure
    boss.state.plagueGasExposure = 0;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// BLIZZARD PEAK — WHITEOUT SURGE + CAMPFIRE SHELTER
//
// 0–8 sec   = normal blizzard
// 8–10 sec  = warning
// 10–15 sec = deadly whiteout
// then repeat
//
// The cave is on the far-left side of the arena. While the player is inside,
// the boss and its projectiles pause and the player's attacks are disabled.
// The hazard timer keeps running, so the player can wait out the whiteout.
// ─────────────────────────────────────────────────────────────────────────────
if (boss.def.arena === "blizzard_peak") {
  const hazardTime = hazardFrame % 900;

  const blizzardWarning =
    hazardTime >= 480 && hazardTime < 600;

  const blizzardActive =
    hazardTime >= 600;

  const playerCenterX = p.pos.x + p.w / 2;
  const playerFeetY = p.pos.y + p.h;

  // Cave opening occupies the far-left section of the mountain.
  const inCave =
    playerCenterX <= 215 &&
    playerFeetY >= FLOOR_Y - 155;

  boss.state.blizzardWarning = blizzardWarning;
  boss.state.blizzardActive = blizzardActive;
  boss.state.blizzardSheltered = inCave;

  // Whiteout damage: exactly 10 HP once per second while exposed.
  if (
    blizzardActive &&
    !inCave &&
    hazardFrame % 60 === 0
  ) {
    p.hp = trackHealth(p.hp, (Math.max(0, p.hp - 10)));

    floatingTextsRef.current.push({
      id: nextFtId++,
      x: p.pos.x + p.w / 2,
      y: p.pos.y - 10,
      text: "-10 BLIZZARD",
      color: "#e0f2fe",
      life: 65,
      maxLife: 65,
    });
  }
}

const bossPausedByBlizzardShelter =
  boss.def.arena === "blizzard_peak" &&
  !!boss.state.blizzardSheltered &&
  boss.hp > 0;

if (training) {
  boss.iframes = Math.max(0, boss.iframes - 1);
} else if (!bossPausedByBlizzardShelter) {
  updateBoss();
}

updateProjectiles();

const boost = boostRef.current;
boost.elapsed += elapsedFrameMs;
if (boost.pickup < 0 && boost.elapsed >= boost.next) {
  boost.pickup = boost.count++ % 3;
}
if (boost.pickup >= 0 && Math.abs(player.pos.x + player.w / 2 - ARENA_W / 2) < 55
  && player.pos.y + player.h >= FLOOR_Y - 42 && player.pos.y < FLOOR_Y) {
  if (boost.pickup === 0) boost.powerUntil = boost.elapsed + 8000;
  if (boost.pickup === 1) boost.hasteUntil = boost.elapsed + 8000;
  if (boost.pickup === 2) {
    player.hp = Math.min(player.maxHp, player.hp + 25);
    boost.healUntil = boost.elapsed + 1600;
  }
  boost.pickup = -1;
  boost.next = boost.elapsed + BOOST_SPAWN_COOLDOWN_MS;
}

if (cheatSettings.godMode) {
  player.hp = trackHealth(player.hp, (player.maxHp));

  // Clear hit i-frames before drawing so God Mode never triggers
  // the normal damage-flash invisibility effect.
  player.iframes = 0;

  player.status = null;
}

draw();

      if (
        boss.hp <= 0 &&
        boss.deathTimer === 0
      ) {
        finishedResultRef.current = battleResult(true);
        victoryHpRef.current = player.hp;
        if (bossDef.id === "calamitas") boostRef.current.pickup = -1;
        portalJumpHeldRef.current = keysRef.current.jump || controller.input.current.confirm;
        boss.deathTimer = 1;

        // Freeze the boss and stop any unfinished attack.
        boss.currentAttack = null;
        boss.attackTimer = 0;
        boss.vel.x = 0;
        boss.vel.y = 0;

        // Remove leftover enemy projectiles so the player cannot die
        // during a death cinematic.
        projectilesRef.current =
          projectilesRef.current.filter(
            p => !p.fromBoss
          );

        // Give the player temporary protection from arena hazards while
        // the death animation is playing.
        player.iframes =
          Math.max(
            player.iframes,
            getBossDeathDuration(
              boss.def.id
            ) + 30
          );

        overlayRef.current = null;

        stopBossMusic();
      }

      if (
        player.hp <= 0 &&
        !cheatSettings.godMode &&
        !doneRef.current
      ) {
        if (!overlayRef.current) {
          overlayRef.current = { text: "DEFEATED!", sub: "You fell in battle...", timer: 120 };
          stopBossMusic();
        }
        if (frame > 120) { doneRef.current = true; resultCallbackRef.current?.(battleResult(false)); onGameOver(); return; }
      }

      frameRef.current++;
      animRef.current = requestAnimationFrame(gameLoop);
    }

    animRef.current = requestAnimationFrame(gameLoop);
    return () => { cancelAnimationFrame(animRef.current); };
  }, [
    bossDef,
    weapon,
    training,
    isBossRush,
    bossIndex,
    totalBosses,
    onVictory,
    onGameOver,
    onHpUpdate,
    playerHp,
    playerUpgrades,
    cheatSettings,
  ]);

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
    <div
      data-controller-battle
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        background: "#000",
        containerType: "size",
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onClick={resumeAudio}
        onPointerDown={resumeAudio}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          imageRendering: "auto",
          touchAction: "none",
        }}
        tabIndex={0}
      />

      {controller.connected && !paused && !escapeCutscene && (
        <div style={{ position: "absolute", bottom: "max(8px, env(safe-area-inset-bottom))", right: "max(8px, env(safe-area-inset-right))", textAlign: "right", pointerEvents: "none", color: "#e0e7ff", background: "rgba(0,0,0,.65)", padding: "4px 8px", borderRadius: 6, fontSize: "clamp(9px, 1.4vw, 12px)", maxWidth: "80%" }}>
          {weaponLabel} · LS: Move · RS: Aim · A: Jump · X / RT: Attack · Y / LT: Ability · B: Dodge · LB / RB: Weapon · Menu: Pause
        </div>
      )}

      {/* ── Mobile controls ─────────────────────────────────────────────────── */}
      {isTouchDevice &&
        !escapeCutscene &&
        !paused &&
        !showRotateHint && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 20,
              pointerEvents: "none",
              fontFamily: "monospace",
            }}
          >
            {/* Pause button */}
            <button
              type="button"
              aria-label="Pause"
              onPointerDown={(e) => {
                e.preventDefault();
                releaseMobileMovement();
                keysRef.current.shoot = false;
                keysRef.current.ability = false;
                setPaused(true);
              }}
              style={{
                position: "absolute",
                top: "max(8px, env(safe-area-inset-top))",
                right: "max(8px, env(safe-area-inset-right))",
                width: "clamp(44px, 12cqh, 52px)",
                height: "clamp(44px, 12cqh, 52px)",
                borderRadius: 12,
                border: "2px solid rgba(255,255,255,0.55)",
                background: "rgba(8,10,20,0.62)",
                color: "#fff",
                fontSize: "clamp(16px, 3vw, 22px)",
                fontWeight: 900,
                pointerEvents: "auto",
                touchAction: "none",
                backdropFilter: "blur(4px)",
              }}
            >
              Ⅱ
            </button>

            {/* Analog-style movement pad */}
            <div
              aria-label="Movement joystick"
              role="application"
              onPointerDown={
                handleJoystickPointerDown
              }
              onPointerMove={
                handleJoystickPointerMove
              }
              onPointerUp={
                handleJoystickPointerEnd
              }
              onPointerCancel={
                handleJoystickPointerEnd
              }
              onLostPointerCapture={
                handleJoystickPointerEnd
              }
              style={{
                position: "absolute",
                left: "max(12px, env(safe-area-inset-left))",
                bottom: "max(10px, env(safe-area-inset-bottom))",
                width: "clamp(80px, min(17cqw, 28cqh), 124px)",
                aspectRatio: "1 / 1",
                borderRadius: "50%",
                border: "2px solid rgba(255,255,255,0.34)",
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.10) 0%, rgba(15,23,42,0.52) 66%, rgba(2,6,23,0.68) 100%)",
                boxShadow:
                  "inset 0 0 22px rgba(255,255,255,0.08)",
                pointerEvents: "auto",
                touchAction: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: "42%",
                  aspectRatio: "1 / 1",
                  borderRadius: "50%",
                  background:
                    "rgba(226,232,240,0.74)",
                  border:
                    "2px solid rgba(255,255,255,0.72)",
                  boxShadow:
                    "0 3px 14px rgba(0,0,0,0.42)",
                  transform:
                    `translate(calc(-50% + ${joystickKnob.x}px), calc(-50% + ${joystickKnob.y}px))`,
                  pointerEvents: "none",
                }}
              />

              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 5,
                  transform: "translateX(-50%)",
                  color: "rgba(255,255,255,0.50)",
                  fontSize: 13,
                  pointerEvents: "none",
                }}
              >
                ▲
              </span>

              <span
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 5,
                  transform: "translateX(-50%)",
                  color: "rgba(255,255,255,0.50)",
                  fontSize: 13,
                  pointerEvents: "none",
                }}
              >
                ▼
              </span>

              <span
                style={{
                  position: "absolute",
                  left: 7,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "rgba(255,255,255,0.50)",
                  fontSize: 13,
                  pointerEvents: "none",
                }}
              >
                ◀
              </span>

              <span
                style={{
                  position: "absolute",
                  right: 7,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "rgba(255,255,255,0.50)",
                  fontSize: 13,
                  pointerEvents: "none",
                }}
              >
                ▶
              </span>
            </div>

            {/* Right-side combat controls */}
            <div
              style={{
                position: "absolute",
                right: "max(12px, env(safe-area-inset-right))",
                bottom: "max(10px, env(safe-area-inset-bottom))",
                display: "grid",
                gridTemplateColumns: "repeat(2, var(--action-size))",
                gridTemplateRows: "repeat(2, var(--action-size))",
                gap: "clamp(6px, 2cqh, 12px)",
                ["--action-size" as string]: "clamp(44px, min(10cqw, 17cqh), 68px)",
                pointerEvents: "none",
              }}
            >
              <MobileActionButton
                label="ATTACK"
                ariaLabel="Attack"
                size="large"
                style={{
                  gridColumn: 2,
                  gridRow: 2,
                }}
                onDown={() =>
                  setMobileKey(
                    "shoot",
                    true
                  )
                }
                onUp={() =>
                  setMobileKey(
                    "shoot",
                    false
                  )
                }
              />

              <MobileActionButton
                label="ABILITY"
                ariaLabel="Special ability"
                style={{
                  gridColumn: 2,
                  gridRow: 1,
                }}
                onDown={() =>
                  setMobileKey(
                    "ability",
                    true
                  )
                }
                onUp={() =>
                  setMobileKey(
                    "ability",
                    false
                  )
                }
              />

              <MobileActionButton
                label={
                  bossDef.id === "cateus" ||
                  bossDef.id === "arceus" ||
                  bossDef.arena === "ocean" ||
                  cheatSettings.flying
                    ? "UP"
                    : "JUMP"
                }
                ariaLabel="Jump or move up"
                style={{
                  gridColumn: 1,
                  gridRow: 2,
                }}
                onDown={() =>
                  setMobileKey(
                    "jump",
                    true
                  )
                }
                onUp={() =>
                  setMobileKey(
                    "jump",
                    false
                  )
                }
              />
            </div>
          </div>
        )}

      {/* Portrait phones get a clear landscape prompt instead of tiny controls. */}
      {isTouchDevice &&
        showRotateHint && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              background:
                "rgba(0,0,0,0.88)",
              color: "#fff",
              textAlign: "center",
              fontFamily: "monospace",
              pointerEvents: "auto",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 42,
                  marginBottom: 10,
                }}
              >
                ↻
              </div>

              <div
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  letterSpacing: 2,
                }}
              >
                ROTATE TO LANDSCAPE
              </div>

              <div
                style={{
                  marginTop: 8,
                  color: "#94a3b8",
                  fontSize: 12,
                }}
              >
                Boss Rush Arena is designed
                for landscape play on mobile.
              </div>
            </div>
          </div>
        )}

      {paused && (
        <div data-controller-menu style={{
          position: "absolute", inset: 0,
          background: "rgba(0,0,0,0.65)",
          display: "flex", alignItems: "center", justifyContent: "center",
          backdropFilter: "blur(3px)",
        }}>
          <div style={{
            background: "rgba(10,8,25,0.97)",
            border: "2px solid #6366f1",
            borderRadius: 18,
            width: "min(420px, calc(100% - 24px))",
            maxHeight: "calc(100% - 24px)",
            overflowY: "auto",
            boxSizing: "border-box",
            padding: "clamp(18px, 4vw, 32px) clamp(18px, 5vw, 36px) clamp(18px, 4vw, 28px)",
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
                  {onRestart && <PauseBtn color="#155e75" hoverColor="#0e7490" onClick={onRestart}>
                    X · Restart Fight
                  </PauseBtn>}
                  <PauseBtn color="#374151" hoverColor="#1f2937" onClick={() => setShowSettings(true)}>
                    ⚙ Settings
                  </PauseBtn>
                  <PauseBtn color="#7f1d1d" hoverColor="#991b1b" onClick={handleExit}>
                    ✕ Exit to Menu
                  </PauseBtn>
                </div>

                <div style={{ marginTop: 18, textAlign: "center", color: "#4b5563", fontSize: 11 }}>
                  {controller.connected ? "Menu: Resume · B: Back · X: Restart" : isTouchDevice ? "Tap Resume to continue" : "Press Tab to resume"}
                </div>
              </>
            ) : (
              /* ── Settings panel ── */
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                  <button
                    aria-label="Back to pause menu"
                    onClick={() => { setShowSettings(false); setRemapping(null); }}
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

// ── Mobile touch button ───────────────────────────────────────────────────────
function MobileActionButton({
  label,
  ariaLabel,
  onDown,
  onUp,
  size = "normal",
  style,
}: {
  label: string;
  ariaLabel: string;
  onDown: () => void;
  onUp: () => void;
  size?: "normal" | "large";
  style?: React.CSSProperties;
}) {
  const diameter =
    size === "large"
      ? "var(--action-size, 64px)"
      : "var(--action-size, 56px)";

  const release = (
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    onUp();
  };

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(
          e.pointerId
        );
        onDown();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      style={{
        width: diameter,
        height: diameter,
        borderRadius: "50%",
        border:
          "2px solid rgba(255,255,255,0.62)",
        background:
          size === "large"
            ? "rgba(30,64,175,0.70)"
            : "rgba(30,41,59,0.70)",
        color: "#fff",
        fontFamily: "monospace",
        fontWeight: 1000,
        fontSize:
          size === "large"
            ? "clamp(10px, 2.8cqh, 13px)"
            : "clamp(10px, 2.8cqh, 13px)",
        letterSpacing:
          size === "large"
            ? 0.5
            : 1,
        boxShadow:
          "0 4px 16px rgba(0,0,0,0.38)",
        backdropFilter: "blur(4px)",
        pointerEvents: "auto",
        touchAction: "none",
        ...style,
      }}
    >
      {label}
    </button>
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

