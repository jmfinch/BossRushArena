import { setControlMode, useControlStatus } from "./controller";

export default function ControlSettings() {
  const status = useControlStatus();
  return <aside data-control-settings aria-label="Input controls" style={{ position: "fixed", zIndex: 100010, top: 6, right: 6, maxWidth: "min(94vw, 430px)", padding: "6px 10px", borderRadius: 8, background: "rgba(5,8,22,.92)", color: "#e0e7ff", font: "12px monospace", border: "1px solid #6366f1" }}>
    <label>Controls: <select aria-label="Control mode" value={status.mode} onChange={event => setControlMode(event.target.value as "browser" | "controller")} style={{ background: "#172033", color: "white", padding: 4 }}>
      <option value="browser">Browser (keyboard / mouse / touch)</option>
      <option value="controller">Game controller (Xbox)</option>
    </select></label>
    <div role="status" style={{ marginTop: 4, fontSize: 10 }}>
      {status.connected ? "Xbox-style controller detected" : "Connect controller and press a button"} · View switches mode
    </div>
    {status.mode === "controller" && <details style={{ marginTop: 4 }}>
      <summary tabIndex={0} role="button">Xbox controls</summary>
      <p style={{ maxWidth: 350, lineHeight: 1.6 }}>LS / D-pad: Move · RS: Aim ranged weapons · A: Jump / Select · X / RT: Attack · Y / LT: Ability · B: Dodge / Back · LB / RB: Weapon · Menu: Pause / Resume · X in pause: Restart fight. In menus: Up / Down selects, Left / Right adjusts values. Keyboard and mouse still work.</p>
    </details>}
  </aside>;
}
