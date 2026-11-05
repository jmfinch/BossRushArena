import { useEffect, useRef, useSyncExternalStore } from "react";
import { compatiblePad, emptyControllerInput, readController, rising } from "./controllerInput";
import type { ControlMode, ControllerInput } from "./controllerInput";
export { emptyControllerInput, readController } from "./controllerInput";

const MODE_KEY = "boss-rush-control-mode-v1";
function savedMode(): ControlMode {
  try { return localStorage.getItem(MODE_KEY) === "controller" ? "controller" : "browser"; }
  catch { return "browser"; }
}
let status = { mode: savedMode(), connected: false, name: "", active: "browser" as ControlMode };
const listeners = new Set<() => void>();
function publish(next: Partial<typeof status>) {
  if (Object.entries(next).every(([key, value]) => status[key as keyof typeof status] === value)) return;
  status = { ...status, ...next };
  listeners.forEach(listener => listener());
}
export function setControlMode(mode: ControlMode) {
  try { localStorage.setItem(MODE_KEY, mode); } catch { /* Session mode still works. */ }
  publish({ mode, active: mode });
  document.body.classList.toggle("controller-navigation", mode === "controller");
}
export function useControlStatus() {
  return useSyncExternalStore(callback => { listeners.add(callback); return () => { listeners.delete(callback); }; }, () => status);
}
let selectedIndex: number | null = null;
let previousToggle = true;
let lastPoll = -1;
let latest = emptyControllerInput();
let previousActivity = "";
export function pollController(now: number): ControllerInput {
  if (now === lastPoll) return latest;
  lastPoll = now;
  let available: Gamepad[] = [];
  try { available = Array.from(navigator.getGamepads?.() ?? []).filter(compatiblePad); } catch { /* Browser policy may block the API. */ }
  // Prefer the controller being used, rather than an idle virtual controller in slot zero.
  const used = available.find(pad => pad.buttons.some(button => button.pressed) || pad.axes.some(axis => Math.abs(axis) > 0.3));
  const pad = used ?? available.find(item => item.index === selectedIndex) ?? available[0];
  const changed = selectedIndex !== (pad?.index ?? null);
  selectedIndex = pad?.index ?? null;
  publish({ connected: !!pad, name: pad?.id ?? "" });
  const raw = pad ? readController(pad) : emptyControllerInput();
  const focused = !document.hidden && document.hasFocus();
  if (changed || !focused) previousToggle = raw.toggleMode;
  if (focused && rising(raw.toggleMode, previousToggle)) setControlMode(status.mode === "browser" ? "controller" : "browser");
  previousToggle = raw.toggleMode;
  const activity = JSON.stringify(raw);
  if (focused && status.mode === "controller" && activity !== previousActivity &&
      (Object.values(raw).some(value => value === true) || Math.abs(raw.moveX) + Math.abs(raw.moveY) + Math.abs(raw.aimX) + Math.abs(raw.aimY) > 0)) {
    publish({ active: "controller" });
    document.body.classList.add("controller-navigation");
  }
  previousActivity = activity;
  latest = focused && status.mode === "controller" ? raw : emptyControllerInput();
  return latest;
}

// Called by the engine before its pause/cinematic branches, so Start can always resume.
export function useBattleController(onPause: () => void, onDisconnect: () => void) {
  const input = useRef(emptyControllerInput());
  const previous = useRef(emptyControllerInput());
  const wasConnected = useRef(false);
  const primed = useRef(false);
  const callbacks = useRef({ onPause, onDisconnect });
  callbacks.current = { onPause, onDisconnect };
  const controlStatus = useControlStatus();
  const connected = controlStatus.connected && controlStatus.mode === "controller" && controlStatus.active === "controller";
  const poll = (now: number) => {
    const raw = pollController(now);
    if (wasConnected.current && !status.connected && status.mode === "controller") callbacks.current.onDisconnect();
    if (!primed.current || (!wasConnected.current && status.connected) || document.hidden || !document.hasFocus()) {
      previous.current = raw;
      primed.current = true;
    }
    wasConnected.current = status.connected;
    input.current = { ...raw,
      jump: rising(raw.jump, previous.current.jump), dodge: rising(raw.dodge, previous.current.dodge),
      nextWeapon: rising(raw.nextWeapon, previous.current.nextWeapon), previousWeapon: rising(raw.previousWeapon, previous.current.previousWeapon),
    };
    // A jumps once per press. Up on the stick remains available for swimming.
    input.current.up = raw.moveY < 0 || input.current.jump;
    if (rising(raw.pause, previous.current.pause)) callbacks.current.onPause();
    previous.current = raw;
  };
  return { input, connected, poll };
}

function visibleControls(scope: ParentNode): HTMLElement[] {
  return Array.from(scope.querySelectorAll<HTMLElement>(
    "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [role='button'][tabindex]",
  )).filter(element => element.getClientRects().length > 0 &&
    !element.closest("[inert], [aria-hidden='true'], [data-control-settings]") && getComputedStyle(element).visibility !== "hidden");
}
function focus(element: HTMLElement) {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function adjust(element: HTMLElement, direction: number) {
  if (element instanceof HTMLSelectElement) {
    const options = Array.from(element.options).filter(option => !option.disabled);
    const index = options.findIndex(option => option.value === element.value);
    const option = options[(index + direction + options.length) % options.length];
    if (option) { element.value = option.value; element.dispatchEvent(new Event("change", { bubbles: true })); }
    return true;
  }
  if (element instanceof HTMLInputElement && (element.type === "range" || element.type === "number")) {
    const step = Number(element.step) || 1;
    const min = element.min === "" ? 0 : Number(element.min);
    const max = element.max === "" ? 100 : Number(element.max);
    const value = Math.min(max, Math.max(min, Number(element.value) + direction * step));
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(element, String(value));
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }
  return false;
}
export function useControllerMenus() {
  useEffect(() => {
    let frame = 0, previous = emptyControllerInput(), nextMove = 0, lastDirection = 0;
    let first = true, lastScope: ParentNode | null = null;
    const browserActivity = () => { publish({ active: "browser" }); document.body.classList.remove("controller-navigation"); };
    const clearFocus = () => { previous = emptyControllerInput(); first = true; };
    function poll(now: number) {
      const raw = pollController(now);
      const battle = document.querySelector("[data-controller-battle]");
      const menus = document.querySelectorAll("[data-controller-menu], [role='dialog'][aria-modal='true']");
      const scope: ParentNode = menus.length ? menus[menus.length - 1] : document;
      if (first || scope !== lastScope) { previous = raw; first = false; lastScope = scope; }
      const enabled = status.mode === "controller" && !document.hidden && document.hasFocus() && (!battle || scope !== document);
      if (enabled) {
        const controls = visibleControls(scope);
        let current = controls.indexOf(document.activeElement as HTMLElement);
        const vertical = Math.abs(raw.moveY) > 0.5 ? Math.sign(raw.moveY) : 0;
        const horizontal = Math.abs(raw.moveX) > 0.5 ? Math.sign(raw.moveX) : 0;
        const direction = vertical || horizontal;
        if (controls.length && current < 0 && status.active === "controller") { focus(controls[0]); current = 0; }
        if (direction && (direction !== lastDirection || now >= nextMove) && controls.length) {
          if (!horizontal || vertical || !adjust(controls[Math.max(0, current)], horizontal)) {
            focus(controls[(current + direction + controls.length) % controls.length]);
          }
          nextMove = now + (direction === lastDirection ? 140 : 350);
        }
        const target = controls.find(element => element === document.activeElement) ?? controls[0];
        if (target && rising(raw.confirm, previous.confirm)) {
          if (target instanceof HTMLSelectElement) adjust(target, 1);
          else target.click();
        }
        if (rising(raw.back, previous.back)) {
          const back = controls.find(element => /back|cancel|close|resume|exit to menu/i.test((element.textContent ?? "") + " " + (element.getAttribute("aria-label") ?? "")));
          back?.click();
        }
        if (!battle && rising(raw.pause, previous.pause)) {
          controls.find(element => /^(play|start|try again|restart)/i.test(element.textContent?.trim() ?? ""))?.click();
        }
        if (rising(raw.restart, previous.restart)) {
          controls.find(element => /restart|try again/i.test(element.textContent ?? ""))?.click();
        }
        lastDirection = direction;
      } else lastDirection = 0;
      previous = raw;
      frame = requestAnimationFrame(poll);
    }
    frame = requestAnimationFrame(poll);
    window.addEventListener("keydown", browserActivity);
    window.addEventListener("pointerdown", browserActivity);
    window.addEventListener("blur", clearFocus);
    window.addEventListener("gamepadconnected", clearFocus);
    window.addEventListener("gamepaddisconnected", clearFocus);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", browserActivity);
      window.removeEventListener("pointerdown", browserActivity);
      window.removeEventListener("blur", clearFocus);
      window.removeEventListener("gamepadconnected", clearFocus);
      window.removeEventListener("gamepaddisconnected", clearFocus);
    };
  }, []);
}
