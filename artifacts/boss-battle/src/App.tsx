import ControlSettings from "./game/ControlSettings";
import { useControllerMenus, useControlStatus } from "./game/controller";
import BattleSummary from "./game/BattleSummary";
import { PROGRESS_KEY, readProgress, recordClear, formatBattleTime } from "./game/battleProgress";
import type { BattleResult, Progress } from "./game/battleProgress";
import { WEAPONS } from "./game/weapons";
import React, { useState, useCallback, useEffect, useRef } from "react";
import GameEngine from "./game/GameEngine";
import { ALL_BOSSES } from "./game/bosses";
import type { BossDefinition, WeaponType, PlayerSkin } from "./game/types";
import { PLAYER_MAX_HP } from "./game/constants";
import { arceus } from "./game/arceus";
import {
  DEFAULT_PLAYER_UPGRADES,
  PLAYER_UPGRADE_DEFINITIONS,
  applyPlayerUpgrade,
  getPlayerMaxHp,
  getRandomUpgradeChoices,
  getUpgradeStackCount,
} from "./game/playerUpgrades";
import type { PlayerUpgradeDefinition, PlayerUpgradeState } from "./game/playerUpgrades";

import {
  DEFAULT_CHEAT_SETTINGS,
  clampCheatMultiplier,
  getCheatAdjustedMaxHp,
  isCheatModeActive,
  normalizeCheatSettings,
} from "./game/cheatSettings";
import type { CheatSettings } from "./game/cheatSettings";

type Screen = "training" | "menu" | "select" | "fight" | "skins" | "cheats" | "bossrush" | "rush_upgrade" | "custom_rush_select" | "victory" | "gameover" | "endless" | "endless_gameover" | "rush_victory" | "exited";

const TRAINING_DUMMY: BossDefinition = {
  id: "training_dummy", name: "Training Dummy", subtitle: "Practice target", lore: "",
  maxHp: 100, w: 52, h: 76, bgGradient: ["#26334b", "#111827"],
  phases: [{ hpThreshold: 1, speed: 0, color: "#a16207", glowColor: "#fbbf24", attacks: [] }],
  drawBoss(ctx, { pos }) {
    ctx.fillStyle = "#713f12";
    ctx.fillRect(pos.x + 22, pos.y + 40, 8, 36);
    ctx.fillStyle = "#c69a56";
    ctx.fillRect(pos.x + 3, pos.y + 22, 46, 36);
    ctx.fillRect(pos.x + 15, pos.y, 22, 22);
    ctx.fillStyle = "#9f1239";
    ctx.beginPath(); ctx.arc(pos.x + 26, pos.y + 40, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(pos.x + 26, pos.y + 40, 5, 0, Math.PI * 2); ctx.fill();
  },
};

const FULL_BOSS_RUSH: BossDefinition[] = [
  ...ALL_BOSSES,
  arceus,
];

const ALL_SELECTABLE_BOSSES: BossDefinition[] = [
  ...ALL_BOSSES,
  arceus,
];

function getRandomEndlessBoss(
  excludeId?: string
): BossDefinition {
  let choices = ALL_BOSSES;

  if (excludeId && ALL_BOSSES.length > 1) {
    choices = ALL_BOSSES.filter(
      boss => boss.id !== excludeId
    );
  }

  const picked =
    choices[Math.floor(Math.random() * choices.length)];

  return {
    ...picked,
    phases: picked.phases.map(phase => ({
      ...phase,
      attacks: phase.attacks.map(attack => ({
        ...attack,
        lastUsed: -9999,
      })),
    })),
  };
}

function formatRushTime(
  milliseconds: number
): string {
  const totalSeconds =
    Math.max(
      0,
      Math.floor(
        milliseconds /
        1000
      )
    );

  const minutes =
    Math.floor(
      totalSeconds / 60
    );

  const seconds =
    totalSeconds % 60;

  return `${minutes}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

function getRushRank(
  hp: number,
  maxHp: number,
  fullRush: boolean
): {
  rank: string;
  color: string;
  title: string;
} {
  const ratio =
    maxHp > 0
      ? hp / maxHp
      : 0;

  if (
    fullRush &&
    ratio >= 0.80
  ) {
    return {
      rank: "S+",
      color: "#fde047",
      title: "LEGEND OF THE ARENA",
    };
  }

  if (ratio >= 0.62) {
    return {
      rank: "S",
      color: "#fbbf24",
      title: "BOSS RUSH MASTER",
    };
  }

  if (ratio >= 0.42) {
    return {
      rank: "A",
      color: "#c084fc",
      title: "ARENA CHAMPION",
    };
  }

  if (ratio >= 0.22) {
    return {
      rank: "B",
      color: "#60a5fa",
      title: "BATTLE-HARDENED",
    };
  }

  return {
    rank: "C",
    color: "#f87171",
    title: "LAST ONE STANDING",
  };
}


/** Plays once per page load; returning to the menu does not replay it. */
export default function App() {
  useControllerMenus();

  const [started, setStarted] = useState(false);
  const [introStage, setIntroStage] = useState<"intro" | "reveal" | "done">("intro");

  useEffect(() => {
    const revealTimer = window.setTimeout(() => setIntroStage(stage => stage === "intro" ? "reveal" : stage), 11000);
    const finishTimer = window.setTimeout(() => setIntroStage("done"), 12000);
    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
    };
  }, []);

  return (
    <>
      <style>{`
        body.controller-navigation button:focus, body.controller-navigation a:focus,
        body.controller-navigation input:focus, body.controller-navigation select:focus, body.controller-navigation summary:focus {
          outline: 3px solid #fde047 !important; outline-offset: 3px;
        }
      `}</style>
      <ControlSettings />
      {introStage !== "intro" && (started ? <GameApp /> : <TitleScreen ready={introStage === "done"} onPlay={() => setStarted(true)} />)}
      {introStage !== "done" && (
        <div
          className="fixed inset-0 flex items-center justify-center overflow-hidden"
          role="region"
          data-controller-menu
          aria-label="Chipy Studios presents Boss Rush Arena"
          style={{
            zIndex: 100000,
            background: "#000",
            animation: "chipy-startup-screen 12s linear forwards",
            pointerEvents: "auto",
          }}
        >
          <button
            type="button"
            onClick={() => setIntroStage("done")}
            className="absolute bottom-4 right-4 z-10 min-h-11 rounded-lg border border-slate-500 bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            Skip Intro
          </button>
          <style>{`
            @keyframes chipy-startup-screen {
              0%, 83.333% { background: #000; opacity: 1; }
              91.667% { background: #fff; opacity: 1; }
              100% { background: #fff; opacity: 0; }
            }
            @keyframes chipy-startup-studio {
              0%, 16.667% { opacity: 0; }
              25%, 50% { opacity: 1; }
              58.333%, 100% { opacity: 0; }
            }
            @keyframes chipy-startup-title {
              0%, 58.333% { opacity: 0; }
              66.667%, 83.333% { opacity: 1; }
              91.667%, 100% { opacity: 0; }
            }
          `}</style>
          <p
            aria-hidden="true"
            style={{
              position: "absolute", margin: 0, padding: 24,
              color: "#fff", textAlign: "center",
              fontFamily: "monospace", fontSize: "clamp(20px, 4vw, 42px)",
              letterSpacing: "0.14em", opacity: 0,
              animation: "chipy-startup-studio 12s linear forwards",
            }}
          >
            Chipy Studios Presents
          </p>
          <h1
            aria-hidden="true"
            style={{
              position: "absolute", margin: 0, padding: 24,
              color: "#fff", textAlign: "center",
              fontFamily: "monospace", fontSize: "clamp(30px, 7vw, 80px)",
              fontWeight: 900, letterSpacing: "0.12em", opacity: 0,
              textShadow: "0 0 28px rgba(196,181,253,0.5)",
              animation: "chipy-startup-title 12s linear forwards",
            }}
          >
            BOSS RUSH ARENA
          </h1>
        </div>
      )}
    </>
  );
}

function TitleScreen({ ready, onPlay }: { ready: boolean; onPlay: () => void }) {
  return (
    <main className="fixed inset-0 flex flex-col items-center justify-center overflow-auto px-5 py-10 text-center text-white"
      style={{ background: "radial-gradient(ellipse at 50% 40%, #3b1760 0%, #0f112b 48%, #020617 100%)" }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 64 }, (_, i) => (
          <span key={i} className="absolute rounded-full bg-white" style={{
            left: `${(i * 37 + 3) % 100}%`, top: `${(i * 61 + 7) % 100}%`,
            width: i % 7 === 0 ? 3 : 1, height: i % 7 === 0 ? 3 : 1,
            opacity: 0.25 + (i % 4) * 0.18,
            boxShadow: i % 7 === 0 ? "0 0 10px #c4b5fd" : "none",
          }} />
        ))}
      </div>
      <div className="relative z-10 my-auto flex w-full max-w-3xl flex-col items-center">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-purple-200">Chipy Studios</p>
        <div aria-hidden="true" className="mb-5 text-5xl text-amber-300">⚔</div>
        <h1 className="font-black leading-tight" style={{
          fontSize: "clamp(40px, 9vw, 96px)", letterSpacing: "0.06em",
          background: "linear-gradient(135deg, #fde68a 5%, #fb923c 38%, #e879f9 70%, #93c5fd)",
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          filter: "drop-shadow(0 0 28px rgba(192,132,252,0.3))",
        }}>BOSS RUSH<br />ARENA</h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">Face the challengers. Find your weapon. Become an arena legend.</p>
        <button type="button" disabled={!ready} onClick={onPlay}
          className="mt-9 min-h-14 w-full max-w-xs rounded-xl border border-amber-200/60 px-8 py-4 text-lg font-black tracking-widest text-slate-950 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200 disabled:opacity-70"
          style={{ background: "linear-gradient(100deg, #fde68a, #fb923c)", boxShadow: "0 0 32px rgba(251,191,36,0.25)" }}>
          PLAY
        </button>
        <p className="mt-3 text-xs text-slate-400">Click or tap Play to begin</p>
      </div>
      <p className="relative z-10 mt-6 max-w-lg text-xs leading-relaxed text-slate-300">
        Select Game controller above, or press View to switch modes. LS / D-pad navigates; A selects.
        A jumps, X / RT attacks, Y / LT uses your ability, B dodges, LB / RB switches weapons, RS aims, Menu pauses.
      </p>
      <footer className="relative z-10 mt-8 text-xs text-slate-400">
        <a href="./about.html" className="underline underline-offset-4 hover:text-purple-200">About &amp; Copyright</a>
        <p className="mt-2">© 2026 Cefwyn · Chipy Studios</p>
      </footer>
    </main>
  );
}

function GameApp() {
  const controlStatus = useControlStatus();
  const xboxPrompts = controlStatus.mode === "controller" && controlStatus.active === "controller";
  const [runAchievements, setRunAchievements] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("boss-rush-run-achievements-v1") ?? "{}");
      return { rush: saved?.rush === true, endless: saved?.endless === true, legend: saved?.legend === true };
    } catch { return { rush: false, endless: false, legend: false }; }
  });
  useEffect(() => {
    try { localStorage.setItem("boss-rush-run-achievements-v1", JSON.stringify(runAchievements)); } catch {}
  }, [runAchievements]);
  const runAssisted = useRef(false);
  const fullRushMode = useRef(false);
  const [lastBattle, setLastBattle] = useState<BattleResult | null>(null);
  const [mastery, setMastery] = useState<Progress>(() => {
    try { return readProgress(window.localStorage.getItem(PROGRESS_KEY)); } catch { return {}; }
  });
  const [masterySaved, setMasterySaved] = useState(true);
  useEffect(() => {
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(mastery)); setMasterySaved(true); }
    catch { setMasterySaved(false); }
  }, [mastery]);
  const handleBattleResult = useCallback((result: BattleResult) => {
    runAssisted.current ||= result.assisted;
    setLastBattle(result);
    setMastery(previous => recordClear(previous, result));
  }, []);

  const [screen, setScreen] = useState<Screen>("menu");

  const [arceusUnlocked, setArceusUnlocked] =
    useState<boolean>(() =>
      localStorage.getItem(
        "bossRushArenaArceusUnlocked"
      ) === "true" ||
      localStorage.getItem(
        "bossRushArenaArceusSealShattered"
      ) === "true"
    );

  const [arceusSealClicks, setArceusSealClicks] =
    useState<number>(() => {
      const saved =
        Number(
          localStorage.getItem(
            "bossRushArenaArceusSealClicks"
          ) ?? "0"
        );

      if (!Number.isFinite(saved)) {
        return 0;
      }

      return Math.max(
        0,
        Math.min(
          30,
          Math.floor(saved)
        )
      );
    });

  const [arceusSealShattering, setArceusSealShattering] =
    useState(false);

  const [arceusSealShattered, setArceusSealShattered] =
    useState<boolean>(() =>
      localStorage.getItem(
        "bossRushArenaArceusSealShattered"
      ) === "true" ||
      localStorage.getItem(
        "bossRushArenaArceusUnlocked"
      ) === "true" ||
      Number(
        localStorage.getItem(
          "bossRushArenaArceusSealClicks"
        ) ?? "0"
      ) >= 30
    );

  const selectableBosses:
    BossDefinition[] = [
      ...ALL_BOSSES,
      ...(arceusUnlocked
        ? [arceus]
        : []),
    ];

  const menuBosses =
    selectableBosses.filter(
      boss =>
        boss.id !== "arceus"
    );

  const handleArceusSealClick = () => {
    if (
      arceusSealShattered ||
      arceusSealShattering
    ) {
      return;
    }

    const next =
      Math.min(
        30,
        arceusSealClicks + 1
      );

    setArceusSealClicks(
      next
    );

    localStorage.setItem(
      "bossRushArenaArceusSealClicks",
      next.toString()
    );

    // Clicks 1–20 deliberately do absolutely nothing visually.
    // 21–28 reveal more cracks.
    // 29 becomes overwhelmingly bright.
    // 30 shatters the seal and permanently reveals ARCEUS.
    if (next === 30) {
      setArceusSealShattering(
        true
      );

      window.setTimeout(
        () => {
          setArceusSealShattering(
            false
          );

          setArceusSealShattered(
            true
          );

          setArceusUnlocked(
            true
          );

          localStorage.setItem(
            "bossRushArenaArceusSealShattered",
            "true"
          );

          localStorage.setItem(
            "bossRushArenaArceusUnlocked",
            "true"
          );
        },
        700
      );
    }
  };

  const [cheatSettings, setCheatSettings] =
    useState<CheatSettings>(() => {
      try {
        const saved =
          localStorage.getItem(
            "bossRushArenaCheats"
          );

        if (!saved) {
          return DEFAULT_CHEAT_SETTINGS;
        }

        return normalizeCheatSettings(
          JSON.parse(saved)
        );
      }
      catch {
        return DEFAULT_CHEAT_SETTINGS;
      }
    });

  useEffect(() => {
    localStorage.setItem(
      "bossRushArenaCheats",
      JSON.stringify(
        cheatSettings
      )
    );
  }, [cheatSettings]);
  const [endlessBoss, setEndlessBoss] = useState<BossDefinition>(ALL_BOSSES[0]);
  const [endlessDefeated, setEndlessDefeated] = useState(0);
  const [endlessHp, setEndlessHp] = useState(PLAYER_MAX_HP);
  const [endlessHighScore, setEndlessHighScore] = useState<number>(() => {
  const saved = localStorage.getItem("bossRushArenaEndlessHighScore");

  if (!saved) return 0;

  const score = parseInt(saved, 10);

  return Number.isNaN(score) ? 0 : score;
  });
  const [selectedBoss, setSelectedBoss] = useState<BossDefinition | null>(null);
  const [rushIndex, setRushIndex] = useState(0);
  const [rushHp, setRushHp] = useState(PLAYER_MAX_HP);
  const [rushBosses, setRushBosses] =
  useState<BossDefinition[]>(ALL_BOSSES);

  const [rushUpgrades, setRushUpgrades] =
    useState<PlayerUpgradeState>(
      DEFAULT_PLAYER_UPGRADES
    );

  const [upgradeChoices, setUpgradeChoices] =
    useState<PlayerUpgradeDefinition[]>([]);

  const [pendingRushIndex, setPendingRushIndex] =
    useState<number | null>(null);

  const rushStartedAtRef =
    useRef<number>(0);

  const [rushCompletionMs, setRushCompletionMs] =
    useState(0);

  const [rushFinalHp, setRushFinalHp] =
    useState(PLAYER_MAX_HP);

  const [rushBestTimeMs, setRushBestTimeMs] =
    useState<number>(() => {
      const saved =
        localStorage.getItem(
          "bossRushArenaBestFullRushTimeMs"
        );

      if (!saved) {
        return 0;
      }

      const parsed =
        Number(saved);

      return Number.isFinite(parsed)
        ? parsed
        : 0;
    });

const [customRushBossIds, setCustomRushBossIds] =
  useState<string[]>([]);
  const [bossIndex, setBossIndex] = useState(0);
  const [restartCount, setRestartCount] = useState(0);
  const restartFight = () => setRestartCount(value => value + 1);
  const [weapon, setWeapon] = useState<WeaponType>("hand_cannon");

  const [skin, setSkin] = useState<PlayerSkin>("default");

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
    const next =
      rushIndex + 1;

    setRushHp(hp);

    if (
      next >=
      rushBosses.length
    ) {
      const elapsed =
        rushStartedAtRef.current > 0
          ? Date.now() -
            rushStartedAtRef.current
          : 0;

      setRushFinalHp(
        hp
      );

      setRushCompletionMs(
        elapsed
      );

      const isFullRush =
        rushBosses.length ===
          FULL_BOSS_RUSH.length &&
        rushBosses.every(
          (boss, index) =>
            boss.id ===
            FULL_BOSS_RUSH[index]?.id
        );

      if (isFullRush && fullRushMode.current && !runAssisted.current) {
        const maxHp = getCheatAdjustedMaxHp(cheatSettings, getPlayerMaxHp(rushUpgrades, PLAYER_MAX_HP));
        const earnedLegend = getRushRank(hp, maxHp, true).rank === "S+";
        setRunAchievements(previous => ({
          ...previous, rush: true, legend: previous.legend || earnedLegend,
        }));
      }

      if (isFullRush) {
        // ARCEUS is the true final Boss Rush clear.
        setArceusUnlocked(
          true
        );

        setArceusSealShattered(
          true
        );

        setArceusSealClicks(
          30
        );

        localStorage.setItem(
          "bossRushArenaArceusUnlocked",
          "true"
        );

        localStorage.setItem(
          "bossRushArenaArceusSealShattered",
          "true"
        );

        localStorage.setItem(
          "bossRushArenaArceusSealClicks",
          "30"
        );


      }

      if (
        isFullRush &&
        elapsed > 0
      ) {
        setRushBestTimeMs(
          previous => {
            const nextBest =
              previous === 0 ||
              elapsed < previous
                ? elapsed
                : previous;

            if (
              nextBest !==
              previous
            ) {
              localStorage.setItem(
                "bossRushArenaBestFullRushTimeMs",
                nextBest.toString()
              );
            }

            return nextBest;
          }
        );
      }

      setScreen(
        "rush_victory"
      );

      return;
    }

    setPendingRushIndex(
      next
    );

    setUpgradeChoices(
      getRandomUpgradeChoices(
        rushUpgrades,
        3
      )
    );

    setScreen(
      "rush_upgrade"
    );
  }, [
    rushIndex,
    rushBosses,
    rushUpgrades,
    cheatSettings,
  ]);

  const chooseRushUpgrade =
    useCallback((
      upgrade:
        PlayerUpgradeDefinition
    ) => {
      const nextUpgrades =
        applyPlayerUpgrade(
          rushUpgrades,
          upgrade.id
        );

      let nextHp =
        rushHp;

      if (
        upgrade.immediateHeal
      ) {
        nextHp +=
          upgrade.immediateHeal;
      }

      nextHp =
        Math.min(
          getCheatAdjustedMaxHp(
            cheatSettings,
            getPlayerMaxHp(
              nextUpgrades,
              PLAYER_MAX_HP
            )
          ),
          nextHp
        );

      setRushUpgrades(
        nextUpgrades
      );

      setRushHp(
        nextHp
      );

      const nextIndex =
        pendingRushIndex ??
        rushIndex + 1;

      setRushIndex(
        nextIndex
      );

      setBossIndex(
        nextIndex
      );

      setPendingRushIndex(
        null
      );

      setUpgradeChoices(
        []
      );

      setScreen(
        "bossrush"
      );
    }, [
      rushUpgrades,
      rushHp,
      pendingRushIndex,
      rushIndex,
      cheatSettings,
    ]);
  const startBossRush = useCallback(() => {
  const startingHp =
    getCheatAdjustedMaxHp(
      cheatSettings,
      PLAYER_MAX_HP
    );

  runAssisted.current = false;
  fullRushMode.current = true;
  setRushBosses(FULL_BOSS_RUSH);
  setRushIndex(0);
  setBossIndex(0);
  setRushHp(startingHp);
  setRushFinalHp(
    startingHp
  );
  setRushCompletionMs(0);
  rushStartedAtRef.current =
    Date.now();
  setRushUpgrades(
    DEFAULT_PLAYER_UPGRADES
  );
  setUpgradeChoices([]);
  setPendingRushIndex(null);
  setScreen("bossrush");
}, [cheatSettings]);

const toggleCustomRushBoss = useCallback((bossId: string) => {
  setCustomRushBossIds(prev => {
    if (prev.includes(bossId)) {
      return prev.filter(id => id !== bossId);
    }

    return [...prev, bossId];
  });
}, []);

const startCustomBossRush = useCallback(() => {
  const chosenBosses = customRushBossIds
    .map(
      id =>
        ALL_SELECTABLE_BOSSES.find(
          boss =>
            boss.id === id
        )
    )
    .filter(
      (
        boss
      ): boss is BossDefinition =>
        boss !== undefined &&
        (
          boss.id !== "arceus" ||
          arceusUnlocked
        )
    );

  if (chosenBosses.length === 0) {
    return;
  }

  const startingHp =
    getCheatAdjustedMaxHp(
      cheatSettings,
      PLAYER_MAX_HP
    );

  runAssisted.current = false;
  fullRushMode.current = false;
  setRushBosses(chosenBosses);
  setRushIndex(0);
  setBossIndex(0);
  setRushHp(startingHp);
  setRushFinalHp(
    startingHp
  );
  setRushCompletionMs(0);
  rushStartedAtRef.current =
    Date.now();
  setRushUpgrades(
    DEFAULT_PLAYER_UPGRADES
  );
  setUpgradeChoices([]);
  setPendingRushIndex(null);
  setScreen("bossrush");
}, [
  customRushBossIds,
  cheatSettings,
  arceusUnlocked,
]);

const startEndless = useCallback(() => {
  const firstBoss = getRandomEndlessBoss();

  setEndlessBoss(firstBoss);
  runAssisted.current = false;
  setEndlessDefeated(0);
  setEndlessHp(
    getCheatAdjustedMaxHp(
      cheatSettings,
      PLAYER_MAX_HP
    )
  );

  setScreen("endless");
}, [cheatSettings]);

useEffect(() => {
  if (screen === "endless" && endlessDefeated >= 30 && !runAssisted.current) {
    setRunAchievements(previous => previous.endless ? previous : { ...previous, endless: true });
  }
}, [screen, endlessDefeated]);

const handleEndlessVictory = useCallback(() => {
  setEndlessDefeated(current => {
    const newScore = current + 1;

    setEndlessHighScore(best => {
      if (newScore > best) {
        localStorage.setItem(
          "bossRushArenaEndlessHighScore",
          newScore.toString()
        );

        return newScore;
      }

      return best;
    });

    return newScore;
  });

  setEndlessBoss(currentBoss =>
    getRandomEndlessBoss(currentBoss.id)
  );
}, []);

const handleEndlessGameOver = useCallback(() => {
  setScreen("endless_gameover");
}, []);

  const gradMap: Record<string, string> = {
    sandworm: "from-amber-900 to-amber-950",
    dragon_tyrant: "from-red-900 to-red-950",
    shadow_golem: "from-indigo-900 to-indigo-950",
    frost_titan: "from-blue-900 to-blue-950",
    plague_bringer: "from-green-900 to-green-950",
    hive_mind: "from-violet-950 to-purple-950",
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
    temple_golem: "🗿",
    ignarath: "🌋",
    seraphel: "🧚🏻‍♀️",
    malachar: "🩸",
    zyx: "🐝",
    crystallex: "💎",
    mirefall: "🍄",
    nexus: "🤖",
    gorgath: "⚡",
    eclipse_specter: "🌘",
    arachnia: "🕷️",
    cerberus: "🐕",
    satan: "😈",
    maledictus: "☠️",
    scylla: "⛈️",
    clawdian: "🦀",
    vharos: "🌌",
    obliterator: "⚙",
    calamitas: "💀",
    arceus: "✦",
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
    temple_golem: "#db9100",
    ignarath: "#fb923c",
    seraphel: "#7847fd",
    malachar: "#fb7185",
    zyx: "#ffdb3a",
    crystallex: "#38bdf8",
    mirefall: "#a3e635",
    nexus: "#94a3b8",
    gorgath: "#fff45f",
    eclipse_specter: "#e2e8f0",
    arachnia: "#2dd4bf",
    cerberus: "#f87171",
    satan: "#ef4444",
    maledictus: "#22d3ee",
    clawdian: "#ef4469",
    scylla: "#7dd3fc",
    vharos: "#a78bfa",
    obliterator: "#3cff5c",
    calamitas: "#dc2626",
    arceus: "#facc15",
  };

  if (screen === "training") {
    return (
      <main className="fixed inset-0 flex flex-col items-center overflow-auto bg-slate-950 p-2 text-slate-100">
        <header className="flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 py-2">
          <h1 className="font-black text-amber-200">Training Room</h1>
          <label className="text-sm">Weapon{" "}
            <select className="rounded bg-slate-800 p-1" value={weapon} onChange={event => setWeapon(event.target.value as WeaponType)}>
              {Object.entries(WEAPONS).map(([id, info]) => <option key={id} value={id}>{info.name}</option>)}
            </select>
          </label>
          <button type="button" className="rounded bg-slate-800 px-3 py-2 text-sm" onClick={() => setScreen("menu")}>Back to Menu</button>
        </header>
        <p className="mb-2 text-center text-xs text-slate-300">Try attacks, abilities, and pickups on the dummy. Practice doesn’t count toward records.</p>
        <div style={{ width: "min(96vw, max(320px, calc((100dvh - 115px) * 1.7778)), 1200px)", maxWidth: "100%", aspectRatio: "16 / 9" }}>
          <GameEngine onRestart={restartFight} key={`${weapon}-${restartCount}`} training bossDef={TRAINING_DUMMY} weapon={weapon} skin={skin}
            isBossRush={false} bossIndex={0} totalBosses={1}
            onVictory={() => {}} onGameOver={() => {}} onExit={() => setScreen("menu")} />
        </div>
      </main>
    );
  }

  if (screen === "fight" && selectedBoss) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div style={{
          width: "min(98vw, 174.222dvh)",
          aspectRatio: "16 / 9",
          maxWidth: 1200,
          touchAction: "none",
        }}>
          <GameEngine
            onRestart={restartFight}
            onBattleResult={handleBattleResult}
            key={`${selectedBoss.id}-${restartCount}`}
            bossDef={selectedBoss}
            weapon={weapon}
            skin={skin}
            isBossRush={false}
            bossIndex={0}
            totalBosses={1}
            onVictory={handleSingleVictory}
            onGameOver={handleGameOver}
            onExit={() => setScreen("exited")}
            cheatSettings={cheatSettings}
          />
        </div>
      </div>
    );
  }

  if (screen === "bossrush") {
   const boss = rushBosses[rushIndex];
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div style={{
          width: "min(98vw, 174.222dvh)",
          aspectRatio: "16 / 9",
          maxWidth: 1200,
          touchAction: "none",
        }}>
          <GameEngine
            onRestart={restartFight}
            onBattleResult={handleBattleResult}
            key={`rush-${rushIndex}-${restartCount}`}
            bossDef={boss}
            weapon={weapon}
            skin={skin}
            isBossRush={true}
            bossIndex={rushIndex}
            totalBosses={rushBosses.length}
            onVictory={(finalHp) =>
              handleRushVictory(
                finalHp ??
                rushHp
              )
            }
            onGameOver={handleGameOver}
            onExit={() => setScreen("exited")}
            playerHp={rushHp}
            onHpUpdate={setRushHp}
            playerUpgrades={rushUpgrades}
            cheatSettings={cheatSettings}
          />
        </div>
      </div>
    );
  }

if (screen === "rush_upgrade") {
  const maxHp =
    getCheatAdjustedMaxHp(
      cheatSettings,
      getPlayerMaxHp(
        rushUpgrades,
        PLAYER_MAX_HP
      )
    );

  return (
    <div
      className="fixed inset-0 bg-black text-white flex items-center justify-center"
      style={{
        fontFamily:
          "monospace",
      }}
    >
      <div
        style={{
          width:
            "min(1000px, 94vw)",
          padding:
            "34px 26px",
        }}
      >
        <div
          style={{
            textAlign:
              "center",
            marginBottom:
              "28px",
          }}
        >
          <div
            style={{
              fontSize:
                "14px",
              letterSpacing:
                "0.28em",
              color:
                "#c084fc",
              fontWeight:
                900,
              marginBottom:
                "8px",
            }}
          >
            BOSS DEFEATED
          </div>

          <h1
            style={{
              margin: 0,
              fontSize:
                "clamp(34px, 6vw, 64px)",
              fontWeight:
                1000,
              letterSpacing:
                "-0.04em",
              background:
                "linear-gradient(90deg, #fbbf24, #f97316, #c084fc)",
              WebkitBackgroundClip:
                "text",
              WebkitTextFillColor:
                "transparent",
            }}
          >
            CHOOSE AN UPGRADE
          </h1>

          <p
            style={{
              color:
                "#94a3b8",
              margin:
                "10px 0 0",
              fontSize:
                "15px",
            }}
          >
            HP: {rushHp} / {maxHp} · Upgrade carries through the rest of this Boss Rush
          </p>
          <details className="mt-3 text-sm"><summary className="cursor-pointer text-purple-200">Last boss stats</summary><div className="flex justify-center"><BattleSummary result={lastBattle} /></div></details>
        </div>

        <div
          style={{
            display:
              "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",
            gap:
              "16px",
          }}
        >
          {upgradeChoices.map(
            upgrade => {
              const stacks =
                getUpgradeStackCount(
                  rushUpgrades,
                  upgrade.id
                );

              const isMend =
                upgrade.id ===
                "battle_mend";

              return (
                <button
                  key={
                    upgrade.id
                  }
                  onClick={() =>
                    chooseRushUpgrade(
                      upgrade
                    )
                  }
                  style={{
                    minHeight:
                      "245px",
                    padding:
                      "22px 18px",
                    borderRadius:
                      "14px",
                    border:
                      `2px solid ${upgrade.accent}66`,
                    background:
                      "linear-gradient(180deg, rgba(30,41,59,0.96), rgba(2,6,23,0.98))",
                    color:
                      "white",
                    cursor:
                      "pointer",
                    textAlign:
                      "left",
                    boxShadow:
                      `0 0 28px ${upgrade.accent}18`,
                    transition:
                      "transform 120ms ease, border-color 120ms ease",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform =
                      "translateY(-5px)";

                    e.currentTarget.style.borderColor =
                      upgrade.accent;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform =
                      "translateY(0)";

                    e.currentTarget.style.borderColor =
                      `${upgrade.accent}66`;
                  }}
                >
                  <div
                    style={{
                      fontSize:
                        "42px",
                      marginBottom:
                        "14px",
                    }}
                  >
                    {upgrade.icon}
                  </div>

                  <div
                    style={{
                      color:
                        upgrade.accent,
                      fontSize:
                        "20px",
                      fontWeight:
                        1000,
                      marginBottom:
                        "8px",
                    }}
                  >
                    {upgrade.name}
                  </div>

                  <div
                    style={{
                      color:
                        "#cbd5e1",
                      lineHeight:
                        1.55,
                      fontSize:
                        "14px",
                    }}
                  >
                    {
                      upgrade.description
                    }
                  </div>

                  {!isMend && (
                    <div
                      style={{
                        marginTop:
                          "18px",
                        color:
                          "#64748b",
                        fontSize:
                          "12px",
                        fontWeight:
                          800,
                      }}
                    >
                      LEVEL {stacks + 1} / {upgrade.maxStacks}
                    </div>
                  )}

                  {isMend && (
                    <div
                      style={{
                        marginTop:
                          "18px",
                        color:
                          "#64748b",
                        fontSize:
                          "12px",
                        fontWeight:
                          800,
                      }}
                    >
                      INSTANT RECOVERY
                    </div>
                  )}
                </button>
              );
            }
          )}
        </div>

        <div
          style={{
            marginTop:
              "22px",
            textAlign:
              "center",
            color:
              "#64748b",
            fontSize:
              "12px",
          }}
        >
          Choose one. There is no going back.
        </div>
      </div>
    </div>
  );
}

if (screen === "cheats") {
  const cheatsActive =
    isCheatModeActive(
      cheatSettings
    );

  const numberSetting = (
    label: string,
    description: string,
    value: number,
    onChange: (
      value: number
    ) => void,
    accent: string
  ) => (
    <div
      style={{
        padding: "18px",
        borderRadius: 14,
        border: `1px solid ${accent}55`,
        background: "rgba(15,23,42,0.78)",
        boxShadow: `0 0 22px ${accent}14`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              color: accent,
              fontSize: 18,
              fontWeight: 1000,
            }}
          >
            {label}
          </div>

          <div
            style={{
              color: "#94a3b8",
              fontSize: 12,
              lineHeight: 1.5,
              marginTop: 5,
            }}
          >
            {description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <input
            type="number"
            min="0.1"
            max="100"
            step="0.1"
            value={value}
            onChange={event => {
              const next =
                Number(
                  event.target.value
                );

              if (
                Number.isFinite(next)
              ) {
                onChange(
                  clampCheatMultiplier(
                    next
                  )
                );
              }
            }}
            style={{
              width: 92,
              padding: "9px 10px",
              borderRadius: 8,
              border: `1px solid ${accent}88`,
              background: "#020617",
              color: "#ffffff",
              fontFamily: "monospace",
              fontSize: 17,
              fontWeight: 900,
              textAlign: "right",
              outline: "none",
            }}
          />

          <div
            style={{
              color: accent,
              fontSize: 17,
              fontWeight: 1000,
            }}
          >
            ×
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 7,
          flexWrap: "wrap",
          marginTop: 14,
        }}
      >
        {[0.5, 1, 2, 5, 10].map(
          preset => (
            <button
              key={preset}
              type="button"
              onClick={() =>
                onChange(preset)
              }
              style={{
                padding: "6px 9px",
                borderRadius: 7,
                border:
                  `1px solid ${
                    value === preset
                      ? accent
                      : "rgba(148,163,184,0.22)"
                  }`,
                background:
                  value === preset
                    ? `${accent}22`
                    : "rgba(2,6,23,0.65)",
                color:
                  value === preset
                    ? accent
                    : "#94a3b8",
                cursor: "pointer",
                fontFamily: "monospace",
                fontWeight: 800,
                fontSize: 11,
              }}
            >
              {preset}×
            </button>
          )
        )}
      </div>
    </div>
  );

  const toggleSetting = (
    label: string,
    description: string,
    enabled: boolean,
    onToggle: () => void,
    accent: string
  ) => (
    <button
      type="button"
      onClick={onToggle}
      style={{
        width: "100%",
        padding: "18px",
        borderRadius: 14,
        border:
          `2px solid ${
            enabled
              ? accent
              : "rgba(148,163,184,0.18)"
          }`,
        background:
          enabled
            ? `${accent}18`
            : "rgba(15,23,42,0.78)",
        color: "white",
        cursor: "pointer",
        fontFamily: "monospace",
        textAlign: "left",
        boxShadow:
          enabled
            ? `0 0 24px ${accent}22`
            : "none",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div>
          <div
            style={{
              color:
                enabled
                  ? accent
                  : "#f8fafc",
              fontSize: 18,
              fontWeight: 1000,
            }}
          >
            {label}
          </div>

          <div
            style={{
              color: "#94a3b8",
              fontSize: 12,
              lineHeight: 1.5,
              marginTop: 5,
            }}
          >
            {description}
          </div>
        </div>

        <div
          style={{
            flexShrink: 0,
            minWidth: 58,
            padding: "7px 9px",
            borderRadius: 999,
            textAlign: "center",
            background:
              enabled
                ? accent
                : "#334155",
            color:
              enabled
                ? "#020617"
                : "#cbd5e1",
            fontWeight: 1000,
            fontSize: 11,
          }}
        >
          {enabled ? "ON" : "OFF"}
        </div>
      </div>
    </button>
  );

  return (
    <div
      className="fixed inset-0 overflow-auto text-white"
      style={{
        background:
          "radial-gradient(circle at 50% 20%, #450a0a 0%, #1e1b4b 30%, #020617 68%, #000 100%)",
        fontFamily: "monospace",
      }}
    >
      <div
        style={{
          width: "min(900px, 94vw)",
          margin: "0 auto",
          padding: "42px 18px 70px",
        }}
      >
        <div
          style={{
            textAlign: "center",
            marginBottom: 28,
          }}
        >
          <div
            style={{
              color: "#f87171",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: "0.28em",
            }}
          >
            PLAYER MODIFIERS
          </div>

          <h1
            style={{
              margin: "7px 0 7px",
              fontSize: "clamp(42px, 8vw, 70px)",
              lineHeight: 1,
              fontWeight: 1000,
              color: "#ffffff",
              textShadow:
                "0 0 28px rgba(239,68,68,0.45)",
            }}
          >
            CHEATS
          </h1>

          <div
            style={{
              color:
                cheatsActive
                  ? "#fde047"
                  : "#64748b",
              fontSize: 13,
              fontWeight: 800,
            }}
          >
            {cheatsActive
              ? "⚠ CHEATS ACTIVE"
              : "All cheats are currently at normal settings."}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gap: 13,
          }}
        >
          {numberSetting(
            "DAMAGE MULTIPLIER",
            "Multiplies your normal attack and X ability damage.",
            cheatSettings.damageMultiplier,
            value =>
              setCheatSettings(previous => ({
                ...previous,
                damageMultiplier: value,
              })),
            "#f87171"
          )}

          {numberSetting(
            "SPEED MULTIPLIER",
            "Multiplies movement speed. Flying uses the same speed.",
            cheatSettings.speedMultiplier,
            value =>
              setCheatSettings(previous => ({
                ...previous,
                speedMultiplier: value,
              })),
            "#38bdf8"
          )}

          {numberSetting(
            "HEALTH MULTIPLIER",
            "Multiplies your maximum HP when a new fight or run starts.",
            cheatSettings.healthMultiplier,
            value =>
              setCheatSettings(previous => ({
                ...previous,
                healthMultiplier: value,
              })),
            "#4ade80"
          )}

          {toggleSetting(
            "FLYING",
            "Fly like the swim mechanic. W / Up / Space goes up; S / Down goes down.",
            cheatSettings.flying,
            () =>
              setCheatSettings(previous => ({
                ...previous,
                flying:
                  !previous.flying,
              })),
            "#60a5fa"
          )}

          {toggleSetting(
            "NO COOLDOWNS",
            "Normal attacks recharge instantly and the X ability cooldown becomes 0.",
            cheatSettings.noCooldowns,
            () =>
              setCheatSettings(previous => ({
                ...previous,
                noCooldowns:
                  !previous.noCooldowns,
              })),
            "#fbbf24"
          )}

          {toggleSetting(
            "GOD MODE",
            "Become immortal. Your HP is restored to max and damage-over-time effects are removed.",
            cheatSettings.godMode,
            () =>
              setCheatSettings(previous => ({
                ...previous,
                godMode:
                  !previous.godMode,
              })),
            "#c084fc"
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 26,
          }}
        >
          <button
            type="button"
            onClick={() =>
              setCheatSettings(
                DEFAULT_CHEAT_SETTINGS
              )
            }
            style={{
              padding: "12px 20px",
              borderRadius: 9,
              border:
                "1px solid rgba(248,113,113,0.45)",
              background:
                "rgba(127,29,29,0.45)",
              color: "#fecaca",
              cursor: "pointer",
              fontFamily: "monospace",
              fontWeight: 900,
            }}
          >
            RESET ALL CHEATS
          </button>

          <button
            type="button"
            onClick={() =>
              setScreen("menu")
            }
            style={{
              padding: "12px 25px",
              borderRadius: 9,
              border:
                "2px solid rgba(148,163,184,0.35)",
              background: "#1e293b",
              color: "#f8fafc",
              cursor: "pointer",
              fontFamily: "monospace",
              fontWeight: 900,
            }}
          >
            ← BACK TO MENU
          </button>
        </div>

        <div
          style={{
            marginTop: 18,
            textAlign: "center",
            color: "#475569",
            fontSize: 11,
          }}
        >
          Cheat settings are saved automatically.
        </div>
      </div>
    </div>
  );
}

if (screen === "skins") {
  const skins: {
    id: PlayerSkin;
    name: string;
    description: string;
  }[] = [
    { id: "default", name: "Default", description: "The original fighter" },
    { id: "red", name: "Red", description: "Crimson fighter" },
    { id: "blue", name: "Blue", description: "Azure fighter" },
    { id: "green", name: "Green", description: "Emerald fighter" },
    { id: "yellow", name: "Yellow", description: "Bright yellow fighter" },
    { id: "magenta", name: "Magenta", description: "Magenta fighter" },

    { id: "cool", name: "Cool", description: "Too cool for the bosses 😎" },
    { id: "engineer", name: "Engineer", description: "Ready to build something" },

    { id: "bronze", name: "Bronze", description: "Bronze champion" },
    { id: "silver", name: "Silver", description: "Silver champion" },
    { id: "gold", name: "Gold", description: "Golden champion" },
  ];

  return (
    <div
      className="fixed inset-0 bg-black text-white"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "35px",
        overflowY: "auto",
        fontFamily: "monospace",
      }}
    >
      <h1
        style={{
          fontSize: 42,
          fontWeight: "bold",
          marginBottom: 8,
        }}
      >
        PLAYER SKINS
      </h1>

      <div
        style={{
          color: "#94a3b8",
          marginBottom: 28,
        }}
      >
        Selected: {skin.toUpperCase()}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 170px)",
          gap: 16,
          justifyContent: "center",
        }}
      >
        {skins.map((s) => {
          const selected = skin === s.id;

          return (
            <button
              key={s.id}
              onClick={() => setSkin(s.id)}
              style={{
                minHeight: 120,
                background: selected
                  ? "#312e81"
                  : "#111827",

                border: selected
                  ? "3px solid #a5b4fc"
                  : "2px solid #374151",

                borderRadius: 14,
                cursor: "pointer",
                color: "white",
                padding: 14,

                boxShadow: selected
                  ? "0 0 24px rgba(129,140,248,0.55)"
                  : "none",
              }}
            >
              <div
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  marginBottom: 8,
                }}
              >
                {s.name}
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: "#94a3b8",
                }}
              >
                {s.description}
              </div>

              {selected && (
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 12,
                    color: "#c7d2fe",
                    fontWeight: "bold",
                  }}
                >
                  ✓ EQUIPPED
                </div>
              )}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setScreen("menu")}
        style={{
          marginTop: 30,
          background: "#374151",
          border: "2px solid #6b7280",
          borderRadius: 10,
          color: "white",
          fontFamily: "monospace",
          fontWeight: "bold",
          fontSize: 16,
          padding: "12px 28px",
          cursor: "pointer",
        }}
      >
        ← BACK
      </button>
    </div>
  );
}

  if (screen === "rush_victory") {
    const fullRush =
      rushBosses.length ===
        FULL_BOSS_RUSH.length &&
      rushBosses.every(
        (boss, index) =>
          boss.id ===
          FULL_BOSS_RUSH[index]?.id
      );

    const finalMaxHp =
      getCheatAdjustedMaxHp(
        cheatSettings,
        getPlayerMaxHp(
          rushUpgrades,
          PLAYER_MAX_HP
        )
      );

    const rank =
      getRushRank(
        rushFinalHp,
        finalMaxHp,
        fullRush
      );

    const upgradeEntries =
      PLAYER_UPGRADE_DEFINITIONS
        .map(definition => ({
          definition,
          stacks:
            getUpgradeStackCount(
              rushUpgrades,
              definition.id
            ),
        }))
        .filter(
          entry =>
            entry.stacks > 0 &&
            entry.definition.id !==
              "battle_mend"
        );

    const totalUpgradeLevels =
      upgradeEntries.reduce(
        (
          total,
          entry
        ) =>
          total +
          entry.stacks,
        0
      );

    const finalBoss =
      rushBosses[
        rushBosses.length - 1
      ];

    const finalBossWasArceus =
      finalBoss?.id ===
      "arceus";

    return (
      <div
        className="fixed inset-0 overflow-auto text-white"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, #2e1065 0%, #12051f 24%, #020617 60%, #000 100%)",
          fontFamily:
            "monospace",
        }}
      >
        {/* Cosmic aftermath */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
        >
          {Array.from({
            length: 90,
          }).map((_, i) => (
            <div
              key={`final-star-${i}`}
              style={{
                position:
                  "absolute",
                left:
                  `${(i * 137.3) % 100}%`,
                top:
                  `${(i * 79.9) % 100}%`,
                width:
                  `${1 + (i % 4)}px`,
                height:
                  `${1 + (i % 4)}px`,
                borderRadius:
                  "999px",
                background:
                  i % 5 === 0
                    ? "#fbbf24"
                    : i % 3 === 0
                    ? "#c084fc"
                    : "#ffffff",
                opacity:
                  0.12 +
                  (i % 6) * 0.06,
                boxShadow:
                  i % 7 === 0
                    ? "0 0 12px currentColor"
                    : "none",
              }}
            />
          ))}

          <div
            style={{
              position:
                "absolute",
              left:
                "50%",
              top:
                "22%",
              width:
                520,
              height:
                520,
              transform:
                "translate(-50%, -50%)",
              borderRadius:
                "50%",
              border:
                "2px solid rgba(192,132,252,0.13)",
              boxShadow:
                "0 0 100px rgba(168,85,247,0.14), inset 0 0 90px rgba(251,191,36,0.05)",
            }}
          />

          <div
            style={{
              position:
                "absolute",
              left:
                "50%",
              top:
                "22%",
              width:
                360,
              height:
                360,
              transform:
                "translate(-50%, -50%) rotate(18deg)",
              borderRadius:
                "50%",
              border:
                "1px solid rgba(251,191,36,0.12)",
            }}
          />
        </div>

        <div
          style={{
            position:
              "relative",
            zIndex: 1,
            width:
              "min(1120px, 94vw)",
            margin:
              "0 auto",
            padding:
              "54px 20px 70px",
            textAlign:
              "center",
          }}
        >
          <div
            style={{
              color:
                "#c084fc",
              fontWeight:
                900,
              fontSize:
                13,
              letterSpacing:
                "0.34em",
              marginBottom:
                12,
            }}
          >
            {fullRush
              ? "THE FINAL CHALLENGER HAS FALLEN"
              : "CUSTOM RUSH COMPLETE"}
          </div>

          <h1
            style={{
              margin:
                "0 0 8px",
              fontSize:
                "clamp(48px, 8vw, 92px)",
              lineHeight:
                0.95,
              letterSpacing:
                "-0.055em",
              fontWeight:
                1000,
              background:
                "linear-gradient(90deg, #fde047, #f97316, #f87171, #c084fc, #7dd3fc)",
              WebkitBackgroundClip:
                "text",
              WebkitTextFillColor:
                "transparent",
              filter:
                "drop-shadow(0 0 36px rgba(192,132,252,0.45))",
            }}
          >
            BOSS RUSH COMPLETE
          </h1>
          <div className="flex justify-center"><BattleSummary result={lastBattle} /></div>

          <div
            style={{
              color:
                "#cbd5e1",
              fontSize:
                17,
              marginTop:
                16,
              lineHeight:
                1.65,
            }}
          >
            {fullRush &&
            finalBossWasArceus
              ? "ARCEUS has fallen. The God of Boss Rush Arena is defeated. Every arena, every challenger, and the Rush itself has finally been conquered."
              : `You survived ${rushBosses.length} challenger${rushBosses.length === 1 ? "" : "s"} and completed your rush.`}
          </div>

          {fullRush &&
            finalBossWasArceus && (
              <div
                style={{
                  margin:
                    "24px auto 8px",
                  width:
                    "min(700px, 92vw)",
                  display:
                    "grid",
                  gap:
                    10,
                }}
              >
                <div
                  style={{
                    padding:
                      "14px 18px",
                    borderRadius:
                      12,
                    border:
                      "2px solid rgba(253,224,71,0.68)",
                    background:
                      "linear-gradient(90deg, rgba(113,63,18,0.50), rgba(2,6,23,0.75))",
                    color:
                      "#fde047",
                    fontWeight:
                      1000,
                    fontSize:
                      15,
                    letterSpacing:
                      "0.08em",
                    boxShadow:
                      "0 0 30px rgba(250,204,21,0.22)",
                  }}
                >
                  ✦ ARCEUS UNLOCKED — TRUE FINAL BOSS AVAILABLE IN BOSS SELECT
                </div>


              </div>
            )}

          {/* Rank */}
          <div
            style={{
              margin:
                "34px auto 24px",
              display:
                "inline-flex",
              alignItems:
                "center",
              gap:
                18,
              padding:
                "15px 28px",
              borderRadius:
                16,
              border:
                `2px solid ${rank.color}66`,
              background:
                "rgba(2,6,23,0.78)",
              boxShadow:
                `0 0 38px ${rank.color}28`,
            }}
          >
            <div
              style={{
                fontSize:
                  58,
                lineHeight:
                  1,
                fontWeight:
                  1000,
                color:
                  rank.color,
                textShadow:
                  `0 0 22px ${rank.color}`,
              }}
            >
              {rank.rank}
            </div>

            <div
              style={{
                textAlign:
                  "left",
              }}
            >
              <div
                style={{
                  color:
                    "#94a3b8",
                  fontSize:
                    11,
                  letterSpacing:
                    "0.18em",
                }}
              >
                FINAL RANK
              </div>

              <div
                style={{
                  color:
                    rank.color,
                  fontWeight:
                    900,
                  marginTop:
                    4,
                  fontSize:
                    17,
                }}
              >
                {rank.title}
              </div>
            </div>
          </div>

          {/* Run stats */}
          <div
            style={{
              display:
                "grid",
              gridTemplateColumns:
                "repeat(4, minmax(0, 1fr))",
              gap:
                12,
              margin:
                "10px auto 28px",
            }}
          >
            {[
              {
                label:
                  "BOSSES DEFEATED",
                value:
                  rushBosses.length,
                color:
                  "#f87171",
              },
              {
                label:
                  "FINAL HP",
                value:
                  `${rushFinalHp} / ${finalMaxHp}`,
                color:
                  "#4ade80",
              },
              {
                label:
                  "TIME",
                value:
                  formatRushTime(
                    rushCompletionMs
                  ),
                color:
                  "#7dd3fc",
              },
              {
                label:
                  "UPGRADE LEVELS",
                value:
                  totalUpgradeLevels,
                color:
                  "#c084fc",
              },
            ].map(
              stat => (
                <div
                  key={
                    stat.label
                  }
                  style={{
                    padding:
                      "18px 12px",
                    borderRadius:
                      12,
                    border:
                      "1px solid rgba(148,163,184,0.16)",
                    background:
                      "rgba(15,23,42,0.72)",
                  }}
                >
                  <div
                    style={{
                      color:
                        "#64748b",
                      fontSize:
                        10,
                      letterSpacing:
                        "0.14em",
                      marginBottom:
                        8,
                    }}
                  >
                    {stat.label}
                  </div>

                  <div
                    style={{
                      color:
                        stat.color,
                      fontSize:
                        24,
                      fontWeight:
                        1000,
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              )
            )}
          </div>

          {fullRush &&
            rushBestTimeMs > 0 && (
              <div
                style={{
                  color:
                    rushCompletionMs ===
                    rushBestTimeMs
                      ? "#fde047"
                      : "#94a3b8",
                  marginBottom:
                    28,
                  fontSize:
                    13,
                  fontWeight:
                    800,
                }}
              >
                {rushCompletionMs ===
                rushBestTimeMs
                  ? "★ NEW BEST FULL-RUSH TIME: "
                  : "BEST FULL-RUSH TIME: "}
                {formatRushTime(
                  rushBestTimeMs
                )}
              </div>
            )}

          {/* Fallen roster */}
          <div
            style={{
              marginTop:
                8,
              padding:
                "20px 18px",
              borderRadius:
                16,
              border:
                "1px solid rgba(192,132,252,0.18)",
              background:
                "rgba(2,6,23,0.62)",
            }}
          >
            <div
              style={{
                color:
                  "#94a3b8",
                fontSize:
                  11,
                letterSpacing:
                  "0.22em",
                marginBottom:
                  14,
                fontWeight:
                  900,
              }}
            >
              FALLEN CHALLENGERS
            </div>

            <div
              style={{
                display:
                  "flex",
                flexWrap:
                  "wrap",
                gap:
                  8,
                justifyContent:
                  "center",
              }}
            >
              {rushBosses.map(
                boss => (
                  <div
                    key={
                      boss.id
                    }
                    title={
                      boss.name
                    }
                    style={{
                      minWidth:
                        48,
                      height:
                        48,
                      borderRadius:
                        10,
                      display:
                        "flex",
                      alignItems:
                        "center",
                      justifyContent:
                        "center",
                      fontSize:
                        23,
                      border:
                        `1px solid ${(colorMap[boss.id] ?? "#94a3b8")}55`,
                      background:
                        "rgba(15,23,42,0.74)",
                      filter:
                        "grayscale(0.25)",
                      boxShadow:
                        `inset 0 -3px 0 ${(colorMap[boss.id] ?? "#94a3b8")}22`,
                    }}
                  >
                    {iconMap[
                      boss.id
                    ] ?? "☠️"}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Final build */}
          {upgradeEntries.length >
            0 && (
            <div
              style={{
                marginTop:
                  18,
                padding:
                  "18px",
                borderRadius:
                  14,
                background:
                  "rgba(15,23,42,0.58)",
                border:
                  "1px solid rgba(148,163,184,0.14)",
              }}
            >
              <div
                style={{
                  color:
                    "#94a3b8",
                  fontSize:
                    11,
                  letterSpacing:
                    "0.20em",
                  marginBottom:
                    12,
                  fontWeight:
                    900,
                }}
              >
                FINAL BUILD
              </div>

              <div
                style={{
                  display:
                    "flex",
                  justifyContent:
                    "center",
                  flexWrap:
                    "wrap",
                  gap:
                    9,
                }}
              >
                {upgradeEntries.map(
                  ({
                    definition,
                    stacks,
                  }) => (
                    <div
                      key={
                        definition.id
                      }
                      style={{
                        padding:
                          "8px 11px",
                        borderRadius:
                          9,
                        border:
                          `1px solid ${definition.accent}55`,
                        color:
                          definition.accent,
                        background:
                          "rgba(2,6,23,0.7)",
                        fontSize:
                          12,
                        fontWeight:
                          800,
                      }}
                    >
                      {definition.icon}{" "}
                      {definition.name}{" "}
                      ×{stacks}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          <div
            style={{
              display:
                "flex",
              justifyContent:
                "center",
              gap:
                12,
              marginTop:
                30,
              flexWrap:
                "wrap",
            }}
          >
            <button
              onClick={
                fullRush
                  ? startBossRush
                  : startCustomBossRush
              }
              style={{
                padding:
                  "14px 28px",
                borderRadius:
                  11,
                border:
                  "2px solid rgba(251,191,36,0.55)",
                background:
                  "linear-gradient(90deg, #fbbf24, #f97316)",
                color:
                  "#160c00",
                fontSize:
                  16,
                fontWeight:
                  1000,
                fontFamily:
                  "monospace",
                cursor:
                  "pointer",
              }}
            >
              RUN IT AGAIN
            </button>

            <button
              onClick={() =>
                setScreen(
                  "menu"
                )
              }
              style={{
                padding:
                  "14px 28px",
                borderRadius:
                  11,
                border:
                  "2px solid rgba(192,132,252,0.45)",
                background:
                  "rgba(46,16,101,0.65)",
                color:
                  "#ffffff",
                fontSize:
                  16,
                fontWeight:
                  900,
                fontFamily:
                  "monospace",
                cursor:
                  "pointer",
              }}
            >
              RETURN TO ARENA
            </button>
          </div>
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

  if (screen === "endless") {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div
          style={{
            width: "min(98vw, 174.222dvh)",
            aspectRatio: "16 / 9",
            maxWidth: 1200,
            touchAction: "none",
          }}
        >
          <GameEngine
            onRestart={restartFight}
            onBattleResult={handleBattleResult}
            key={`endless-${endlessDefeated}-${endlessBoss.id}-${restartCount}`}
            bossDef={endlessBoss}
            weapon={weapon}
            skin={skin}
            isBossRush={false}
            isEndless={true}
            bossIndex={endlessDefeated}
            totalBosses={0}
            playerHp={endlessHp}
            onHpUpdate={setEndlessHp}
            onVictory={handleEndlessVictory}
            onGameOver={handleEndlessGameOver}
            onExit={() => setScreen("menu")}
            cheatSettings={cheatSettings}
          />
        </div>
      </div>
    );
  }

  if (screen === "endless_gameover") {
    return (
      <div
        className="fixed inset-0 bg-black text-white"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "monospace",
          zIndex: 9999,
        }}
      >
        <div
          style={{
            fontSize: 52,
            fontWeight: "bold",
            color: "#ef4444",
          }}
        >
          ENDLESS RUN OVER
        </div>
        <BattleSummary result={lastBattle} />

        <div
          style={{
            fontSize: 24,
            marginTop: 18,
          }}
        >
          Bosses Defeated: {endlessDefeated}
        </div>

        <div
          style={{
            fontSize: 20,
            marginTop: 10,
            color: "#facc15",
            fontWeight: "bold",
          }}
        >
          HIGH SCORE: {endlessHighScore}
        </div>

        {endlessDefeated === endlessHighScore &&
          endlessDefeated > 0 && (
            <div
              style={{
                marginTop: 12,
                fontSize: 24,
                fontWeight: "bold",
                color: "#fde047",
                textShadow: "0 0 14px #f59e0b",
              }}
            >
              ★ NEW HIGH SCORE! ★
            </div>
          )}

        <button
          onClick={startEndless}
          style={{
            marginTop: 30,
            padding: "14px 30px",
            fontSize: 17,
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          TRY AGAIN
        </button>

        <button
          onClick={() => setScreen("menu")}
          style={{
            marginTop: 12,
            padding: "12px 26px",
            cursor: "pointer",
          }}
        >
          MAIN MENU
        </button>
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
            className="text-[clamp(28px,7vw,60px)] font-black tracking-wider mb-1"
            style={{
              background: "linear-gradient(90deg, #fbbf24, #f87171, #c084fc, #7dd3fc)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textShadow: "none",
              filter: "drop-shadow(0 0 30px rgba(200,100,255,0.5))",
            }}
          >
            BOSS RUSH ARENA
          </h1>
          <p className="text-purple-300 text-lg font-mono tracking-widest opacity-80">
            ⚔ FACE THE ULTIMATE CHALLENGERS ⚔
          </p>
        </div>

        {/* Controls legend */}
        <div className="mb-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-mono text-slate-400">
          <span>{xboxPrompts ? "LS / D-pad: Move · RS: Aim" : "WASD / Arrows: Move"}</span>
          <span>•</span>
          <span>{xboxPrompts ? "A: Jump · B: Dodge" : "W / Space: Jump"}</span>
          <span>•</span>
          <span>{xboxPrompts ? "X / RT: Attack · Y / LT: Ability · LB / RB: Weapon" : "Z: Attack • X: Ability"}</span>
        </div>

        {/* Boss Rush Banner */}
        <button
          onClick={startBossRush}
          className="mb-8 relative isolate group cursor-pointer border-0 bg-transparent p-0"
        >
          <div
            className="relative isolate overflow-hidden px-4 sm:px-10 py-4 rounded-xl font-black tracking-widest transition-all duration-200 group-hover:scale-105 text-[clamp(22px,5vw,40px)]"
            style={{
              background: "linear-gradient(90deg, #7c3aed, #db2777, #7c3aed)",
              backgroundSize: "200% 100%",
              boxShadow: "0 0 40px rgba(167,139,250,0.5), 0 0 80px rgba(167,139,250,0.2)",
              color: "#fff",
              letterSpacing: "0.2em",
            }}
          >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: "radial-gradient(ellipse at 50% 100%, rgba(192,132,252,0.3), transparent 75%)",
            }}
          >
            {Array.from({ length: 32 }, (_, i) => (
              <span
                key={i}
                className="absolute rounded-full"
                style={{
                  left: `${(i * 37 + 3) % 100}%`,
                  top: `${(i * 53 + 7) % 100}%`,
                  width: i % 5 === 0 ? 4 : 2,
                  height: i % 5 === 0 ? 4 : 2,
                  background: i % 3 === 0 ? "#c4b5fd" : "#fff",
                  opacity: 0.45 + (i % 4) * 0.18,
                  boxShadow: i % 5 === 0
                    ? "0 0 6px 2px rgba(196,181,253,0.8)"
                    : "0 0 3px rgba(255,255,255,0.7)",
                }}
              />
            ))}
          </span>
            <span className="relative z-10" style={{ textShadow: "0 2px 8px rgba(15,23,42,0.8)" }}>⚔BOSS RUSH⚔</span>
          </div>
          <div className="text-center mt-1 text-xs font-mono text-purple-300 opacity-70">
            Fight all {FULL_BOSS_RUSH.length} bosses in sequence — health carries over!
          </div>
        </button>

{/* Custom Boss Rush */}
<button
  onClick={() => {
    setCustomRushBossIds([]);
    setScreen("custom_rush_select");
  }}
  className="mb-8 relative group cursor-pointer border-0 bg-transparent p-0"
>
  <div
    className="px-4 sm:px-8 py-3 rounded-xl font-black tracking-widest transition-all duration-200 group-hover:scale-105 text-[clamp(18px,4vw,26px)]"
    style={{
      background:
        "linear-gradient(90deg, #0f766e, #2563eb, #7c3aed)",
      boxShadow:
        "0 0 30px rgba(45,212,191,0.35), 0 0 60px rgba(124,58,237,0.18)",
      color: "#ffffff",
      letterSpacing: "0.15em",
    }}
  >
    🛠 CUSTOM BOSS RUSH 🛠
  </div>

  <div className="text-center mt-1 text-xs font-mono text-cyan-300 opacity-70">
    Build your own Boss Rush!
  </div>
</button>
<div
  style={{
    display: "flex",
    gap: 16,
    marginBottom: 28,
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "stretch",
  }}
>
  <button
    type="button"
    onClick={() => setScreen("skins")}
    style={{
      minWidth: 250,
      minHeight: 105,
      padding: "16px 24px",
      borderRadius: 14,
      border: "2px solid rgba(56,189,248,0.65)",
      background:
        "linear-gradient(135deg, rgba(8,47,73,0.95), rgba(30,41,59,0.98))",
      boxShadow:
        "0 0 24px rgba(56,189,248,0.22)",
      color: "#ffffff",
      fontFamily: "monospace",
      fontSize: 22,
      fontWeight: 900,
      letterSpacing: "0.08em",
      cursor: "pointer",
    }}
  >
    <div
      style={{
        fontSize: 28,
        marginBottom: 6,
      }}
    >
      🎨
    </div>

    <div>SKINS</div>

    <div
      style={{
        marginTop: 6,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.04em",
        color: "#7dd3fc",
      }}
    >
      CHANGE YOUR LOOK
    </div>
  </button>

  <button
    type="button"
    onClick={startEndless}
    style={{
      minWidth: 250,
      minHeight: 105,
      padding: "16px 24px",
      borderRadius: 14,
      border: "2px solid rgba(248,113,113,0.7)",
      background:
        "linear-gradient(135deg, rgba(127,29,29,0.92), rgba(49,10,72,0.98))",
      boxShadow:
        "0 0 24px rgba(239,68,68,0.25)",
      color: "#ffffff",
      fontFamily: "monospace",
      cursor: "pointer",
    }}
  >
    <div
      style={{
        fontSize: 22,
        fontWeight: 900,
        letterSpacing: "0.08em",
      }}
    >
      ♾ ENDLESS
    </div>

    <div
      style={{
        fontSize: 11,
        marginTop: 7,
        color: "#fca5a5",
        fontWeight: 700,
      }}
    >
      Battle randomized bosses until you fall
    </div>

    <div
      style={{
        marginTop: 8,
        fontSize: 12,
        color: "#fde047",
        fontWeight: 900,
      }}
    >
      ★ BEST: {endlessHighScore}
    </div>
  </button>
</div>
        <button type="button" onClick={() => setScreen("training")} className="mb-6 rounded-xl border border-amber-400/40 bg-amber-950/50 px-6 py-3 font-black text-amber-200 hover:bg-amber-900">
          Training Room
        </button>
        {/* Weapon selector */}
        <div className="mb-7 flex flex-col items-center gap-2">
          <div className="text-xs font-mono tracking-widest text-slate-400 opacity-80">
            — CHOOSE YOUR WEAPON —
          </div>
          <div className="grid w-full max-w-5xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(Object.entries(WEAPONS) as [WeaponType, (typeof WEAPONS)[WeaponType]][]).map(([id, choice]) => {
              const selected = weapon === id;
              const accent = choice.accent;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWeapon(id)}
                  className="group rounded-xl px-5 py-3 text-left transition-all duration-200"
                  style={{
                    minWidth: 0,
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
                  <div className="mt-1 pl-9 text-[10px] font-mono text-slate-400">{xboxPrompts ? choice.detail.replace("X:", "Y / LT:") : choice.detail}</div>
                </button>
              );
            })}
          </div>
        </div>

       {/* Custom Boss Rush Builder */}
{screen === "custom_rush_select" && (
  <div className="flex flex-col items-center w-full max-w-5xl">

    <h2
      className="text-4xl font-black tracking-widest mb-2"
      style={{
        background:
          "linear-gradient(90deg, #2dd4bf, #60a5fa, #c084fc)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}
    >
      CUSTOM BOSS RUSH
    </h2>

    <p className="text-sm font-mono text-slate-400 mb-5">
      Pick bosses in the order you want to fight them.
    </p>

    {/* Selected boss order */}
    <div
      className="w-full rounded-xl p-4 mb-5"
      style={{
        background: "rgba(0,0,0,0.35)",
        border: "1px solid rgba(255,255,255,0.1)",
      }}
    >
      <div className="text-xs font-mono text-slate-400 mb-3">
        YOUR BOSS RUSH — {customRushBossIds.length} SELECTED
      </div>

      {customRushBossIds.length === 0 ? (
        <div className="text-sm font-mono text-slate-500">
          Click a boss below to add them.
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {customRushBossIds.map((id, index) => {
            const boss = ALL_SELECTABLE_BOSSES.find(
              b =>
                b.id === id
            );

            if (!boss) return null;

            const accent =
              colorMap[boss.id] ?? "#818cf8";

            return (
              <div
                key={id}
                className="rounded-lg px-3 py-2 font-mono text-xs"
                style={{
                  background: `${accent}22`,
                  border: `1px solid ${accent}`,
                  color: accent,
                }}
              >
                {index + 1}. {boss.name}
              </div>
            );
          })}
        </div>
      )}
    </div>

    {/* Boss choices */}
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full">
      {selectableBosses.map(boss => {
        const accent =
          colorMap[boss.id] ?? "#818cf8";

        const selectedIndex =
          customRushBossIds.indexOf(boss.id);

        const selected =
          selectedIndex !== -1;

        return (
          <button
            key={boss.id}
            type="button"
            onClick={() =>
              toggleCustomRushBoss(boss.id)
            }
            className="relative rounded-xl p-4 text-left cursor-pointer transition-all duration-150"
            style={{
              background: selected
                ? `${accent}28`
                : "rgba(255,255,255,0.04)",

              border: selected
                ? `2px solid ${accent}`
                : "1px solid rgba(255,255,255,0.1)",

              boxShadow: selected
                ? `0 0 24px ${accent}44`
                : "none",
            }}
          >
            {/* Order number */}
            {selected && (
              <div
                className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center font-black text-black"
                style={{
                  background: accent,
                }}
              >
                {selectedIndex + 1}
              </div>
            )}

            <div className="text-3xl mb-2">
              {iconMap[boss.id]}
            </div>

            <div
              className="font-black text-sm"
              style={{
                color: accent,
              }}
            >
              {boss.name}
            </div>

            <div className="text-[10px] font-mono text-slate-500 mt-1">
              {boss.maxHp} HP
            </div>

            {selected && (
              <div
                className="text-xs font-mono mt-2"
                style={{
                  color: accent,
                }}
              >
                ✓ FIGHT #{selectedIndex + 1}
              </div>
            )}
          </button>
        );
      })}
    </div>

    {/* Buttons */}
    <div className="flex gap-4 mt-7 mb-10">

      <button
        onClick={() => setScreen("menu")}
        className="px-7 py-3 rounded-lg font-bold cursor-pointer"
        style={{
          background: "#334155",
          color: "#e2e8f0",
          border: "none",
        }}
      >
        ← BACK
      </button>

      <button
        onClick={() =>
          setCustomRushBossIds([])
        }
        disabled={
          customRushBossIds.length === 0
        }
        className="px-7 py-3 rounded-lg font-bold cursor-pointer"
        style={{
          background: "#7f1d1d",
          color: "#fecaca",
          border: "none",
          opacity:
            customRushBossIds.length === 0
              ? 0.4
              : 1,
        }}
      >
        CLEAR
      </button>

      <button
        onClick={startCustomBossRush}
        disabled={
          customRushBossIds.length === 0
        }
        className="px-8 py-3 rounded-lg font-black tracking-wider cursor-pointer"
        style={{
          background:
            customRushBossIds.length > 0
              ? "linear-gradient(90deg, #0d9488, #2563eb, #7c3aed)"
              : "#334155",

          color: "#ffffff",
          border: "none",

          boxShadow:
            customRushBossIds.length > 0
              ? "0 0 30px rgba(45,212,191,0.35)"
              : "none",

          opacity:
            customRushBossIds.length > 0
              ? 1
              : 0.5,
        }}
      >
        START CUSTOM RUSH
      </button>
    </div>
  </div>
)}

        {screen === "menu" && (
          <div className="flex w-full flex-col items-center">
            <BattleSummary result={lastBattle} />
            <section aria-label="Achievements" className="mb-4 w-full max-w-lg rounded-xl border border-purple-400/30 bg-slate-950/80 p-4">
              <h2 className="mb-3 text-center font-black tracking-wider text-purple-200">ACHIEVEMENTS</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {[
                  { name: "Boss Rush Master", detail: "Complete the full Boss Rush.", earned: runAchievements.rush },
                  { name: "30 Wins", detail: "Defeat 30 bosses in one Endless run.", earned: runAchievements.endless },
                  { name: "Arena Legend", detail: "Earn LEGEND OF THE ARENA (S+) by finishing the full Boss Rush with at least 80% HP.", earned: runAchievements.legend },
                  { name: "Flawless", detail: "Defeat any boss without taking damage.", earned: Object.values(mastery).some(clear => clear.flawless) },
                ].map(({ name, detail, earned }) => (
                  <li key={name} className="rounded-lg border border-white/10 p-3">
                    <div className={earned ? "font-bold text-amber-200" : "font-bold text-slate-300"}>{name}</div>
                    <p className="text-xs text-slate-400">{detail}</p>
                    <p className="mt-2 text-xs text-purple-200">{earned ? "✓ Unlocked" : "Locked"}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-center text-xs text-slate-400">Earn these in runs without cheats.</p>
            </section>
            <p className="mb-4 max-w-lg text-center text-xs text-slate-400">
              ★ Clean Clear: win without cheats · ◆ Flawless: win without taking damage.
              {masterySaved ? " Achievements save in this browser." : " Saving is unavailable; achievements last for this session."}
            </p>
          </div>
        )}

        {/* Boss Grid */}
        {screen === "menu" && (
          <>
            <h2 className="text-slate-300 font-mono text-sm tracking-widest mb-4 opacity-70">
              — SELECT A BOSS TO CHALLENGE —
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl w-full">
              {menuBosses.map((boss) => {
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
                        boxShadow: isHov
                          ? `0 0 24px ${accent}44, 0 0 60px ${accent}11`
                          : "none",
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
                      <p className="text-xs text-slate-400 leading-relaxed mb-3">{boss.lore}</p>
                      {mastery[boss.id] && (
                        <div className="mb-3 text-xs text-amber-200">
                          ★ Clean Clear {mastery[boss.id].flawless ? " · ◆ Flawless" : ""}
                          <div className="mt-1 text-slate-400">{mastery[boss.id].clears} clears · Best {formatBattleTime(mastery[boss.id].bestMs ?? 0)}</div>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-700">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(
                                100,
                                (boss.maxHp / 600) * 100
                              )}%`,
                              background: accent,
                            }}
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

        {screen === "menu" && (
          <>
            <style>{`
              @keyframes arceusSealGlow {
                0%, 100% {
                  filter: brightness(1);
                  box-shadow:
                    0 0 34px rgba(255,255,255,0.72),
                    0 0 80px rgba(250,204,21,0.72),
                    0 0 150px rgba(250,204,21,0.42);
                }
                50% {
                  filter: brightness(2.2);
                  box-shadow:
                    0 0 55px rgba(255,255,255,1),
                    0 0 130px rgba(250,204,21,1),
                    0 0 230px rgba(250,204,21,0.74);
                }
              }

              @keyframes arceusSealShake {
                0%   { transform: translate(0, 0) rotate(0deg); }
                15%  { transform: translate(-8px, 2px) rotate(-1deg); }
                30%  { transform: translate(8px, -2px) rotate(1deg); }
                45%  { transform: translate(-10px, 1px) rotate(-1.4deg); }
                60%  { transform: translate(10px, -1px) rotate(1.4deg); }
                75%  { transform: translate(-6px, 0) rotate(-0.8deg); }
                100% { transform: translate(0, 0) rotate(0deg); }
              }

              @keyframes arceusShardFly {
                0% {
                  opacity: 1;
                  transform:
                    translate(0, 0)
                    rotate(0deg)
                    scale(1);
                }
                100% {
                  opacity: 0;
                  transform:
                    translate(
                      var(--shard-x),
                      var(--shard-y)
                    )
                    rotate(var(--shard-r))
                    scale(0.35);
                }
              }
            `}</style>

            {!arceusSealShattered ? (
              <button
                type="button"
                onClick={
                  handleArceusSealClick
                }
                aria-label="Unknown sealed boss"
                style={{
                  position: "relative",
                  overflow: "visible",
                  width:
                    "min(760px, 94vw)",
                  minHeight: 150,
                  marginTop: 38,
                  marginBottom: 10,
                  padding:
                    "24px 28px",
                  borderRadius: 16,
                  border:
                    arceusSealClicks === 29 ||
                    arceusSealShattering
                      ? "3px solid #ffffff"
                      : arceusSealClicks > 20
                      ? "3px solid #52525b"
                      : "3px solid #111827",
                  background:
                    arceusSealClicks === 29
                      ? "radial-gradient(circle at 50% 50%, #ffffff 0%, #fef3c7 20%, #facc15 48%, #171717 88%)"
                      : "linear-gradient(180deg, #080808, #000000)",
                  color:
                    arceusSealClicks === 29
                      ? "#ffffff"
                      : "#71717a",
                  cursor:
                    arceusSealShattering
                      ? "default"
                      : "pointer",
                  fontFamily:
                    "monospace",
                  boxShadow:
                    arceusSealClicks === 29
                      ? undefined
                      : arceusSealClicks > 20
                      ? "0 0 24px rgba(255,255,255,0.10), inset 0 0 44px rgba(255,255,255,0.035)"
                      : "0 12px 34px rgba(0,0,0,0.72)",
                  animation:
                    arceusSealShattering
                      ? "arceusSealShake 0.12s linear infinite"
                      : arceusSealClicks === 29
                      ? "arceusSealGlow 0.55s ease-in-out infinite"
                      : "none",
                }}
              >
                {/* Cracks only begin AFTER click 20. */}
                {arceusSealClicks > 20 &&
                  arceusSealClicks < 30 &&
                  Array.from({
                    length:
                      Math.min(
                        8,
                        arceusSealClicks -
                          20
                      ),
                  }).map((_, i) => {
                    const crackData = [
                      {
                        left: "19%",
                        top: "13%",
                        width: 92,
                        rotate: 31,
                      },
                      {
                        left: "76%",
                        top: "20%",
                        width: 78,
                        rotate: 146,
                      },
                      {
                        left: "34%",
                        top: "63%",
                        width: 108,
                        rotate: 164,
                      },
                      {
                        left: "58%",
                        top: "42%",
                        width: 86,
                        rotate: 18,
                      },
                      {
                        left: "10%",
                        top: "68%",
                        width: 72,
                        rotate: 121,
                      },
                      {
                        left: "83%",
                        top: "65%",
                        width: 92,
                        rotate: 207,
                      },
                      {
                        left: "46%",
                        top: "14%",
                        width: 74,
                        rotate: 79,
                      },
                      {
                        left: "52%",
                        top: "76%",
                        width: 116,
                        rotate: 12,
                      },
                    ][i];

                    return (
                      <div
                        key={`arceus-crack-${i}`}
                        style={{
                          position:
                            "absolute",
                          left:
                            crackData.left,
                          top:
                            crackData.top,
                          width:
                            crackData.width,
                          height: 2,
                          transform:
                            `rotate(${crackData.rotate}deg)`,
                          transformOrigin:
                            "left center",
                          background:
                            arceusSealClicks === 29
                              ? "#ffffff"
                              : "#a1a1aa",
                          boxShadow:
                            arceusSealClicks === 29
                              ? "0 0 14px #ffffff, 0 0 25px #fde047"
                              : "0 0 7px rgba(255,255,255,0.28)",
                          opacity:
                            0.42 +
                            i * 0.06,
                          pointerEvents:
                            "none",
                        }}
                      >
                        <div
                          style={{
                            position:
                              "absolute",
                            left:
                              "42%",
                            top: -1,
                            width:
                              Math.max(
                                20,
                                crackData.width *
                                  0.42
                              ),
                            height: 2,
                            transform:
                              `rotate(${i % 2 === 0 ? 34 : -39}deg)`,
                            transformOrigin:
                              "left center",
                            background:
                              "inherit",
                            boxShadow:
                              "inherit",
                          }}
                        />
                      </div>
                    );
                  })}

                {/* Shards explode away on click 30. */}
                {arceusSealShattering &&
                  Array.from({
                    length: 14,
                  }).map((_, i) => {
                    const angle =
                      (i / 14) *
                      Math.PI *
                      2;

                    const distance =
                      120 +
                      (i % 4) *
                      38;

                    const shardX =
                      Math.cos(angle) *
                      distance;

                    const shardY =
                      Math.sin(angle) *
                      distance;

                    return (
                      <div
                        key={`arceus-shard-${i}`}
                        style={{
                          position:
                            "absolute",
                          left:
                            `${8 + ((i * 23) % 82)}%`,
                          top:
                            `${12 + ((i * 31) % 72)}%`,
                          width:
                            22 +
                            (i % 4) *
                              8,
                          height:
                            14 +
                            (i % 3) *
                              6,
                          clipPath:
                            "polygon(0 0, 100% 24%, 72% 100%, 16% 76%)",
                          background:
                            i % 3 === 0
                              ? "#ffffff"
                              : i % 3 === 1
                              ? "#fde047"
                              : "#27272a",
                          boxShadow:
                            "0 0 18px rgba(253,224,71,0.82)",
                          ["--shard-x" as string]:
                            `${shardX}px`,
                          ["--shard-y" as string]:
                            `${shardY}px`,
                          ["--shard-r" as string]:
                            `${180 + i * 39}deg`,
                          animation:
                            "arceusShardFly 0.68s ease-out forwards",
                          pointerEvents:
                            "none",
                        }}
                      />
                    );
                  })}

                <div
                  style={{
                    position:
                      "relative",
                    zIndex: 2,
                    fontSize:
                      arceusSealClicks ===
                      29
                        ? 58
                        : 48,
                    fontWeight: 1000,
                    letterSpacing:
                      "0.28em",
                    paddingLeft:
                      "0.28em",
                    textShadow:
                      arceusSealClicks ===
                      29
                        ? "0 0 18px #ffffff, 0 0 46px #fde047"
                        : "0 0 12px rgba(255,255,255,0.10)",
                  }}
                >
                  ???
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedBoss(
                    arceus
                  );
                  setScreen(
                    "fight"
                  );
                }}
                onMouseEnter={() =>
                  setHovered(
                    "arceus"
                  )
                }
                onMouseLeave={() =>
                  setHovered(
                    null
                  )
                }
                style={{
                  width:
                    "min(760px, 94vw)",
                  minHeight: 188,
                  marginTop: 38,
                  marginBottom: 10,
                  padding:
                    "25px 30px",
                  borderRadius: 17,
                  border:
                    `3px solid ${
                      hovered ===
                      "arceus"
                        ? "#ffffff"
                        : "#facc15"
                    }`,
                  background:
                    "radial-gradient(circle at 50% 18%, rgba(253,224,71,0.34), rgba(113,63,18,0.35) 40%, rgba(2,6,23,0.98) 100%)",
                  color: "#ffffff",
                  cursor: "pointer",
                  fontFamily:
                    "monospace",
                  textAlign:
                    "center",
                  boxShadow:
                    hovered === "arceus"
                      ? "0 0 50px rgba(253,224,71,0.66), 0 0 110px rgba(245,158,11,0.28), inset 0 0 44px rgba(253,224,71,0.16)"
                      : "0 0 28px rgba(250,204,21,0.30), inset 0 0 36px rgba(253,224,71,0.10)",
                  transform:
                    hovered === "arceus"
                      ? "scale(1.022) translateY(-2px)"
                      : "scale(1)",
                  transition:
                    "all 180ms ease",
                }}
              >
                <div
                  style={{
                    color: "#fde047",
                    fontSize: 11,
                    fontWeight: 1000,
                    letterSpacing:
                      "0.34em",
                    marginBottom: 10,
                  }}
                >
                  ★ TRUE FINAL BOSS ★
                </div>

                <div
                  aria-hidden="true"
                  style={{
                    color: "#fde047",
                    fontSize: 46,
                    lineHeight: 1,
                    marginBottom: 8,
                    textShadow:
                      "0 0 14px #ffffff, 0 0 30px rgba(253,224,71,0.95), 0 0 56px rgba(245,158,11,0.70)",
                  }}
                >
                  ★
                </div>

                <div
                  style={{
                    fontSize: 56,
                    lineHeight: 1,
                    color: "#facc15",
                    fontWeight: 1000,
                    letterSpacing:
                      "0.13em",
                    textShadow:
                      "0 0 22px rgba(253,224,71,0.88)",
                  }}
                >
                  ARCEUS
                </div>

                <div
                  style={{
                    marginTop: 9,
                    color: "#fff7cc",
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  God of Boss Rush Arena
                </div>

                <div
                  style={{
                    width: "min(610px, 92%)",
                    margin: "12px auto 0",
                    color: "#e7e5e4",
                    fontSize: 13,
                    lineHeight: 1.55,
                    fontWeight: 600,
                    opacity: 0.88,
                  }}
                >
                  {arceus.lore}
                </div>

                <div
                  style={{
                    marginTop: 13,
                    color: "#facc15",
                    fontSize: 12,
                    fontWeight: 900,
                  }}
                >
                  10000 HP • 4 PHASES
                </div>
              </button>
            )}
          </>
        )}

        {screen === "menu" && (
          <button
            type="button"
            onClick={() =>
              setScreen("cheats")
            }
            style={{
              width: "min(520px, 92vw)",
              marginTop: 0,
              marginBottom: 18,
              padding: "17px 24px",
              borderRadius: 14,
              border:
                `2px solid ${
                  isCheatModeActive(cheatSettings)
                    ? "#fde047"
                    : "rgba(248,113,113,0.7)"
                }`,
              background:
                isCheatModeActive(cheatSettings)
                  ? "linear-gradient(90deg, rgba(127,29,29,0.92), rgba(113,63,18,0.92))"
                  : "linear-gradient(90deg, rgba(69,10,10,0.92), rgba(88,28,135,0.84))",
              color: "#ffffff",
              boxShadow:
                isCheatModeActive(cheatSettings)
                  ? "0 0 30px rgba(250,204,21,0.24)"
                  : "0 0 24px rgba(239,68,68,0.18)",
              cursor: "pointer",
              fontFamily: "monospace",
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 1000,
                letterSpacing: "0.10em",
              }}
            >
              🛠 CHEATS
            </div>

            <div
              style={{
                marginTop: 5,
                fontSize: 11,
                color:
                  isCheatModeActive(cheatSettings)
                    ? "#fde047"
                    : "#fca5a5",
                fontWeight: 800,
              }}
            >
              {isCheatModeActive(cheatSettings)
                ? "CHEATS ACTIVE — CLICK TO EDIT"
                : "DAMAGE • SPEED • HP • FLYING • NO COOLDOWNS • GOD MODE"}
            </div>
          </button>
        )}

        {screen === "menu" && (
          <footer className="mt-10 pb-6 text-center text-xs text-slate-400">
            <a href="./about.html" className="underline underline-offset-4 transition-colors hover:text-purple-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-300">
              About &amp; Copyright
            </a>
            <p className="mt-2">© 2026 Cefwyn · Chipy Studios</p>
          </footer>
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
            <BattleSummary result={lastBattle} />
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
            <BattleSummary result={lastBattle} />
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

