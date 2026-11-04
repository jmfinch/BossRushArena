import React from "react";
import { WEAPONS } from "./weapons";
import { formatBattleTime } from "./battleProgress";
import type { BattleResult } from "./battleProgress";
export default function BattleSummary({ result }: { result: BattleResult | null }) {
  if (!result) return null;
  return <section aria-label="Latest battle results" className="my-4 w-full max-w-lg rounded-xl border border-purple-400/30 bg-slate-950/80 p-4 text-center text-slate-200">
    <h3 className="font-black text-purple-200">{result.won ? "VICTORY STATS" : "BATTLE STATS"} · {result.bossName}</h3>
    <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
      <div><dt className="text-xs text-slate-400">Fight time</dt><dd>{formatBattleTime(result.elapsedMs)}</dd></div>
      <div><dt className="text-xs text-slate-400">Damage taken</dt><dd>{Math.round(result.damageTaken)}</dd></div>
      <div><dt className="text-xs text-slate-400">Weapon</dt><dd>{WEAPONS[result.weapon].name}</dd></div>
    </dl>
    <p className="mt-3 text-xs text-amber-200">{result.assisted ? "Cheats active — achievements and personal bests not awarded." : result.won ? (result.damageTaken === 0 ? "★ Clean Clear · ◆ Flawless Clear" : "★ Clean Clear") : "Try again to earn an achievement."}</p>
    <p className="mt-2 text-[11px] text-slate-400">Fight time excludes pauses, entrances, transformations, and victory animations.</p>
  </section>;
}
