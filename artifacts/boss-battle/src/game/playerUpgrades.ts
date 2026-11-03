export type PlayerUpgradeId =
  | "power_core"
  | "ability_surge"
  | "rapid_fire"
  | "quick_charge"
  | "fleet_footed"
  | "spring_step"
  | "vital_core"
  | "regenerator"
  | "battle_mend";

export interface PlayerUpgradeState {
  normalDamageBonus: number;
  abilityDamageBonus: number;
  shootCooldownMultiplier: number;
  abilityCooldownMultiplier: number;
  moveSpeedMultiplier: number;
  jumpMultiplier: number;
  maxHpBonus: number;
  regenBonus: number;
  stacks: Partial<Record<PlayerUpgradeId, number>>;
}

export interface PlayerUpgradeDefinition {
  id: PlayerUpgradeId;
  name: string;
  icon: string;
  description: string;
  maxStacks: number;
  accent: string;
  immediateHeal?: number;
}

export const DEFAULT_PLAYER_UPGRADES: PlayerUpgradeState = {
  normalDamageBonus: 0,
  abilityDamageBonus: 0,
  shootCooldownMultiplier: 1,
  abilityCooldownMultiplier: 1,
  moveSpeedMultiplier: 1,
  jumpMultiplier: 1,
  maxHpBonus: 0,
  regenBonus: 0,
  stacks: {},
};

export const PLAYER_UPGRADE_DEFINITIONS: PlayerUpgradeDefinition[] = [
  {
    id: "power_core",
    name: "Power Core",
    icon: "💥",
    description: "+2 damage to every normal Z attack.",
    maxStacks: 8,
    accent: "#fbbf24",
  },
  {
    id: "ability_surge",
    name: "Ability Surge",
    icon: "⚡",
    description: "+10 damage to your X ability.",
    maxStacks: 6,
    accent: "#c084fc",
  },
  {
    id: "rapid_fire",
    name: "Rapid Fire",
    icon: "🔥",
    description: "Normal attacks recharge 10% faster.",
    maxStacks: 6,
    accent: "#fb923c",
  },
  {
    id: "quick_charge",
    name: "Quick Charge",
    icon: "⏱️",
    description: "Your X ability cooldown is 12% shorter.",
    maxStacks: 6,
    accent: "#22d3ee",
  },
  {
    id: "fleet_footed",
    name: "Fleet Footed",
    icon: "💨",
    description: "+8% movement speed.",
    maxStacks: 6,
    accent: "#34d399",
  },
  {
    id: "spring_step",
    name: "Spring Step",
    icon: "⬆️",
    description: "+10% jump strength.",
    maxStacks: 5,
    accent: "#60a5fa",
  },
  {
    id: "vital_core",
    name: "Vital Core",
    icon: "❤️",
    description: "+20 maximum HP and immediately heal 20 HP.",
    maxStacks: 8,
    accent: "#f87171",
    immediateHeal: 20,
  },
  {
    id: "regenerator",
    name: "Regenerator",
    icon: "✨",
    description: "+1 additional HP regenerated each second.",
    maxStacks: 5,
    accent: "#4ade80",
  },
  {
    id: "battle_mend",
    name: "Battle Mend",
    icon: "🩹",
    description: "Immediately recover 35 HP before the next boss.",
    maxStacks: 999,
    accent: "#fda4af",
    immediateHeal: 35,
  },
];

export function getUpgradeStackCount(
  state: PlayerUpgradeState,
  id: PlayerUpgradeId
): number {
  return state.stacks[id] ?? 0;
}

export function getPlayerMaxHp(
  state: PlayerUpgradeState,
  baseMaxHp: number
): number {
  return baseMaxHp + state.maxHpBonus;
}

export function applyPlayerUpgrade(
  state: PlayerUpgradeState,
  id: PlayerUpgradeId
): PlayerUpgradeState {
  const definition =
    PLAYER_UPGRADE_DEFINITIONS.find(
      upgrade => upgrade.id === id
    );

  if (!definition) {
    return state;
  }

  const currentStacks =
    getUpgradeStackCount(
      state,
      id
    );

  if (
    id !== "battle_mend" &&
    currentStacks >=
      definition.maxStacks
  ) {
    return state;
  }

  const next: PlayerUpgradeState = {
    ...state,
    stacks: {
      ...state.stacks,
      [id]:
        currentStacks + 1,
    },
  };

  switch (id) {
    case "power_core":
      next.normalDamageBonus += 2;
      break;

    case "ability_surge":
      next.abilityDamageBonus += 10;
      break;

    case "rapid_fire":
      next.shootCooldownMultiplier *= 0.9;
      break;

    case "quick_charge":
      next.abilityCooldownMultiplier *= 0.88;
      break;

    case "fleet_footed":
      next.moveSpeedMultiplier += 0.08;
      break;

    case "spring_step":
      next.jumpMultiplier += 0.10;
      break;

    case "vital_core":
      next.maxHpBonus += 20;
      break;

    case "regenerator":
      next.regenBonus += 1;
      break;

    case "battle_mend":
      // Healing is applied by App because it changes the persistent
      // Boss Rush HP value rather than a combat stat.
      break;
  }

  return next;
}

export function getRandomUpgradeChoices(
  state: PlayerUpgradeState,
  count = 3
): PlayerUpgradeDefinition[] {
  const available =
    PLAYER_UPGRADE_DEFINITIONS.filter(
      upgrade =>
        upgrade.id === "battle_mend" ||
        getUpgradeStackCount(
          state,
          upgrade.id
        ) <
          upgrade.maxStacks
    );

  const shuffled =
    [...available];

  for (
    let i =
      shuffled.length - 1;
    i > 0;
    i--
  ) {
    const j =
      Math.floor(
        Math.random() *
        (i + 1)
      );

    [
      shuffled[i],
      shuffled[j],
    ] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled.slice(
    0,
    Math.min(
      count,
      shuffled.length
    )
  );
}
