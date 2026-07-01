import React, { useRef, useEffect, useCallback } from "react";
import { Player, BossState, Projectile } from "./types";
import { CANVAS_W, CANVAS_H, FLOOR_Y, GRAVITY, PLAYER_SPEED, PLAYER_JUMP, SHOOT_COOLDOWN, PLAYER_BULLET_SPEED, PLAYER_BULLET_DAMAGE, PLATFORMS, PLAYER_MAX_HP } from "./constants";
import { drawBackground, drawPlatforms, drawPlayer, drawProjectile, drawHUD, drawOverlayText } from "./draw";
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

type Keys = {
  left: boolean; right: boolean; up: boolean; jump: boolean; shoot: boolean;
};

let nextProjId = 1;
function pid() { return nextProjId++; }

export default function GameEngine({ bossDef, isBossRush, bossIndex, totalBosses, onVictory, onGameOver, playerHp, onHpUpdate }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const keysRef = useRef<Keys>({ left: false, right: false, up: false, jump: false, shoot: false });
  const frameRef = useRef<number>(0);

  // Game state refs (mutable, no re-renders)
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
  // Track previous boss projectile count to detect new boss shots
  const prevBossProjCountRef = useRef<number>(0);
  // Track previous player hp to detect hits
  const prevPlayerHpRef = useRef<number>(playerHp ?? PLAYER_MAX_HP);
  const prevBossHpRef = useRef<number>(bossDef.maxHp);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    resumeAudio();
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

  // Start boss music when entering fight
  useEffect(() => {
    startBossMusic(bossDef.id);
    return () => {
      stopBossMusic();
    };
  }, [bossDef.id]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    function updatePlayer() {
      const p = playerRef.current;
      const k = keysRef.current;
      const frame = frameRef.current;

      const wasMoving = (k.left || k.right) && p.onGround;

      // Movement
      if (k.left) { p.vel.x = -PLAYER_SPEED; p.facing = -1; }
      else if (k.right) { p.vel.x = PLAYER_SPEED; p.facing = 1; }
      else p.vel.x *= 0.75;

      // Step sound
      if ((k.left || k.right) && p.onGround) {
        playStep(p.onGround);
      }

      // Jump
      if ((k.up) && p.onGround) {
        p.vel.y = PLAYER_JUMP;
        p.onGround = false;
      }

      // Shoot
      if (k.shoot && p.shootCooldown <= 0) {
        p.shootCooldown = SHOOT_COOLDOWN;
        projectilesRef.current.push({
          id: pid(),
          pos: { x: p.pos.x + (p.facing === 1 ? p.w : 0), y: p.pos.y + p.h / 2 },
          vel: { x: PLAYER_BULLET_SPEED * p.facing, y: 0 },
          radius: 6, damage: PLAYER_BULLET_DAMAGE,
          color: "#a5f3fc", fromBoss: false, life: 120, type: "normal",
        });
        playPlayerShoot();
      }
      if (p.shootCooldown > 0) p.shootCooldown--;

      // Gravity
      p.vel.y += GRAVITY;
      p.pos.x += p.vel.x;
      p.pos.y += p.vel.y;

      // Clamp x
      p.pos.x = Math.max(0, Math.min(CANVAS_W - p.w, p.pos.x));

      // Floor collision
      p.onGround = false;
      if (p.pos.y + p.h >= FLOOR_Y) {
        p.pos.y = FLOOR_Y - p.h;
        p.vel.y = 0;
        p.onGround = true;
      }

      // Platform collisions
      for (const plat of PLATFORMS) {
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

      // Invincibility frames
      if (p.iframes > 0) p.iframes--;

      // Detect player hit (HP dropped)
      if (p.hp < prevPlayerHpRef.current) {
        playPlayerHit();
      }
      prevPlayerHpRef.current = p.hp;

      // Status effects
      if (p.status) {
        p.status.duration--;
        if (p.status.damagePerFrame && frame % 20 === 0) {
          p.hp = Math.max(0, p.hp - p.status.damagePerFrame);
        }
        if (p.status.duration <= 0) p.status = null;
      }
    }

    function updateBoss() {
      const boss = bossRef.current;
      const player = playerRef.current;
      const frame = frameRef.current;
      const projs = projectilesRef.current;

      if (boss.hp <= 0) {
        boss.deathTimer++;
        return;
      }

      // Phase transitions
      const phase = boss.def.phases[boss.phase];
      if (boss.phase + 1 < boss.def.phases.length) {
        const nextPhase = boss.def.phases[boss.phase + 1];
        if (boss.hp / boss.maxHp <= nextPhase.hpThreshold) {
          boss.phase++;
          boss.actionTimer = 60;
        }
      }

      // Iframes
      if (boss.iframes > 0) boss.iframes--;

      // Detect boss hit
      if (boss.hp < prevBossHpRef.current) {
        playBossHit();
      }
      prevBossHpRef.current = boss.hp;

      // Handle custom state
      if (boss.state.burrowing) {
        boss.state.burrowTimer = (boss.state.burrowTimer as number ?? 0) + 1;
        if ((boss.state.burrowTimer as number) < 45) {
          boss.pos.y += 2.5;
        } else if ((boss.state.burrowTimer as number) < 90) {
          boss.pos.x = Math.random() * (CANVAS_W - 200) + 80;
        } else {
          boss.pos.y -= 3;
          boss.state.emerged = Math.min(1, (boss.pos.y < FLOOR_Y - boss.def.h) ? 1 : 0);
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
        if (target) {
          boss.pos.x = target.x;
          boss.pos.y = Math.max(80, target.y);
          boss.state.teleporting = false;
        }
      }

      if (boss.state.swooping) {
        boss.vel.y = 4;
        if (boss.pos.y + boss.def.h >= FLOOR_Y) {
          boss.pos.y = FLOOR_Y - boss.def.h;
          boss.vel.y = -3;
          boss.state.swooping = false;
        }
      }

      // Gravity for boss (light)
      if (boss.pos.y + boss.def.h < FLOOR_Y && !boss.state.burrowing) {
        boss.vel.y += GRAVITY * 0.4;
      } else if (!boss.state.swooping) {
        boss.pos.y = FLOOR_Y - boss.def.h;
        boss.vel.y = 0;
      }

      // Boss movement: chase player with phase speed
      const currentPhase = boss.def.phases[boss.phase];
      const dx = (player.pos.x + player.w / 2) - (boss.pos.x + boss.def.w / 2);
      const minDist = 160;
      if (Math.abs(dx) > minDist) {
        boss.vel.x = Math.sign(dx) * currentPhase.speed;
      } else {
        boss.vel.x *= 0.85;
      }

      boss.pos.x += boss.vel.x;
      boss.pos.y += boss.vel.y;

      // Clamp boss
      boss.pos.x = Math.max(0, Math.min(CANVAS_W - boss.def.w, boss.pos.x));

      // Count boss projectiles before attack to detect new ones
      const prevBossCount = prevBossProjCountRef.current;
      const curBossCount = projs.filter(p => p.fromBoss).length;

      // Attack logic
      if (boss.currentAttack) {
        boss.attackTimer++;
        const attack = currentPhase.attacks.find(a => a.name === boss.currentAttack);
        if (attack && boss.attackTimer >= attack.duration) {
          boss.currentAttack = null;
          boss.attackTimer = 0;
          boss.actionTimer = boss.actionCooldown;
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
            // Play boss shoot sound when attack fires
            playBossShoot(boss.def.id);
          }
          boss.actionTimer = 40 + Math.random() * 30;
        }
      }

      prevBossProjCountRef.current = projs.filter(p => p.fromBoss).length;
    }

    function updateProjectiles() {
      const player = playerRef.current;
      const boss = bossRef.current;
      const projs = projectilesRef.current;

      for (let i = projs.length - 1; i >= 0; i--) {
        const p = projs[i];
        p.pos.x += p.vel.x;
        p.pos.y += p.vel.y;
        p.life--;

        // Remove out of bounds or expired
        if (p.life <= 0 || p.pos.x < -50 || p.pos.x > CANVAS_W + 50 || p.pos.y < -100 || p.pos.y > CANVAS_H + 50) {
          projs.splice(i, 1);
          continue;
        }

        // Player bullets hit boss
        if (!p.fromBoss && boss.hp > 0 && boss.iframes <= 0) {
          const bx = boss.pos.x + boss.def.w / 2;
          const by = boss.pos.y + boss.def.h / 2;
          const dist = Math.hypot(p.pos.x - bx, p.pos.y - by);
          if (dist < Math.max(boss.def.w, boss.def.h) / 2 + p.radius) {
            boss.hp = Math.max(0, boss.hp - p.damage);
            boss.iframes = 8;
            projs.splice(i, 1);
            continue;
          }
        }

        // Boss bullets hit player
        if (p.fromBoss && player.iframes <= 0) {
          const px = player.pos.x + player.w / 2;
          const py = player.pos.y + player.h / 2;
          const dist = Math.hypot(p.pos.x - px, p.pos.y - py);
          if (dist < player.w / 2 + p.radius) {
            player.hp = Math.max(0, player.hp - p.damage);
            player.iframes = 40;
            if (p.type === "fire" && Math.random() < 0.35) {
              player.status = { type: "burn", duration: 120, damagePerFrame: 1 };
            } else if (p.type === "ice" && Math.random() < 0.3) {
              player.status = { type: "freeze", duration: 100, damagePerFrame: 0.5 };
            } else if (p.type === "poison" && Math.random() < 0.4) {
              player.status = { type: "poison", duration: 150, damagePerFrame: 0.8 };
            }
            projs.splice(i, 1);
            continue;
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
      drawPlatforms(ctx);

      if (boss.hp > 0 || boss.deathTimer < 60) {
        if (boss.deathTimer > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - boss.deathTimer / 60);
          if (Math.floor(boss.deathTimer / 4) % 2 === 0) {
            ctx.filter = "brightness(3) saturate(0)";
          }
        }
        if (!boss.state.burrowing || (boss.state.burrowTimer as number ?? 0) > 90) {
          boss.def.drawBoss(ctx, boss, frame);
        } else if (boss.state.burrowing) {
          const pct = Math.min(1, (boss.state.burrowTimer as number) / 45);
          ctx.save();
          const clipH = boss.def.h * (1 - pct);
          ctx.beginPath();
          ctx.rect(0, 0, CANVAS_W, FLOOR_Y - clipH + boss.def.h);
          ctx.clip();
          boss.def.drawBoss(ctx, boss, frame);
          ctx.restore();
        }
        if (boss.deathTimer > 0) ctx.restore();
      }

      for (const p of projectilesRef.current) {
        drawProjectile(ctx, p, frame);
      }

      drawPlayer(ctx, player, frame);
      drawHUD(ctx, player, boss, bossIndex, totalBosses, isBossRush);

      if (boss.iframes > 0 && boss.hp > 0) {
        ctx.save();
        ctx.globalAlpha = boss.iframes / 20 * 0.3;
        ctx.fillStyle = boss.def.phases[boss.phase]?.glowColor ?? "#fff";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.restore();
      }

      const ov = overlayRef.current;
      if (ov && ov.timer > 0) {
        const alpha = Math.min(1, ov.timer / 30);
        drawOverlayText(ctx, ov.text, ov.sub, alpha);
        ov.timer--;
      }

      if (frame < 300) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (300 - frame) / 60);
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(CANVAS_W / 2 - 160, CANVAS_H - 44, 320, 32);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "12px monospace";
        ctx.textAlign = "center";
        ctx.fillText("WASD/Arrows: Move  |  W/Space: Jump  |  Z/Space: Shoot", CANVAS_W / 2, CANVAS_H - 24);
        ctx.textAlign = "left";
        ctx.restore();
      }
    }

    function gameLoop() {
      if (doneRef.current) return;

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
        if (frame > 120) {
          doneRef.current = true;
          onGameOver();
          return;
        }
      }

      frameRef.current++;
      animRef.current = requestAnimationFrame(gameLoop);
    }

    animRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animRef.current);
    };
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
