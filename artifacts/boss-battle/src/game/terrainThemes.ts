import type { BossDefinition } from "./types";
export type TerrainTheme = { ground: string; deep: string; platform: string; edge: string; material: string };
const theme = (ground: string, deep: string, platform: string, edge: string, material: string): TerrainTheme =>
  ({ ground, deep, platform, edge, material });
const themes: Record<string, TerrainTheme> = {
  forest: theme("#45321b", "#171d10", "#66502b", "#7cb342", "roots"),
  desert: theme("#b77924", "#593516", "#c99748", "#fcd477", "sand"),
  swamp: theme("#34452a", "#101f18", "#4b5634", "#a3c963", "roots"),
  witch_tower_top: theme("#40334a", "#171321", "#59495c", "#a3e635", "stone"),
  hive: theme("#8f5312", "#39220b", "#bd801e", "#facc15", "honey"),
  corrupt_server: theme("#163441", "#07141f", "#234a5a", "#22d3ee", "metal"),
  volcano: theme("#482c28", "#1c1418", "#5c3730", "#fb6b24", "lava"),
  hell: theme("#44242a", "#1f1018", "#6b3338", "#ef4444", "lava"),
  hell_gate: theme("#48302b", "#1a1014", "#66504a", "#f97316", "lava"),
  hell_throne: theme("#44202c", "#170d18", "#68263a", "#dc4040", "stone"),
  blizzard_peak: theme("#b1cbd6", "#31455e", "#7099b8", "#e0f7ff", "snow"),
  crystal_cavern: theme("#293e5c", "#111b32", "#416382", "#7dd3fc", "crystal"),
  sky: theme("#8797b3", "#3a4b69", "#c2ccdc", "#f1f5f9", "cloud"),
  sky_palace_gate: theme("#617188", "#273249", "#96a7bd", "#facc15", "cloud"),
  sky_palace_interior: theme("#59627b", "#202b44", "#9aacc0", "#7dd3fc", "stone"),
  sky_palace_top: theme("#617c94", "#293a5a", "#a0bfd0", "#bae6fd", "cloud"),
  astral_halo: theme("#343052", "#121226", "#5b5178", "#c4b5fd", "arcane"),
  obliterator_temple: theme("#3d4538", "#181f1b", "#626d54", "#a3e635", "metal"),
  maledictus_hall: theme("#2c3e3a", "#101b1c", "#4b615a", "#34d399", "stone"),
  chaos: theme("#442744", "#190f25", "#672f62", "#f472b6", "arcane"),
  ocean: theme("#134e62", "#082f49", "#26738a", "#67e8f9", "crystal"),
  void: theme("#24183c", "#0d0817", "#4c2878", "#a78bfa", "arcane"),
  arceus_heaven: theme("#a58d50", "#433d35", "#e9d9a7", "#fef08a", "cloud"),
};
export function getTerrainTheme(boss?: BossDefinition): TerrainTheme {
  if (boss?.arena && themes[boss.arena]) return themes[boss.arena];
  if (boss?.id === "dragon_tyrant") return themes.volcano;
  if (boss?.id === "shadow_golem") return themes.void;
  if (boss?.id === "malachar") return themes.hell_throne;
  if (boss?.id === "seraphel") return themes.sky_palace_top;
  if (boss?.id === "arachnia") return themes.forest;
  if (boss?.id === "eclipse_specter") return themes.astral_halo;
  return theme("#30263e", "#100d1c", boss?.phases[0]?.color ?? "#5b4676", boss?.phases[0]?.glowColor ?? "#a78bfa", "arcane");
}
