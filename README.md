# Boss Rush Arena

A browser game built with React, TypeScript, and Vite. The game application lives in `artifacts/boss-battle` within a pnpm workspace.

## Project layout

| Location | Purpose |
| --- | --- |
| `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` | Workspace configuration and dependency lockfile |
| `artifacts/boss-battle` | Game application and Vite configuration |
| `artifacts/boss-battle/src/App.tsx` | Application interface and game flow |
| `artifacts/boss-battle/src/game` | Game engine, bosses, rendering, audio, and gameplay types |
| `artifacts/api-server` | API server workspace |
| `lib` | Shared workspace packages |

## Run locally on Windows

Install Node.js and pnpm, then open the repository root in VS Code—the folder containing `pnpm-workspace.yaml`.

In the VS Code PowerShell terminal, install dependencies from that root:

```powershell
pnpm install
```

Start the game:

```powershell
cd artifacts/boss-battle
$env:PORT = "5173"
$env:BASE_PATH = "/"
pnpm run dev
```

Open http://localhost:5173. Keep the terminal running; press Ctrl+C to stop the server.

The current Vite configuration requires both `PORT` and `BASE_PATH`. Set them again when using a new terminal session. If pnpm requests build approval for esbuild, run `pnpm approve-builds`, select esbuild, and confirm before retrying.

## Check and build

From `artifacts/boss-battle`:

```powershell
pnpm run typecheck
$env:PORT = "5173"
$env:BASE_PATH = "/"
pnpm run build
```

The production build is written to `artifacts/boss-battle/dist/public`.

## Keep local and GitHub changes in sync

GitHub stores the shared source and commit history. Changes made through ChatGPT to this repository reach your computer after you pull them; they do not automatically replace local files or ChatGPT Project attachments.

- Before local work, pull the latest commits with VS Code **Source Control → … → Pull** or `git pull`.
- After local edits, review the changes, commit them, and push using **Sync Changes**.
- Commit or stash unfinished local edits before pulling changes that touch the same files.
- Use a separate branch for larger changes so they can be reviewed before merging into `main`.

Use pnpm for this workspace and keep `pnpm-lock.yaml` committed. Dependency installation belongs at the repository root; the game development commands above run inside `artifacts/boss-battle`.
