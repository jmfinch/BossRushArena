import {
  BossState,
  Player,
  Projectile,
} from "./types";

import {
  CANVAS_H,
  CANVAS_W,
  FLOOR_Y,
} from "./constants";

export interface BossDesperationInfo {
  name: string;
  subtitle: string;
  color: string;
}

const INFO: Record<string, BossDesperationInfo> = {
  ukko: {
    name: "STORMFURY",
    subtitle: "The storm loses all restraint.",
    color: "#67e8f9",
  },
  sandworm: {
    name: "DESERT FRENZY",
    subtitle: "The desert erupts around the enraged beast.",
    color: "#f59e0b",
  },
  temple_golem: {
    name: "ANCIENT OVERDRIVE",
    subtitle: "The temple guardian burns through its final reserves.",
    color: "#facc15",
  },
  ocean_leviathan: {
    name: "RIPTIDE",
    subtitle: "The sea turns violent around the leviathan.",
    color: "#22d3ee",
  },
  ignarath: {
    name: "VOLCANIC RAGE",
    subtitle: "The mountain begins to answer Ignarath's fury.",
    color: "#f97316",
  },
  dragon_tyrant: {
    name: "TYRANT'S LAST FIRE",
    subtitle: "The Dragon Tyrant refuses to fall quietly.",
    color: "#ef4444",
  },
  plague_bringer: {
    name: "TERMINAL PLAGUE",
    subtitle: "The air itself becomes poisonous.",
    color: "#84cc16",
  },
  mirefall: {
    name: "SWAMP WRATH",
    subtitle: "The mire rises with its dying master.",
    color: "#4d7c0f",
  },
  frost_titan: {
    name: "ABSOLUTE WINTER",
    subtitle: "The final blizzard begins.",
    color: "#bae6fd",
  },
  crystallex: {
    name: "CRYSTAL RESONANCE",
    subtitle: "Every crystal in the cavern answers the heart.",
    color: "#67e8f9",
  },
  shadow_golem: {
    name: "VOID HUNGER",
    subtitle: "The shadows stop obeying their boundaries.",
    color: "#8b5cf6",
  },
  void_leviathan: {
    name: "THE VOID HUNGERS",
    subtitle: "Space begins pulling everything toward the abyss.",
    color: "#a78bfa",
  },
  zyx: {
    name: "HIVE FRENZY",
    subtitle: "The entire hive joins its guardian.",
    color: "#fde047",
  },
  arachnia: {
    name: "FINAL WEB",
    subtitle: "There is nowhere left untouched by her web.",
    color: "#5eead4",
  },
  gorgath: {
    name: "TEMPLE'S LAST STAND",
    subtitle: "The gate guardian fights with everything remaining.",
    color: "#facc15",
  },
  clawdian: {
    name: "WARDEN'S FURY",
    subtitle: "The Warden abandons every defense.",
    color: "#fb7185",
  },
  scylla: {
    name: "CERAUNUS UNBOUND",
    subtitle: "Lightning tears freely across the palace.",
    color: "#38bdf8",
  },
  eclipse_specter: {
    name: "TOTAL ECLIPSE",
    subtitle: "Light and darkness attack together.",
    color: "#f8fafc",
  },
  nexus: {
    name: "SYSTEM COLLAPSE",
    subtitle: "The corruption spills into every system.",
    color: "#a855f7",
  },
  seraphel: {
    name: "RADIANT LAST STAND",
    subtitle: "The final seal breaks into burning light.",
    color: "#fde68a",
  },
  malachar: {
    name: "CURSE BREAK",
    subtitle: "The curse lashes out at everything nearby.",
    color: "#fb7185",
  },
  maledictus: {
    name: "SOUL RENDER UNBOUND",
    subtitle: "The Emperor's cursed arsenal turns relentless.",
    color: "#34d399",
  },
  vharos: {
    name: "STARFALL",
    subtitle: "The heavens begin falling around the Starforged King.",
    color: "#f472b6",
  },
  cerberus: {
    name: "HELLHOUND FRENZY",
    subtitle: "All three heads ignite with desperate fury.",
    color: "#f97316",
  },
  satan: {
    name: "HELL UNCHAINED",
    subtitle: "The throne room can no longer contain its master.",
    color: "#dc2626",
  },
  obliterator: {
    name: "ANNIHILATION PROTOCOL",
    subtitle: "The ancient engine abandons every safety limit.",
    color: "#a3e635",
  },
  arceus: {
    name: "GOLDEN JUDGMENT",
    subtitle: "The true god of the Boss Rush unleashes everything.",
    color: "#fde047",
  },

  cateus: {
    name: "DIVINE CATACLYSM",
    subtitle: "The god of the arena refuses to surrender.",
    color: "#fde047",
  },

  calamitas: {
    name: "THE END APPROACHES",
    subtitle: "Chaos begins leaking into the battlefield.",
    color: "#ef4444",
  },
};

export function tryActivateBossDesperation(
  boss: BossState
): BossDesperationInfo | null {
  if (
    boss.hp <= 0 ||
    boss.maxHp <= 0 ||
    boss.state.desperationActive
  ) {
    return null;
  }

  if (
    boss.hp /
      boss.maxHp >
    0.20
  ) {
    return null;
  }

  boss.state.desperationActive =
    true;

  boss.state.desperationStarted =
    true;

  boss.actionTimer = 0;

  return (
    INFO[boss.def.id] ?? {
      name: "DESPERATION",
      subtitle:
        "The boss throws everything into one final stand.",
      color: "#f87171",
    }
  );
}

type NextProjectileId =
  () => number;

function spawn(
  projectiles: Projectile[],
  nextId: NextProjectileId,
  x: number,
  y: number,
  vx: number,
  vy: number,
  radius: number,
  damage: number,
  color: string,
  type: Projectile["type"] = "normal",
  life = 180
) {
  projectiles.push({
    id: nextId(),
    pos: {
      x,
      y,
    },
    vel: {
      x: vx,
      y: vy,
    },
    radius,
    damage,
    color,
    fromBoss: true,
    life,
    type,
  });
}

function aimedVelocity(
  player: Player,
  x: number,
  y: number,
  speed: number
) {
  const tx =
    player.pos.x +
    player.w / 2;

  const ty =
    player.pos.y +
    player.h / 2;

  const dx =
    tx - x;

  const dy =
    ty - y;

  const dist =
    Math.hypot(
      dx,
      dy
    ) || 1;

  return {
    x:
      dx /
      dist *
      speed,

    y:
      dy /
      dist *
      speed,
  };
}

export function updateBossDesperation(
  boss: BossState,
  player: Player,
  projectiles: Projectile[],
  frame: number,
  nextId: NextProjectileId
) {
  if (
    !boss.state.desperationActive ||
    boss.hp <= 0
  ) {
    return;
  }

  const id =
    boss.def.id;

  const bx =
    boss.pos.x +
    boss.def.w / 2;

  const by =
    boss.pos.y +
    boss.def.h / 2;

  const rain = (
    interval: number,
    count: number,
    damage: number,
    color: string,
    type: Projectile["type"],
    speedMin = 5,
    speedMax = 8
  ) => {
    if (
      frame %
      interval !==
      0
    ) {
      return;
    }

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const x =
        30 +
        Math.random() *
        (
          CANVAS_W -
          60
        );

      spawn(
        projectiles,
        nextId,
        x,
        -25 -
        Math.random() * 55,
        (
          Math.random() -
          0.5
        ) * 1.4,
        speedMin +
        Math.random() *
        (
          speedMax -
          speedMin
        ),
        6 +
        Math.random() * 3,
        damage,
        color,
        type,
        170
      );
    }
  };

  const floorBurst = (
    interval: number,
    count: number,
    damage: number,
    color: string,
    type: Projectile["type"],
    speed = 7
  ) => {
    if (
      frame %
      interval !==
      0
    ) {
      return;
    }

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const x =
        45 +
        Math.random() *
        (
          CANVAS_W -
          90
        );

      spawn(
        projectiles,
        nextId,
        x,
        FLOOR_Y - 5,
        (
          Math.random() -
          0.5
        ) * 3,
        -speed -
        Math.random() * 2,
        7 +
        Math.random() * 3,
        damage,
        color,
        type,
        115
      );
    }
  };

  const sideShot = (
    interval: number,
    count: number,
    damage: number,
    color: string,
    type: Projectile["type"],
    speed = 7
  ) => {
    if (
      frame %
      interval !==
      0
    ) {
      return;
    }

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const fromLeft =
        i % 2 === 0;

      const x =
        fromLeft
          ? -18
          : CANVAS_W + 18;

      const y =
        70 +
        Math.random() *
        Math.max(
          80,
          FLOOR_Y - 130
        );

      const vel =
        aimedVelocity(
          player,
          x,
          y,
          speed +
          Math.random() * 1.2
        );

      spawn(
        projectiles,
        nextId,
        x,
        y,
        vel.x,
        vel.y,
        7 +
        Math.random() * 3,
        damage,
        color,
        type,
        190
      );
    }
  };

  const radialBurst = (
    interval: number,
    count: number,
    damage: number,
    color: string,
    type: Projectile["type"],
    speed = 5.5
  ) => {
    if (
      frame %
      interval !==
      0
    ) {
      return;
    }

    for (
      let i = 0;
      i < count;
      i++
    ) {
      const a =
        (
          i /
          count
        ) *
        Math.PI *
        2 +
        frame * 0.015;

      spawn(
        projectiles,
        nextId,
        bx,
        by,
        Math.cos(a) * speed,
        Math.sin(a) * speed,
        7,
        damage,
        color,
        type,
        155
      );
    }
  };

  switch (id) {
    case "ukko":
      rain(
        48,
        2,
        11,
        "#67e8f9",
        "laser",
        8,
        11
      );
      break;

    case "sandworm":
      floorBurst(
        58,
        3,
        10,
        "#d6a54a",
        "sand",
        7.5
      );
      break;

    case "temple_golem":
      rain(
        68,
        3,
        13,
        "#a08b72",
        "debris",
        5,
        7
      );
      break;

    case "ocean_leviathan": {
      // A strong alternating current continuously pushes the player.
      const push =
        Math.sin(
          frame * 0.025
        ) *
        0.55;

      player.pos.x =
        Math.max(
          0,
          Math.min(
            CANVAS_W -
            player.w,
            player.pos.x +
            push
          )
        );

      sideShot(
        78,
        2,
        10,
        "#22d3ee",
        "normal",
        6
      );
      break;
    }

    case "ignarath":
      rain(
        42,
        2,
        12,
        "#f97316",
        "fire",
        7,
        10
      );
      break;

    case "dragon_tyrant":
      sideShot(
        56,
        2,
        14,
        "#ef4444",
        "fire",
        7.5
      );
      break;

    case "plague_bringer":
      rain(
        62,
        2,
        10,
        "#84cc16",
        "poison",
        5,
        7.5
      );
      break;

    case "mirefall":
      floorBurst(
        67,
        3,
        10,
        "#4d7c0f",
        "poison",
        6.5
      );
      break;

    case "frost_titan":
      rain(
        49,
        2,
        12,
        "#bae6fd",
        "ice",
        7,
        9.5
      );
      break;

    case "crystallex":
      sideShot(
        54,
        4,
        12,
        "#67e8f9",
        "ice",
        7.2
      );
      break;

    case "shadow_golem":
      radialBurst(
        78,
        8,
        10,
        "#8b5cf6",
        "normal",
        5.6
      );
      break;

    case "void_leviathan": {
      const center =
        CANVAS_W / 2 -
        player.w / 2;

      player.vel.x +=
        Math.sign(
          center -
          player.pos.x
        ) *
        0.055;

      rain(
        58,
        2,
        11,
        "#a78bfa",
        "normal",
        6,
        8
      );
      break;
    }

    case "zyx":
      sideShot(
        48,
        3,
        9,
        "#fde047",
        "normal",
        7.7
      );
      break;

    case "arachnia":
      rain(
        70,
        2,
        8,
        "#5eead4",
        "web",
        5.5,
        7
      );
      break;

    case "gorgath":
      rain(
        66,
        3,
        13,
        "#a8a29e",
        "debris",
        5.5,
        8
      );
      break;

    case "clawdian":
      sideShot(
        53,
        2,
        12,
        "#fb7185",
        "slash",
        8
      );
      break;

    case "scylla":
      rain(
        46,
        2,
        12,
        "#38bdf8",
        "laser",
        8,
        11
      );
      break;

    case "eclipse_specter":
      sideShot(
        58,
        2,
        11,
        frame % 116 < 58
          ? "#f8fafc"
          : "#334155",
        "normal",
        7.3
      );
      break;

    case "nexus":
      rain(
        44,
        3,
        9,
        "#a855f7",
        "normal",
        7,
        10
      );
      break;

    case "seraphel":
      rain(
        58,
        3,
        12,
        "#fde68a",
        "laser",
        7.5,
        10
      );
      break;

    case "malachar":
      floorBurst(
        53,
        3,
        11,
        "#fb7185",
        "fire",
        7.2
      );
      break;

    case "maledictus":
      sideShot(
        48,
        2,
        13,
        "#34d399",
        "slash",
        8.5
      );
      break;

    case "vharos":
      rain(
        48,
        2,
        12,
        "#f472b6",
        "normal",
        7,
        10
      );
      break;

    case "cerberus":
      radialBurst(
        44,
        7,
        11,
        "#f97316",
        "fire",
        6.1
      );
      break;

    case "satan":
      rain(
        38,
        3,
        13,
        "#dc2626",
        "fire",
        8,
        11
      );
      break;

    case "obliterator":
      rain(
        48,
        3,
        14,
        "#a3e635",
        "debris",
        6,
        9
      );
      break;

    case "arceus":
      // Desperation: a golden orb burst every 1.5 seconds.
      // 60 FPS × 1.5 seconds = 90 frames.
      radialBurst(
        90,
        12,
        16,
        "#fde047",
        "big_orb",
        7.8
      );
      break;

    case "cateus":
      radialBurst(
        32,
        10,
        14,
        "#fde047",
        "normal",
        7.2
      );
      break;

    case "calamitas":
      sideShot(
        35,
        3,
        14,
        frame % 70 < 35
          ? "#ef4444"
          : "#a855f7",
        "fire",
        8.5
      );
      break;
  }
}

export function drawBossDesperationEffects(
  ctx: CanvasRenderingContext2D,
  boss: BossState,
  frame: number
) {
  if (
    !boss.state.desperationActive ||
    boss.hp <= 0
  ) {
    return;
  }

  const info =
    INFO[boss.def.id] ?? {
      name: "DESPERATION",
      subtitle: "",
      color: "#f87171",
    };

  const cx =
    boss.pos.x +
    boss.def.w / 2;

  const cy =
    boss.pos.y +
    boss.def.h / 2;

  const pulse =
    0.5 +
    Math.sin(
      frame * 0.18
    ) *
    0.5;

  ctx.save();

  // Boss aura.
  ctx.globalAlpha =
    0.18 +
    pulse * 0.18;

  ctx.strokeStyle =
    info.color;

  ctx.lineWidth =
    3 +
    pulse * 3;

  ctx.shadowColor =
    info.color;

  ctx.shadowBlur =
    18 +
    pulse * 18;

  ctx.beginPath();

  ctx.ellipse(
    cx,
    cy,
    boss.def.w *
      (
        0.58 +
        pulse * 0.05
      ),
    boss.def.h *
      (
        0.58 +
        pulse * 0.05
      ),
    0,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  // Small energy fragments orbiting the boss.
  for (
    let i = 0;
    i < 12;
    i++
  ) {
    const a =
      i *
      (
        Math.PI * 2 /
        12
      ) +
      frame * 0.035;

    const r =
      Math.max(
        boss.def.w,
        boss.def.h
      ) *
      0.72 +
      (i % 3) * 7;

    ctx.globalAlpha =
      0.3 +
      pulse * 0.35;

    ctx.fillStyle =
      info.color;

    ctx.fillRect(
      cx +
      Math.cos(a) * r -
      2,
      cy +
      Math.sin(a) *
      r *
      0.7 -
      2,
      4,
      4
    );
  }

  // Very subtle screen-edge warning pulse.
  ctx.globalAlpha =
    0.035 +
    pulse * 0.035;

  ctx.fillStyle =
    info.color;

  ctx.fillRect(
    0,
    0,
    CANVAS_W,
    7
  );

  ctx.fillRect(
    0,
    CANVAS_H - 7,
    CANVAS_W,
    7
  );

  ctx.fillRect(
    0,
    0,
    7,
    CANVAS_H
  );

  ctx.fillRect(
    CANVAS_W - 7,
    0,
    7,
    CANVAS_H
  );

  ctx.restore();
}
