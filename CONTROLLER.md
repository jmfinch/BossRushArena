# Controller support

Browser controls (keyboard, mouse, and touch) are the default. Use the **Controls** selector at the top right to choose **Game controller (Xbox)**, or press the controller's **View** button to switch modes. The choice is saved locally when browser storage is available. Keyboard and mouse still work in Controller mode; prompts follow the input you use.

Connect the controller, open the game in a focused browser tab, and press a button. Browsers may hide controllers until their first button press. Standard Gamepad API controllers are supported, including Xbox-compatible GameSir T4n Lite USB controllers. Known Xbox / XInput / GameSir devices with an empty browser mapping are accepted too; arbitrary joystick layouts are not guessed.

| Xbox control | Action |
| --- | --- |
| Left stick / D-pad | Analog movement / full-speed digital movement |
| Right stick | Aim hand cannon, bow, staff, and special spear throws |
| A | Jump / menu selection |
| X or RT | Normal attack (hold to repeat) |
| Y or LT | Weapon ability (once per press) |
| B | Dodge / back or resume in menus |
| LB / RB | Previous / next weapon during a fight |
| Menu / Start | Pause / resume; start from title |
| X while paused | Restart the current fight |
| View | Switch Browser / Controller mode |
| Menu Up / Down | Select control, with scroll and focus highlight |
| Menu Left / Right | Adjust selected slider, number, or dropdown; otherwise navigate |

Dodge grants a short burst of horizontal movement and invulnerability, with a one-second cooldown. Keyboard players can also use Shift to dodge and Q / E to cycle weapons. Weapon swaps preserve attack/ability cooldowns and bow ammunition. Restarting remounts the current fight; it does not restart an entire Boss Rush or Endless run. The initial weapon selected from the menu is used for each new fight.

The engine polls `navigator.getGamepads()` before its pause and cinematic branches. Input is cleared when the page loses focus, disconnection pauses a controller-driven fight, and reconnecting works without refreshing. Start, dodge, jump, weapon changes, confirm, and back use button edges. Sticks have a radial dead zone and proportional movement. Touch controls remain available.

## Testing

1. Pull the latest `main` branch and install workspace dependencies with `pnpm install` from the repository root.
2. Start the app from `artifacts/boss-battle` with `PORT=5173` and `BASE_PATH=/` set in your shell, then run `pnpm run dev`.
3. Open the localhost URL, press View to choose Controller mode, and use A to skip the intro and select Play.
4. Navigate to Training Room with the D-pad; try partial stick movement, RS aiming, A/X/Y/B, both triggers, and LB/RB.
5. Hold Menu to verify it pauses once; release and press it again to resume. Pause and press X to restart, or use the menu to exit.
6. Disconnect during a fight, reconnect, and press Menu to resume. Check keyboard, touch, and mode switching too.
7. Test skins, cheats, upgrades, Boss Rush selection, and result screens with the controller. Sliders and dropdowns use Left / Right. Keyboard key rebinding still requires a keyboard.

Run the app's `pnpm run typecheck` and `pnpm run build` with the same environment variables. Pure input and aiming regressions are covered by `artifacts/boss-battle/src/game/controllerInput.test.ts` (Node test runner with a TypeScript loader, e.g. `tsx --test`). Browser integration was also exercised with a simulated GameSir/Xbox pad; physical controller verification remains necessary.
