import React, { useState, useCallback, useEffect, useRef } from "react";
import GameEngine from "./game/GameEngine";
import { ALL_BOSSES } from "./game/bosses";
import { BossDefinition, WeaponType } from "./game/types";
import { PLAYER_MAX_HP } from "./game/constants";

type Screen = "menu" | "select" | "fight" | "bossrush" | "victory" | "gameover" | "rush_victory" | "exited";

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [selectedBoss, setSelectedBoss] = useState<BossDefinition | null>(null);
  const [rushIndex, setRushIndex] = useState(0);
  const [rushHp, setRushHp] = useState(PLAYER_MAX_HP);
  const [bossIndex, setBossIndex] = useState(0);
  const [weapon, setWeapon] = useState<WeaponType>("hand_cannon");

  // Hover state for boss cards
  const [hovered, setHovered] = useState<string | null>(null);

  const handleSingleVictory = useCallback(() => {
    setScreen("victory");
  }, []);

  const handleGameOver = useCallback(() => {
    setScreen("gameover");
  }, []);

  const handleRushHpUpdate = useCallback((hp: number) => {
    setRushHp(hp);
  }, []);

  const handleRushVictory = useCallback((hp: number) => {
    const next = rushIndex + 1;
    setRushHp(hp);
    if (next >= ALL_BOSSES.length) {
      setScreen("rush_victory");
    } else {
      setRushIndex(next);
      setBossIndex(next);
      // Brief delay then continue
      setTimeout(() => setScreen("bossrush"), 100);
    }
  }, [rushIndex]);

  const startBossRush = useCallback(() => {
    setRushIndex(0);
    setBossIndex(0);
    setRushHp(PLAYER_MAX_HP);
    setScreen("bossrush");
  }, []);

  const gradMap: Record<string, string> = {
    sandworm: "from-amber-900 to-amber-950",
    dragon_tyrant: "from-red-900 to-red-950",
    shadow_golem: "from-indigo-900 to-indigo-950",
    frost_titan: "from-blue-900 to-blue-950",
    plague_bringer: "from-green-900 to-green-950",
    void_leviathan: "from-purple-900 to-purple-950",
    // New bosses
    ukko: "from-emerald-900 to-emerald-950",
    ocean_leviathan: "from-cyan-900 to-cyan-950",
    ignarath: "from-orange-900 to-orange-950",
    seraphel: "from-yellow-900 to-yellow-950",
    malachar: "from-rose-900 to-rose-950",
    zyx: "from-violet-900 to-violet-950",
    crystallex: "from-sky-900 to-sky-950",
    mirefall: "from-lime-900 to-lime-950",
    nexus: "from-slate-800 to-slate-950",
    gorgath: "from-stone-900 to-stone-950",
    eclipse_specter: "from-zinc-900 to-zinc-950",
    arachnia: "from-teal-900 to-teal-950",
    cerberus: "from-red-950 to-red-950",
    satan: "from-rose-950 to-red-950",
    maledictus: "from-cyan-950 to-slate-950",
    scylla: "from-sky-900 to-cyan-950",
    vharos: "from-violet-950 to-indigo-950",
    calamitas: "from-neutral-950 to-red-950",
  };

  const iconMap: Record<string, string> = {
    sandworm: "🐛",
    dragon_tyrant: "🐉",
    shadow_golem: "👁",
    frost_titan: "❄️",
    plague_bringer: "☠️",
    void_leviathan: "🌑",
    // New bosses
    ukko: "🌳",
    ocean_leviathan: "🌊",
    ignarath: "🌋",
    seraphel: "⚡",
    malachar: "🩸",
    zyx: "🤖",
    crystallex: "💎",
    mirefall: "🍄",
    nexus: "🕸️",
    gorgath: "🦴",
    eclipse_specter: "🌘",
    arachnia: "🕷️",
    cerberus: "🐕",
    satan: "😈",
    maledictus: "☠️",
    scylla: "⚓",
    vharos: "🌌",
    calamitas: "💀",
  };

  const colorMap: Record<string, string> = {
    sandworm: "#fbbf24",
    dragon_tyrant: "#f87171",
    shadow_golem: "#818cf8",
    frost_titan: "#7dd3fc",
    plague_bringer: "#86efac",
    void_leviathan: "#c084fc",
    // New bosses
    ukko: "#4ade80",
    ocean_leviathan: "#22d3ee",
    ignarath: "#fb923c",
    seraphel: "#fde047",
    malachar: "#fb7185",
    zyx: "#a78bfa",
    crystallex: "#38bdf8",
    mirefall: "#a3e635",
    nexus: "#94a3b8",
    gorgath: "#d6d3d1",
    eclipse_specter: "#e2e8f0",
    arachnia: "#2dd4bf",
    cerberus: "#f87171",
    satan: "#ef4444",
    maledictus: "#22d3ee",
    scylla: "#7dd3fc",
    vharos: "#a78bfa",
    calamitas: "#dc2626",
  };

  if (screen === "fight" && selectedBoss) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div style={{ width: "100%", maxWidth: 960, aspectRatio: "960/540" }}>
          <GameEngine
            key={selectedBoss.id}
            bossDef={selectedBoss}
            weapon={weapon}
            isBossRush={false}
            bossIndex={0}
            totalBosses={1}
            onVictory={handleSingleVictory}
            onGameOver={handleGameOver}
            onExit={() => setScreen("exited")}
          />
        </div>
      </div>
    );
  }

  if (screen === "bossrush") {
    const boss = ALL_BOSSES[rushIndex];
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div style={{ width: "100%", maxWidth: 960, aspectRatio: "960/540" }}>
          <GameEngine
            key={`rush-${rushIndex}`}
            bossDef={boss}
            weapon={weapon}
            isBossRush={true}
            bossIndex={rushIndex}
            totalBosses={ALL_BOSSES.length}
            onVictory={() => handleRushVictory(rushHp)}
            onGameOver={handleGameOver}
            onExit={() => setScreen("exited")}
            playerHp={rushHp}
            onHpUpdate={setRushHp}
          />
        </div>
      </div>
    );
  }

  if (screen === "exited") {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0f0121 0%, #020617 50%, #0f0121 100%)" }}>
        <div style={{
          textAlign: "center",
          fontFamily: "monospace",
        }}>
          <p style={{ color: "#94a3b8", fontSize: 14, letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>
            Game Ended
          </p>
          <button
            onClick={() => setScreen("menu")}
            style={{
              background: "#6366f1",
              border: "none",
              borderRadius: 12,
              color: "#f1f5f9",
              cursor: "pointer",
              fontFamily: "monospace",
              fontWeight: "bold",
              fontSize: 18,
              letterSpacing: 2,
              padding: "16px 48px",
              boxShadow: "0 0 32px rgba(99,102,241,0.5)",
              transition: "background 0.15s",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "#4f46e5")}
            onMouseLeave={e => (e.currentTarget.style.background = "#6366f1")}
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  // MENU
  return (
    <div className="fixed inset-0 overflow-auto" style={{ background: "linear-gradient(135deg, #0f0121 0%, #020617 50%, #0f0121 100%)" }}>
      {/* Starfield bg */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 80 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${(i * 137.5) % 100}%`,
              top: `${(i * 93.7) % 100}%`,
              width: `${1 + (i % 3)}px`,
              height: `${1 + (i % 3)}px`,
              opacity: 0.1 + (i % 5) * 0.05,
            }}
          />
        ))}
      </div>
      <div className="relative z-10 flex flex-col items-center min-h-screen py-8 px-4">
        {/* Title */}
        <div className="text-center mb-2">
          <h1
            className="text-6xl font-black tracking-wider mb-1"
            style={{
              background: "linear-gradient(90deg, #fbbf24, #f87171, #c084fc, #7dd3fc)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textShadow: "none",
              filter: "drop-shadow(0 0 30px rgba(200,100,255,0.5))",
            }}
          >
            BOSS BATTLE ARENA
          </h1>
          <p className="text-purple-300 text-lg font-mono tracking-widest opacity-80">
            ⚔ FACE THE ULTIMATE CHALLENGERS ⚔
          </p>
        </div>

        {/* Controls legend */}
        <div className="mb-6 flex gap-4 text-xs font-mono text-slate-400">
          <span>WASD / Arrows: Move</span>
          <span>•</span>
          <span>W / Space: Jump</span>
          <span>•</span>
          <span>Z: Attack • X: Ability</span>
        </div>

        {/* Boss Rush Banner */}
        <button
          onClick={startBossRush}
          className="mb-8 relative group cursor-pointer border-0 bg-transparent p-0"
        >
          <div
            className="px-10 py-4 rounded-xl font-black tracking-widest transition-all duration-200 group-hover:scale-105 text-[40px]"
            style={{
              background: "linear-gradient(90deg, #7c3aed, #db2777, #7c3aed)",
              backgroundSize: "200% 100%",
              boxShadow: "0 0 40px rgba(167,139,250,0.5), 0 0 80px rgba(167,139,250,0.2)",
              color: "#fff",
              letterSpacing: "0.2em",
            }}
          >⚔BOSS RUSH⚔</div>
          <div className="text-center mt-1 text-xs font-mono text-purple-300 opacity-70">
            Fight all {ALL_BOSSES.length} bosses in sequence — health carries over!
          </div>
        </button>

        {/* Weapon selector */}
        <div className="mb-7 flex flex-col items-center gap-2">
          <div className="text-xs font-mono tracking-widest text-slate-400 opacity-80">
            — CHOOSE YOUR WEAPON —
          </div>
          <div className="flex gap-3">
            {([
              { id: "sword" as const, icon: "⚔️", name: "Sword", detail: "10 damage • Great Slash: 50" },
              { id: "hand_cannon" as const, icon: "🔫", name: "Hand Cannon", detail: "10 damage • Big Shot: 50" },
            ]).map((choice) => {
              const selected = weapon === choice.id;
              const accent = choice.id === "sword" ? "#fbbf24" : "#38bdf8";
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setWeapon(choice.id)}
                  className="group rounded-xl px-5 py-3 text-left transition-all duration-200"
                  style={{
                    minWidth: 210,
                    color: "#f8fafc",
                    background: selected ? `${accent}22` : "rgba(255,255,255,0.04)",
                    border: `1.5px solid ${selected ? accent : "rgba(255,255,255,0.12)"}`,
                    boxShadow: selected ? `0 0 22px ${accent}44` : "none",
                    transform: selected ? "translateY(-2px)" : "none",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{choice.icon}</span>
                    <span className="font-black tracking-wide">{choice.name}</span>
                    {selected && <span className="ml-auto text-xs font-mono" style={{ color: accent }}>EQUIPPED</span>}
                  </div>
                  <div className="mt-1 pl-9 text-[10px] font-mono text-slate-400">{choice.detail}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Boss Grid */}
        {screen === "menu" && (
          <>
            <h2 className="text-slate-300 font-mono text-sm tracking-widest mb-4 opacity-70">
              — SELECT A BOSS TO CHALLENGE —
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl w-full">
              {ALL_BOSSES.map((boss) => {
                const accent = colorMap[boss.id] ?? "#818cf8";
                const isHov = hovered === boss.id;
                return (
                  <button
                    key={boss.id}
                    className="text-left border-0 bg-transparent p-0 cursor-pointer"
                    onMouseEnter={() => setHovered(boss.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => {
                      setSelectedBoss(boss);
                      setScreen("fight");
                    }}
                  >
                    <div
                      className="rounded-xl p-4 h-full transition-all duration-200"
                      style={{
                        background: isHov
                          ? `linear-gradient(135deg, ${accent}22, ${accent}11)`
                          : "rgba(255,255,255,0.04)",
                        border: `1.5px solid ${isHov ? accent : "rgba(255,255,255,0.1)"}`,
                        boxShadow: isHov ? `0 0 24px ${accent}44, 0 0 60px ${accent}11` : "none",
                        transform: isHov ? "scale(1.03) translateY(-2px)" : "scale(1)",
                      }}
                    >
                      <div className="text-3xl mb-2">{iconMap[boss.id]}</div>
                      <div className="font-black text-base mb-0.5" style={{ color: accent }}>
                        {boss.name}
                      </div>
                      <div className="text-xs font-mono opacity-60 mb-2" style={{ color: accent }}>
                        {boss.id === "calamitas" ? `FINAL BOSS • ${boss.subtitle}` : boss.subtitle}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed mb-3">
                        {boss.lore}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-700">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${(boss.maxHp / 600) * 100}%`, background: accent }}
                          />
                        </div>
                        <span className="text-xs font-mono opacity-50" style={{ color: accent }}>
                          {boss.maxHp} HP
                        </span>
                      </div>
                      <div className="text-xs font-mono opacity-40 mt-1 text-slate-400">
                        {boss.phases.length} phase{boss.phases.length !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Victory Screen */}
        {screen === "victory" && (
          <div className="flex flex-col items-center justify-center flex-1 gap-6">
            <div
              className="text-7xl font-black"
              style={{
                background: "linear-gradient(90deg, #fbbf24, #f97316)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 30px rgba(251,191,36,0.5))",
              }}
            >
              VICTORY!
            </div>
            <p className="text-slate-300 text-xl font-mono">The boss has been defeated!</p>
            <div className="flex gap-4">
              <button
                className="px-8 py-3 rounded-lg font-bold text-black text-lg cursor-pointer border-0"
                style={{ background: "linear-gradient(90deg, #fbbf24, #f97316)" }}
                onClick={() => setScreen("menu")}
              >
                Back to Menu
              </button>
              <button
                className="px-8 py-3 rounded-lg font-bold text-white text-lg cursor-pointer border-0"
                style={{ background: "linear-gradient(90deg, #7c3aed, #db2777)" }}
                onClick={startBossRush}
              >
                Try Boss Rush!
              </button>
            </div>
          </div>
        )}

        {/* Rush Victory Screen */}
        {screen === "rush_victory" && (
          <div className="flex flex-col items-center justify-center flex-1 gap-6">
            <div
              className="text-6xl font-black text-center"
              style={{
                background: "linear-gradient(90deg, #c084fc, #fbbf24, #f87171, #7dd3fc)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 30px rgba(192,132,252,0.7))",
              }}
            >
              BOSS RUSH COMPLETE!
            </div>
            <p className="text-slate-300 text-xl font-mono">All {ALL_BOSSES.length} bosses vanquished!</p>
            <p className="text-yellow-300 font-mono text-lg">You are the ultimate champion!</p>
            <button
              className="px-8 py-3 rounded-lg font-bold text-black text-lg cursor-pointer border-0"
              style={{ background: "linear-gradient(90deg, #fbbf24, #f97316)" }}
              onClick={() => setScreen("menu")}
            >
              Return to Menu
            </button>
          </div>
        )}

        {/* Game Over Screen */}
        {screen === "gameover" && (
          <div className="flex flex-col items-center justify-center flex-1 gap-6">
            <div
              className="text-7xl font-black"
              style={{
                background: "linear-gradient(90deg, #f87171, #dc2626)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                filter: "drop-shadow(0 0 30px rgba(248,113,113,0.5))",
              }}
            >
              GAME OVER
            </div>
            <p className="text-slate-300 text-xl font-mono">You were defeated in battle.</p>
            <div className="flex gap-4">
              <button
                className="px-8 py-3 rounded-lg font-bold text-white text-lg cursor-pointer border-0"
                style={{ background: "linear-gradient(90deg, #dc2626, #7f1d1d)" }}
                onClick={() => setScreen("menu")}
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
