export interface CheatSettings {
  damageMultiplier: number;
  speedMultiplier: number;
  healthMultiplier: number;
  flying: boolean;
  noCooldowns: boolean;
  godMode: boolean;
}

export const DEFAULT_CHEAT_SETTINGS: CheatSettings = {
  damageMultiplier: 1,
  speedMultiplier: 1,
  healthMultiplier: 1,
  flying: false,
  noCooldowns: false,
  godMode: false,
};

export function clampCheatMultiplier(
  value: number,
  min = 0.1,
  max = 100
): number {
  if (!Number.isFinite(value)) {
    return 1;
  }

  return Math.max(
    min,
    Math.min(
      max,
      value
    )
  );
}

export function normalizeCheatSettings(
  value:
    | Partial<CheatSettings>
    | null
    | undefined
): CheatSettings {
  return {
    damageMultiplier:
      clampCheatMultiplier(
        Number(
          value?.damageMultiplier ??
          1
        )
      ),

    speedMultiplier:
      clampCheatMultiplier(
        Number(
          value?.speedMultiplier ??
          1
        )
      ),

    healthMultiplier:
      clampCheatMultiplier(
        Number(
          value?.healthMultiplier ??
          1
        )
      ),

    flying:
      Boolean(
        value?.flying
      ),

    noCooldowns:
      Boolean(
        value?.noCooldowns
      ),

    godMode:
      Boolean(
        value?.godMode
      ),
  };
}

export function getCheatAdjustedMaxHp(
  settings: CheatSettings,
  baseMaxHp: number
): number {
  return Math.max(
    1,
    Math.round(
      baseMaxHp *
      settings.healthMultiplier
    )
  );
}

export function isCheatModeActive(
  settings: CheatSettings
): boolean {
  return (
    settings.damageMultiplier !== 1 ||
    settings.speedMultiplier !== 1 ||
    settings.healthMultiplier !== 1 ||
    settings.flying ||
    settings.noCooldowns ||
    settings.godMode
  );
}
