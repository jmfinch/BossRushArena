import { useEffect, useRef, useState } from "react";

export type ControllerInput = { left: boolean; right: boolean; up: boolean; down: boolean; jump: boolean; shoot: boolean; ability: boolean };
export const emptyControllerInput = (): ControllerInput => ({ left: false, right: false, up: false, down: false, jump: false, shoot: false, ability: false });

// Standard Gamepad API layout: Xbox / PlayStation / compatible controllers.
export function readController(pad: Gamepad): ControllerInput {
  const pressed = (index: number) => !!pad.buttons[index]?.pressed;
  const x = pad.axes[0] || 0;
  const y = pad.axes[1] || 0;
  const jump = pressed(0);
  return {
    left: x < -0.25 || pressed(14),
    right: x > 0.25 || pressed(15),
    up: y < -0.25 || pressed(12) || jump,
    down: y > 0.25 || pressed(13),
    jump,
    shoot: pressed(2) || pressed(7),
    ability: pressed(3) || pressed(5),
  };
}

function pads(): Gamepad[] {
  try {
    return Array.from(navigator.getGamepads?.() ?? []).filter(
      (pad): pad is Gamepad => !!pad && pad.connected && pad.mapping === "standard",
    );
  } catch {
    return [];
  }
}

export function useBattleController(onPause: () => void, onDisconnect: () => void) {
  const input = useRef(emptyControllerInput());
  const callbacks = useRef({ onPause, onDisconnect });
  callbacks.current = { onPause, onDisconnect };
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    let frame = 0;
    let previousStart = true;
    let hadPad = false;
    let activeIndex: number | null = null;
    function poll() {
      const available = pads();
      const pad = available.find(item => item.index === activeIndex) ?? available[0];
      const hasPad = !!pad;
      if (hasPad !== hadPad) {
        setConnected(hasPad);
        if (hadPad && !hasPad) callbacks.current.onDisconnect();
        previousStart = true; // Do not carry Start across screens or connections.
      }
      hadPad = hasPad;
      activeIndex = pad?.index ?? null;
      input.current = pad && !document.hidden && document.hasFocus()
        ? readController(pad) : emptyControllerInput();
      const start = !!pad?.buttons[9]?.pressed;
      if (!document.hidden && document.hasFocus() && start && !previousStart) callbacks.current.onPause();
      previousStart = start;
      frame = requestAnimationFrame(poll);
    }
    frame = requestAnimationFrame(poll);
    const clear = () => { input.current = emptyControllerInput(); };
    window.addEventListener("blur", clear);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, []);
  return { input, connected };
}

// Menus use real focus and click events, preserving keyboard and touch support.
export function useControllerMenus() {
  useEffect(() => {
    let frame = 0;
    let previousConfirm = true;
    let previousDirection = 0;
    let nextMove = 0;
    function poll(now: number) {
      const pad = pads()[0];
      const confirm = !!pad?.buttons[0]?.pressed;
      const battle = document.querySelector("[data-controller-battle]");
      const scope = document.querySelector("[data-controller-menu]") ?? document;
      const enabled = !document.hidden && document.hasFocus() && (!battle || scope !== document);
      if (pad && enabled) {
        const x = pad.axes[0] || 0;
        const y = pad.axes[1] || 0;
        const direction = pad.buttons[13]?.pressed || pad.buttons[15]?.pressed || y > 0.5 || x > 0.5
          ? 1 : pad.buttons[12]?.pressed || pad.buttons[14]?.pressed || y < -0.5 || x < -0.5 ? -1 : 0;
        const controls = Array.from(scope.querySelectorAll<HTMLElement>(
          "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled)",
        )).filter(element => element.getClientRects().length > 0 && !element.closest("[inert], [aria-hidden='true']"));
        const current = controls.indexOf(document.activeElement as HTMLElement);
        if (direction && (direction !== previousDirection || now >= nextMove) && controls.length) {
          const index = current < 0 ? (direction > 0 ? 0 : controls.length - 1)
            : (current + direction + controls.length) % controls.length;
          document.body.classList.add("controller-navigation");
          controls[index].focus({ preventScroll: true });
          controls[index].scrollIntoView({ block: "nearest", inline: "nearest" });
          nextMove = now + (direction !== previousDirection ? 350 : 150);
        }
        if (confirm && !previousConfirm && controls.length) {
          const target = controls[current < 0 ? 0 : current];
          document.body.classList.add("controller-navigation");
          target.focus({ preventScroll: true });
          if (target instanceof HTMLSelectElement) {
            target.selectedIndex = (target.selectedIndex + 1) % target.options.length;
            target.dispatchEvent(new Event("change", { bubbles: true }));
          } else if (target instanceof HTMLInputElement && target.type === "range") {
            const step = Number(target.step) || 1;
            const min = Number(target.min) || 0;
            const max = Number(target.max) || 100;
            const value = Number(target.value) + step;
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(target, String(value > max ? min : value));
            target.dispatchEvent(new Event("input", { bubbles: true }));
            target.dispatchEvent(new Event("change", { bubbles: true }));
          } else target.click();
        }
        previousDirection = direction;
      } else previousDirection = 0;
      previousConfirm = confirm;
      frame = requestAnimationFrame(poll);
    }
    frame = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(frame);
  }, []);
}
