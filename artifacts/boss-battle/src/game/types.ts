export type GameScreen = "menu" | "select" | "fight" | "bossrush" | "victory" | "gameover";
export type WeaponType = "sword" | "hand_cannon" | "daggers" | "greatsword" | "spear" | "bow" | "staff";

export type PlayerSkin =
  | "default"
  | "red"
  | "blue"
  | "green"
  | "yellow"
  | "magenta"
  | "cool"
  | "engineer"
  | "bronze"
  | "silver"
  | "gold";

export interface Vec2 { x: number; y: number; }

export interface Rect { x: number; y: number; w: number; h: number; }

export interface Projectile {
  id: number;
  pos: Vec2;
  vel: Vec2;
  radius: number;
  damage: number;
  color: string;
  fromBoss: boolean;
  life: number; // frames until despawn
  type?:
    | "normal"
    | "wave"
    | "laser"
    | "fire"
    | "ice"
    | "poison"
    | "sand"
    | "web"
    | "debris"
    | "slash"
    | "great_slash"
    | "big_orb"
    | "maledictus_blade"
    | "arrow"
    | "spear"
    | "magic";
  // Minion support: projectiles with minionHp act as enemies with their own HP
  minionHp?: number;
  minionMaxHp?: number;
  // Bomb support: when player bullet hits this, deal damage directly to boss
  isBomb?: boolean;
  bombDamage?: number;
}

export interface StatusEffect {
  type: "burn" | "freeze" | "poison";
  duration: number;
  damagePerFrame?: number;
}

export interface Player {
  pos: Vec2;
  vel: Vec2;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  onGround: boolean;
  iframes: number; // invincibility frames after hit
  shootCooldown: number;
  status: StatusEffect | null;
  facing: number; // 1 = right, -1 = left
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface BossAttack {
  name: string;
  duration: number; // frames
  cooldown: number; // frames between uses
  lastUsed: number;
  execute: (boss: BossState, player: Player, projectiles: Projectile[], frame: number) => void;
  tick?: (boss: BossState, player: Player, projectiles: Projectile[], frame: number) => void;
}

export interface BossPhase {
  hpThreshold: number; // 0–1 fraction of maxHp
  attacks: BossAttack[];
  speed: number;
  color: string;
  glowColor: string;
}

export interface BossDefinition {
  id: string;
  name: string;
  subtitle: string;
  lore: string;
  introText?: string;
  maxHp: number;
  w: number;
  h: number;
  phases: BossPhase[];
  bgGradient: [string, string];
  drawBoss: (ctx: CanvasRenderingContext2D, boss: BossState, frame: number) => void;
  // Optional special arena type
  arena?:
    | "standard"
    | "forest"
    | "ocean"
    | "sky"
    | "hell"
    | "void"
    | "desert"
    | "swamp"
    | "witch_tower_top"
    | "hive"
    | "corrupt_server"
    | "astral_halo"
    | "obliterator_temple"
    | "volcano"
    | "hell_gate"
    | "hell_throne"
    | "blizzard_peak"
    | "chaos"
    | "sky_palace_gate"
    | "sky_palace_interior"
    | "sky_palace_top"
    | "maledictus_hall"
    | "crystal_cavern"
    | "arceus_heaven";
}

export interface BossState {
  def: BossDefinition;
  pos: Vec2;
  vel: Vec2;
  hp: number;
  maxHp: number;
  phase: number; // index into def.phases
  actionTimer: number; // frames until next action
  actionCooldown: number;
  currentAttack: string | null;
  attackTimer: number;
  iframes: number;
  deathTimer: number; // counts up when hp <= 0
  // custom state bag for boss-specific logic
  state: Record<string, unknown>;
}
