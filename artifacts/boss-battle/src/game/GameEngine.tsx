import React, { useRef, useEffect, useCallback } from "react";
import { Player, BossState, Projectile } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y, GRAVITY, PLAYER_SPEED, PLAYER_JUMP, SHOOT_COOLDOWN, PLAYER_BULLET_SPEED, PLAYER_BULLET_DAMAGE, PLATFORMS, PLAYER_MAX_HP } from "./constants";
import { drawBackground, drawPlatforms, drawPlayer, drawProjectile, drawHUD, drawOverlayText, drawShockwave, drawGlowingFloor, drawSlamWarning, ShockwaveState } from "./draw";
import { BossDefinition, createBossState } from "./bosses";
import { playStep, playPlayerShoot, playBossShoot, playPlayerHit, playBossHit, startBossMusic, stopBossMusic, playVictory, resumeAudio } from "./audio";

interface Props {
  bossDef: BossDefinition;
  isBossRush: boolean;
  bossIndex: number;
  totalBosses: number;
  onVictory: () => void;
  onGameOver: () => void;
  playerHp?: number;
  onHpUpdate?: (hp: number) => void;
}

type Keys = { left: boolean; right: boolean; up: boolean; jump: boolean; shoot: boolean; };

let nextProjId = 1;
function pid() { return nextProjId++; }

export default function GameEngine({ bossDef, isBossRush, bossIndex, totalBosses, onVictory, onGameOver, playerHp, onHpUpdate }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const keysRef = useRef<Keys>({ left: false, right: false, up: false, jump: false, shoot: false });
  const frameRef = useRef<number>(0);

  const playerRef = useRef<Player>({
    pos: { x: 80, y: FLOOR_Y - 48 },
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
  const overlayRef = useRef<{ text: string; sub: string; timer: number } | null>(null);
  const doneRef = useRef<boolean>(false);
  const pausedRef = useRef<boolean>(false);
  const prevPlayerHpRef = useRef<number>(playerHp ?? PLAYER_MAX_HP);
  const prevBossHpRef = useRef<number>(bossDef.maxHp);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    resumeAudio();
    if (e.code === "Tab") {
      e.preventDefault();
      pausedRef.current = !pausedRef.current;
      return;
    }
    if (pausedRef.current) return;
    const k = keysRef.current;
    if (e.code === "ArrowLeft" || e.code === "KeyA") k.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") k.right = true;
    if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") k.up = true;
    if (e.code === "Space" || e.code === "KeyZ") k.shoot = true;
    if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault();
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const k = keysRef.current;
    if (e.code === "ArrowLeft" || e.code === "KeyA") k.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") k.right = false;
    if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") k.up = false;
    if (e.code === "Space" || e.code === "KeyZ") k.shoot = false;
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

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    function updatePlayer() {
      const p = playerRef.current;
      const k = keysRef.current;
      const frame = frameRef.current;

      if (k.left) { p.vel.x = -PLAYER_SPEED; p.facing = -1; }
      else if (k.right) { p.vel.x = PLAYER_SPEED; p.facing = 1; }
      else p.vel.x *= 0.75;

      if ((k.left || k.right) && p.onGround) playStep(p.onGround);

      if (k.up && p.onGround) { p.vel.y = PLAYER_JUMP; p.onGround = false; }

      if (k.shoot && p.shootCooldown <= 0) {
        p.shootCooldown = SHOOT_COOLDOWN;
        projectilesRef.current.push({
          id: pid(),
          pos: { x: p.pos.x + (p.facing === 1 ? p.w : 0), y: p.pos.y + p.h / 2 },
          vel: { x: PLAYER_BULLET_SPEED * p.facing, y: 0 },
          radius: 6, damage: PLAYER_BULLET_DAMAGE, color: "#a5f3fc", fromBoss: false, life: 120, type: "normal",
        });
        playPlayerShoot();
      }
      if (p.shootCooldown > 0) p.shootCooldown--;

      p.vel.y += GRAVITY;
      p.pos.x += p.vel.x;
      p.pos.y += p.vel.y;
      p.pos.x = Math.max(0, Math.min(CANVAS_W - p.w, p.pos.x));

      p.onGround = false;
      if (p.pos.y + p.h >= FLOOR_Y) { p.pos.y = FLOOR_Y - p.h; p.vel.y = 0; p.onGround = true; }

      for (const plat of PLATFORMS) {
        if (p.pos.x + p.w > plat.x && p.pos.x < plat.x + plat.w &&
            p.vel.y >= 0 && p.pos.y + p.h >= plat.y && p.pos.y + p.h <= plat.y + plat.h + 12) {
          p.pos.y = plat.y - p.h; p.vel.y = 0; p.onGround = true;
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
        if (p.status.damagePerFrame && frame % 20 === 0) p.hp = Math.max(0, p.hp - p.status.damagePerFrame);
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
          boss.actionTimer = 60;
          // Clear special states on phase change
          boss.state.slamming = false;
          boss.state.doingVoidBurst = false;
        }
      }

      if (boss.iframes > 0) boss.iframes--;
      if (boss.hp < prevBossHpRef.current) playBossHit();
      prevBossHpRef.current = boss.hp;

      // ─── SANDWORM: Ground Slam state machine (phase 2 only) ──────────────────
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
          // Hold in place and charge — draw function shows glow
          if (t >= 80) {
            boss.state.slamPhase = "jump";
            boss.state.slamTimer = 0;
            boss.vel.y = -24; // large upward launch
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
            // Check ring collision with player (only on ground)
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

      // ─── SHADOW GOLEM: Void Explosion state machine ───────────────────────────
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
          // 3 seconds of glowing (180 frames)
          if (t >= 180) {
            boss.state.voidBurstPhase = "burst";
            boss.state.voidBurstTimer = 0;
          }
          return;
        }

        if (boss.state.voidBurstPhase === "burst") {
          if (t === 1) {
            // Emit burst in all directions
            for (let i = 0; i < 20; i++) {
              const angle = (i / 20) * Math.PI * 2;
              projs.push({
                id: pid(),
                pos: { x: boss.pos.x + boss.def.w / 2, y: boss.pos.y + boss.def.h / 2 },
                vel: { x: Math.cos(angle) * 9, y: Math.sin(angle) * 9 },
                radius: 9, damage: 15, color: "#a78bfa", fromBoss: true, life: 200, type: "normal",
              });
            }
            // Activate glowing floor for 8 seconds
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

      // Shadow Golem: glowing floor damage
      if (boss.def.id === "shadow_golem" && boss.state.floorGlowing) {
        boss.state.floorGlowTimer = ((boss.state.floorGlowTimer as number) ?? 0) - 1;
        if ((boss.state.floorGlowTimer as number) <= 0) boss.state.floorGlowing = false;
        // 5 damage per second — only on the actual floor, not platforms
        const playerFeetY = player.pos.y + player.h;
        const isOnFloor = Math.abs(playerFeetY - FLOOR_Y) < 4;
        if (isOnFloor && frame % 12 === 0 && player.iframes <= 0) {
          player.hp = Math.max(0, player.hp - 1);
          if (player.hp <= 0) playPlayerHit();
        }
      }

      // ─── Standard burrowing (Sandworm) ───────────────────────────────────────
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

      // Gravity
      if (boss.pos.y + boss.def.h < FLOOR_Y && !boss.state.burrowing) {
        boss.vel.y += GRAVITY * 0.4;
      } else if (!boss.state.swooping) {
        boss.pos.y = FLOOR_Y - boss.def.h;
        boss.vel.y = 0;
      }

      // Chase player
      const currentPhase = boss.def.phases[boss.phase];
      const dx = (player.pos.x + player.w / 2) - (boss.pos.x + boss.def.w / 2);
      const minDist = 160;
      if (Math.abs(dx) > minDist) boss.vel.x = Math.sign(dx) * currentPhase.speed;
      else boss.vel.x *= 0.85;

      boss.pos.x += boss.vel.x;
      boss.pos.y += boss.vel.y;
      boss.pos.x = Math.max(0, Math.min(CANVAS_W - boss.def.w, boss.pos.x));

      // Attack logic
      if (boss.currentAttack) {
        boss.attackTimer++;
        const attack = currentPhase.attacks.find(a => a.name === boss.currentAttack);
        if (attack && boss.attackTimer >= attack.duration) {
          boss.currentAttack = null; boss.attackTimer = 0; boss.actionTimer = 40 + Math.random() * 30;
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
            projs.splice(i, 1); continue;
          }
        }

        if (p.fromBoss && player.iframes <= 0) {
          const px = player.pos.x + player.w / 2, py = player.pos.y + player.h / 2;
          if (Math.hypot(p.pos.x - px, p.pos.y - py) < player.w / 2 + p.radius) {
            player.hp = Math.max(0, player.hp - p.damage); player.iframes = 40;
            if (p.type === "fire" && Math.random() < 0.35) player.status = { type: "burn", duration: 120, damagePerFrame: 1 };
            else if (p.type === "ice" && Math.random() < 0.3) player.status = { type: "freeze", duration: 100, damagePerFrame: 0.5 };
            else if (p.type === "poison" && Math.random() < 0.4) player.status = { type: "poison", duration: 150, damagePerFrame: 0.8 };
            projs.splice(i, 1); continue;
          }
        }
      }
    }

    function draw() {
      const player = playerRef.current;
      const boss = bossRef.current;
      const frame = frameRef.current;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      drawBackground(ctx, boss.def.bgGradient, frame);

      // Shadow Golem glowing floor (draw before platforms so platforms appear on top)
      if (boss.def.id === "shadow_golem" && boss.state.floorGlowing) {
        const floorTimer = boss.state.floorGlowTimer as number ?? 0;
        const intensity = Math.min(1, Math.min(floorTimer / 60, (480 - (480 - floorTimer)) / 60 + 1));
        drawGlowingFloor(ctx, Math.max(0, Math.min(1, floorTimer / 60)), frame);
      }

      drawPlatforms(ctx);

      // Sandworm slam warning during windup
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

        // Shadow Golem charge glow overlay
        if (boss.def.id === "shadow_golem" && boss.state.voidBurstPhase === "charge") {
          const t = boss.state.voidBurstTimer as number ?? 0;
          const chargeAlpha = Math.min(0.7, t / 180 * 0.7);
          const pulse = 0.8 + Math.sin(frameRef.current * 0.15) * 0.2;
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
      drawPlayer(ctx, player, frame);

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

      // Overlay
      const ov = overlayRef.current;
      if (ov && ov.timer > 0) {
        drawOverlayText(ctx, ov.text, ov.sub, Math.min(1, ov.timer / 30));
        ov.timer--;
      }

      // Controls hint
      if (frame < 300) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (300 - frame) / 60);
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(CANVAS_W / 2 - 170, CANVAS_H - 44, 340, 32);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "12px monospace";
        ctx.textAlign = "center";
        ctx.fillText("WASD/Arrows: Move  |  W/Space: Jump  |  Z/Space: Shoot", CANVAS_W / 2, CANVAS_H - 24);
        ctx.textAlign = "left";
        ctx.restore();
      }
    }

    function drawPauseMenu() {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      // Dim overlay
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.62)";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Panel
      const pw = 380, ph = 280, px = (CANVAS_W - pw) / 2, py = (CANVAS_H - ph) / 2;
      ctx.fillStyle = "rgba(15,15,30,0.96)";
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 16);
      ctx.fill();
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 16);
      ctx.stroke();

      // Title
      ctx.fillStyle = "#e0e7ff";
      ctx.font = "bold 32px monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = "#818cf8";
      ctx.shadowBlur = 16;
      ctx.fillText("⏸  PAUSED", CANVAS_W / 2, py + 54);
      ctx.shadowBlur = 0;

      // Divider
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 24, py + 74);
      ctx.lineTo(px + pw - 24, py + 74);
      ctx.stroke();

      // Controls list
      const controls = [
        ["TAB", "Resume game"],
        ["WASD / Arrows", "Move"],
        ["W / Space", "Jump"],
        ["Z / Space", "Shoot"],
      ];
      ctx.font = "13px monospace";
      ctx.textAlign = "left";
      controls.forEach(([key, desc], i) => {
        const ry = py + 104 + i * 38;
        // Key badge
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.roundRect(px + 28, ry - 16, 130, 24, 6);
        ctx.fill();
        ctx.fillStyle = "#a5b4fc";
        ctx.textAlign = "center";
        ctx.fillText(key, px + 28 + 65, ry);
        // Description
        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "left";
        ctx.fillText(desc, px + 174, ry);
      });

      ctx.textAlign = "left";
      ctx.restore();
    }

    function gameLoop() {
      if (doneRef.current) return;

      if (pausedRef.current) {
        drawPauseMenu();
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
  }, [bossDef, isBossRush, bossIndex, totalBosses, onVictory, onGameOver, onHpUpdate, playerHp]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      onClick={resumeAudio}
      style={{ display: "block", width: "100%", height: "100%", imageRendering: "auto" }}
      tabIndex={0}
    />
  );
}
