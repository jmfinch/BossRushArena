// Procedural audio engine using Web Audio API

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicNodes: AudioNode[] = [];
let musicRunning = false;
let stepCooldown = 0;
let currentBossId = "";
let currentMusicStage = 0;
let musicGeneration = 0;
let _muted = false;

export function setAudioMuted(v: boolean) { _muted = v; }
export function getAudioMuted() { return _muted; }

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.5, ctx.currentTime);
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function getMaster(): GainNode {
  getCtx();
  return masterGain!;
}

// ── Utility: create a node chain ──────────────────────────────────────────────

function playOsc(
  freq: number,
  type: OscillatorType,
  gainVal: number,
  attack: number,
  sustain: number,
  release: number,
  freqEnd?: number,
  dest?: AudioNode
) {
  const c = getCtx();
  const g = c.createGain();
  g.connect(dest ?? getMaster());
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(gainVal, c.currentTime + attack);
  g.gain.setValueAtTime(gainVal, c.currentTime + attack + sustain);
  g.gain.linearRampToValueAtTime(0, c.currentTime + attack + sustain + release);

  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  if (freqEnd !== undefined) osc.frequency.linearRampToValueAtTime(freqEnd, c.currentTime + attack + sustain + release);
  osc.connect(g);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + attack + sustain + release + 0.02);
  return osc;
}

function noiseBuffer(duration: number): AudioBufferSourceNode {
  const c = getCtx();
  const bufLen = Math.floor(c.sampleRate * duration);
  const buf = c.createBuffer(1, bufLen, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

// ── Footstep ─────────────────────────────────────────────────────────────────

export function playStep(isOnGround: boolean) {
  if (_muted || !isOnGround) return;
  stepCooldown--;
  if (stepCooldown > 0) return;
  stepCooldown = 14; // frames between steps

  const c = getCtx();
  const noise = noiseBuffer(0.08);
  const filt = c.createBiquadFilter();
  filt.type = "bandpass";
  filt.frequency.setValueAtTime(180 + Math.random() * 60, c.currentTime);
  filt.Q.setValueAtTime(0.5, c.currentTime);

  const g = c.createGain();
  g.gain.setValueAtTime(0.22, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);

  noise.connect(filt);
  filt.connect(g);
  g.connect(getMaster());
  noise.start();
  noise.stop(c.currentTime + 0.1);

  // Thump sub
  playOsc(60, "sine", 0.15, 0.003, 0.01, 0.06, 30);
}

// ── Player shoot ──────────────────────────────────────────────────────────────

export function playPlayerShoot() {
  if (_muted) return;
  playOsc(880, "square", 0.12, 0.002, 0.01, 0.08, 220);
  playOsc(1200, "sawtooth", 0.06, 0.001, 0.005, 0.06, 400);
}

// ── Boss shoot (general) ──────────────────────────────────────────────────────

export function playBossShoot(bossId: string) {
  if (_muted) return;
  switch (bossId) {
    case "sandworm":
      // Gritty rasp
      playOsc(120, "sawtooth", 0.14, 0.005, 0.02, 0.1, 60);
      playOsc(200, "square", 0.08, 0.003, 0.01, 0.08, 80);
      break;
    case "dragon_tyrant":
      // Fire whoosh
      playOsc(340, "sawtooth", 0.13, 0.004, 0.03, 0.12, 80);
      playOsc(520, "square", 0.07, 0.002, 0.015, 0.1, 100);
      break;
    case "shadow_golem":
      // Eerie zap
      playOsc(600, "sine", 0.12, 0.001, 0.02, 0.1, 200);
      playOsc(900, "triangle", 0.06, 0.001, 0.01, 0.08, 180);
      break;
    case "frost_titan":
      // Crystalline crack
      playOsc(1400, "triangle", 0.1, 0.001, 0.01, 0.12, 600);
      playOsc(800, "sine", 0.06, 0.001, 0.005, 0.09, 200);
      break;
    case "plague_bringer":
      // Wet splat
      playOsc(90, "square", 0.13, 0.003, 0.02, 0.12, 40);
      playOsc(140, "sawtooth", 0.07, 0.002, 0.01, 0.09, 50);
      break;
    case "void_leviathan":
      // Cosmic deep blast
      playOsc(60, "sine", 0.18, 0.005, 0.03, 0.15, 20);
      playOsc(800, "sawtooth", 0.08, 0.001, 0.01, 0.1, 200);
      break;
    case "maledictus":
      playOsc(720, "sine", 0.12, 0.001, 0.02, 0.12, 180);
      playOsc(110, "triangle", 0.11, 0.004, 0.02, 0.12, 45);
      break;
    case "scylla":
      playOsc(240, "sawtooth", 0.12, 0.003, 0.03, 0.12, 75);
      playOsc(980, "triangle", 0.07, 0.001, 0.01, 0.1, 360);
      break;
    case "vharos":
      playOsc(90, "square", 0.14, 0.004, 0.03, 0.14, 30);
      playOsc(520, "sine", 0.08, 0.001, 0.02, 0.1, 130);
      break;
    default:
      playOsc(300, "sawtooth", 0.1, 0.003, 0.01, 0.09, 100);
  }
}

// ── Hit sounds ────────────────────────────────────────────────────────────────

export function playPlayerHit() {
  if (_muted) return;
  const c = getCtx();
  const noise = noiseBuffer(0.12);
  const filt = c.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.setValueAtTime(600, c.currentTime);
  const g = c.createGain();
  g.gain.setValueAtTime(0.25, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
  noise.connect(filt);
  filt.connect(g);
  g.connect(getMaster());
  noise.start();
  noise.stop(c.currentTime + 0.14);
  playOsc(160, "sine", 0.15, 0.002, 0.02, 0.1, 80);
}

export function playBossHit() {
  if (_muted) return;
  playOsc(220, "square", 0.09, 0.001, 0.005, 0.05, 110);
}

// ── Boss music ────────────────────────────────────────────────────────────────
// Each boss keeps its own theme, but Phase 2, Phase 3, and desperation now
// transform that theme instead of playing the exact same loop all fight.

type BossTheme = {
  bass: number[];
  mel: number[];
  bpm: number;
  bassType: OscillatorType;
  melType: OscillatorType;
};

const note = (
  base: number,
  semitone: number
) =>
  base *
  Math.pow(
    2,
    semitone / 12
  );

const BOSS_THEMES:
  Record<string, BossTheme> = {
  sandworm: {
    bpm: 96,
    bass: [55,55,49,49,52,52,41,41],
    mel: [220,0,247,0,220,196,0,175],
    bassType: "sawtooth",
    melType: "square",
  },

  dragon_tyrant: {
    bpm: 110,
    bass: [41,41,37,37,44,44,46,41],
    mel: [330,0,370,330,0,277,330,0],
    bassType: "sawtooth",
    melType: "sawtooth",
  },

  shadow_golem: {
    bpm: 80,
    bass: [
      note(55,-5),0,note(55,-7),0,
      note(55,-5),0,note(55,-8),0
    ],
    mel: [
      note(440,-5),0,note(440,-4),0,
      note(440,-5),0,note(440,-7),0
    ],
    bassType: "triangle",
    melType: "sine",
  },

  frost_titan: {
    bpm: 72,
    bass: [
      note(49,0),0,note(49,-2),0,
      note(49,3),0,note(49,-5),0
    ],
    mel: [
      note(392,0),0,note(392,2),note(392,3),
      0,note(392,-2),0,0
    ],
    bassType: "triangle",
    melType: "triangle",
  },

  plague_bringer: {
    bpm: 88,
    bass: [
      note(44,0),note(44,0),note(44,-3),0,
      note(44,-1),note(44,-1),note(44,-4),0
    ],
    mel: [
      note(277,0),0,note(277,2),0,
      note(277,-1),0,note(277,-3),0
    ],
    bassType: "sawtooth",
    melType: "square",
  },

  void_leviathan: {
    bpm: 130,
    bass: [
      note(37,0),note(37,0),note(37,5),note(37,3),
      note(37,0),note(37,7),note(37,5),note(37,-2)
    ],
    mel: [
      note(185,0),0,note(185,5),0,
      note(185,3),note(185,7),0,note(185,-2)
    ],
    bassType: "sawtooth",
    melType: "sawtooth",
  },

  ukko: {
    bpm: 78,
    bass: [65,65,58,58,49,49,58,49],
    mel: [392,0,440,494,0,440,370,0],
    bassType: "triangle",
    melType: "sine",
  },

  ocean_leviathan: {
    bpm: 92,
    bass: [
      note(41,0),note(41,5),note(41,7),note(41,5),
      note(41,-2),note(41,0),note(41,3),note(41,0)
    ],
    mel: [
      note(196,0),0,note(196,5),note(196,7),
      0,note(196,3),note(196,5),0
    ],
    bassType: "sine",
    melType: "triangle",
  },

  temple_golem: {
    bpm: 82,
    bass: [41,41,49,41,37,37,44,37],
    mel: [196,0,220,0,247,220,0,165],
    bassType: "triangle",
    melType: "square",
  },

  ignarath: {
    bpm: 128,
    bass: [46,46,55,46,43,43,58,55],
    mel: [110,0,146,165,0,138,110,98],
    bassType: "sawtooth",
    melType: "square",
  },

  seraphel: {
    bpm: 150,
    bass: [
      note(55,0),note(55,7),note(55,5),note(55,9),
      note(55,0),note(55,7),note(55,12),note(55,9)
    ],
    mel: [523,0,659,784,0,880,784,659],
    bassType: "triangle",
    melType: "sine",
  },

  malachar: {
    bpm: 70,
    bass: [41,0,41,0,49,0,37,0],
    mel: [
      note(220,0),0,note(220,-1),0,
      note(220,-5),0,note(220,-7),0
    ],
    bassType: "sawtooth",
    melType: "square",
  },

  zyx: {
    bpm: 145,
    bass: [55,55,73,55,82,73,55,49],
    mel: [330,392,0,494,440,0,370,330],
    bassType: "square",
    melType: "sawtooth",
  },

  crystallex: {
    bpm: 84,
    bass: [
      note(49,0),0,note(49,4),0,
      note(49,7),0,note(49,4),0
    ],
    mel: [784,0,988,1175,0,988,880,0],
    bassType: "triangle",
    melType: "triangle",
  },

  mirefall: {
    bpm: 66,
    bass: [
      note(44,0),note(44,-3),0,note(44,-5),
      note(44,0),0,note(44,-7),0
    ],
    mel: [
      note(277,0),0,0,note(277,-3),
      0,note(277,-5),note(277,-7),0
    ],
    bassType: "sine",
    melType: "sawtooth",
  },

  nexus: {
    bpm: 118,
    bass: [73,0,73,92,0,82,0,110],
    mel: [220,247,0,277,220,0,330,277],
    bassType: "square",
    melType: "triangle",
  },

  gorgath: {
    bpm: 74,
    bass: [37,37,44,37,37,49,44,37],
    mel: [147,0,165,0,147,131,0,110],
    bassType: "sawtooth",
    melType: "square",
  },

  eclipse_specter: {
    bpm: 100,
    bass: [
      note(37,0),0,note(37,-5),note(37,2),
      0,note(37,-7),note(37,-5),0
    ],
    mel: [
      note(330,0),0,note(330,-2),0,
      note(330,-7),note(330,-5),0,0
    ],
    bassType: "sine",
    melType: "sine",
  },

  arachnia: {
    bpm: 108,
    bass: [55,73,55,82,55,73,92,73],
    mel: [262,0,311,349,0,392,349,311],
    bassType: "triangle",
    melType: "square",
  },

  clawdian: {
    bpm: 116,
    bass: [49,49,58,49,65,58,49,44],
    mel: [247,0,294,330,0,370,330,294],
    bassType: "square",
    melType: "triangle",
  },

  cerberus: {
    bpm: 138,
    bass: [41,41,49,41,55,49,41,37],
    mel: [165,196,0,220,196,0,165,147],
    bassType: "sawtooth",
    melType: "sawtooth",
  },

  satan: {
    bpm: 148,
    bass: [37,37,44,37,49,44,37,32],
    mel: [110,0,131,147,0,165,147,131],
    bassType: "sawtooth",
    melType: "square",
  },

  arceus: {
    // Original true-final celestial theme: fast gold arpeggios,
    // enormous low pulses, and increasingly dense high-register harmony.
    bpm: 184,
    bass: [
      36.71, 55.00, 73.42, 92.50,
      41.20, 61.74, 82.41, 103.83,
      46.25, 69.30, 92.50, 116.54,
      49.00, 73.42, 98.00, 123.47,
    ],
    mel: [
      783.99, 987.77, 1174.66, 1567.98,
      1318.51, 1174.66, 987.77, 880.00,
      830.61, 1046.50, 1318.51, 1760.00,
      1567.98, 1318.51, 1174.66, 987.77,
    ],
    bassType: "sawtooth",
    melType: "triangle",
  },

  cateus: {
    // Original celestial final-boss theme:
    // rapid rising figures, bell-like high register, heavy low pulse,
    // and expanding harmony. It deliberately does not copy the melody
    // of any existing game soundtrack.
    bpm: 172,
    bass: [
      41.20, 61.74, 55.00, 82.41,
      46.25, 69.30, 61.74, 92.50,
      49.00, 73.42, 65.41, 98.00,
      55.00, 82.41, 73.42, 110.00,
    ],
    mel: [
      659.25, 783.99, 987.77, 1174.66,
      987.77, 880.00, 783.99, 1046.50,
      698.46, 880.00, 1046.50, 1318.51,
      1174.66, 987.77, 880.00, 783.99,
    ],
    bassType: "sawtooth",
    melType: "triangle",
  },

  calamitas: {
    bpm: 168,
    bass: [33,33,39,33,46,39,33,31],
    mel: [523,0,622,740,0,831,740,622],
    bassType: "sawtooth",
    melType: "square",
  },

  maledictus: {
    bpm: 104,
    bass: [41,0,49,41,37,0,44,0],
    mel: [330,0,392,440,0,370,330,0],
    bassType: "triangle",
    melType: "sine",
  },

  scylla: {
    bpm: 122,
    bass: [49,49,56,49,61,56,49,44],
    mel: [262,0,330,392,0,349,294,0],
    bassType: "sawtooth",
    melType: "triangle",
  },

  vharos: {
    bpm: 136,
    bass: [37,0,44,49,37,0,55,49],
    mel: [185,0,277,330,0,247,220,0],
    bassType: "square",
    melType: "sawtooth",
  },

  obliterator: {
    bpm: 124,
    bass: [37,37,46,37,55,46,41,37],
    mel: [185,0,220,277,0,247,220,165],
    bassType: "square",
    melType: "triangle",
  },
};

function stopMusic() {
  musicRunning = false;
  musicGeneration++;

  musicNodes.forEach(n => {
    try {
      (n as OscillatorNode)
        .stop?.();
    }
    catch (_) {}

    try {
      n.disconnect();
    }
    catch (_) {}
  });

  musicNodes = [];
}

function scheduleLoop(
  notes: number[],
  bpm: number,
  dest: GainNode,
  oType: OscillatorType,
  gainVal: number,
  generation = musicGeneration,
  stepCb?: (beat: number) => void
) {
  const c = getCtx();
  const beatDur =
    60 / bpm;

  let beat = 0;

  function scheduleBeat(
    time: number
  ) {
    if (
      !musicRunning ||
      generation !==
        musicGeneration
    ) {
      return;
    }

    const noteFreq =
      notes[
        beat %
        notes.length
      ];

    if (noteFreq > 0) {
      const g =
        c.createGain();

      g.gain.setValueAtTime(
        gainVal,
        time
      );

      g.gain.exponentialRampToValueAtTime(
        0.001,
        time +
        beatDur * 0.85
      );

      g.connect(dest);

      const osc =
        c.createOscillator();

      osc.type =
        oType;

      osc.frequency.setValueAtTime(
        noteFreq,
        time
      );

      osc.connect(g);

      osc.start(time);

      osc.stop(
        time +
        beatDur * 0.9
      );

      musicNodes.push(
        osc,
        g
      );
    }

    stepCb?.(beat);

    beat++;

    setTimeout(
      () => {
        if (
          musicRunning &&
          generation ===
            musicGeneration
        ) {
          scheduleBeat(
            c.currentTime +
            beatDur * 0.05
          );
        }
      },
      beatDur *
      0.9 *
      1000
    );
  }

  scheduleBeat(
    c.currentTime
  );
}

function getTheme(
  bossId: string
): BossTheme {
  return (
    BOSS_THEMES[bossId] ??
    BOSS_THEMES.sandworm
  );
}

function playBossTransitionCue(
  bossId: string,
  stage: number
) {
  if (_muted) {
    return;
  }

  const theme =
    getTheme(bossId);

  const root =
    theme.mel.find(
      freq =>
        freq > 0
    ) ??
    220;

  // The cue inherits the boss's own theme root, so every transition
  // still sounds like that boss rather than one generic phase-change sound.
  if (
    bossId ===
      "void_leviathan"
  ) {
    playOsc(
      root * 0.5,
      "sawtooth",
      0.16,
      0.01,
      0.12,
      0.42,
      root * 0.16
    );
  }
  else if (
    bossId ===
      "frost_titan" ||
    bossId ===
      "crystallex"
  ) {
    playOsc(
      root * 1.5,
      "triangle",
      0.13,
      0.004,
      0.08,
      0.35,
      root * 2.2
    );
  }
  else if (
    bossId ===
      "satan" ||
    bossId ===
      "cerberus" ||
    bossId ===
      "ignarath"
  ) {
    playOsc(
      root * 0.45,
      "sawtooth",
      0.17,
      0.008,
      0.12,
      0.36,
      root * 0.8
    );
  }
  else if (
    bossId ===
      "calamitas"
  ) {
    playOsc(
      root,
      "square",
      0.13,
      0.003,
      0.06,
      0.32,
      root * 1.5
    );

    playOsc(
      root * 0.72,
      "sawtooth",
      0.10,
      0.003,
      0.06,
      0.34,
      root * 0.42
    );
  }
  else {
    playOsc(
      root *
      (
        1 +
        stage * 0.08
      ),
      theme.melType,
      0.11,
      0.004,
      0.06,
      0.28,
      root *
      (
        1.15 +
        stage * 0.12
      )
    );
  }
}

function scheduleArceusFinalLayers(
  dest: GainNode,
  bpm: number,
  stage: number,
  generation: number
) {
  const crownArp = [
    783.99, 987.77, 1318.51, 1567.98,
    987.77, 1318.51, 1760.00, 2093.00,
    880.00, 1174.66, 1567.98, 1975.53,
    987.77, 1318.51, 1760.00, 2349.32,
  ];

  const goldBells = [
    1567.98, 0, 1975.53, 2349.32,
    0, 2093.00, 1760.00, 1567.98,
    1760.00, 0, 2093.00, 2637.02,
    2349.32, 1975.53, 1760.00, 0,
  ];

  const march = [
    36.71, 36.71, 55.00, 73.42,
    41.20, 41.20, 61.74, 82.41,
    46.25, 46.25, 69.30, 92.50,
    49.00, 49.00, 73.42, 98.00,
  ];

  scheduleLoop(
    goldBells,
    bpm * 0.5,
    dest,
    "sine",
    0.042,
    generation
  );

  if (stage >= 1) {
    setTimeout(
      () => {
        if (
          musicRunning &&
          generation === musicGeneration
        ) {
          scheduleLoop(
            crownArp,
            bpm * 2,
            dest,
            "triangle",
            0.047,
            generation
          );
        }
      },
      60
    );
  }

  if (stage >= 2) {
    setTimeout(
      () => {
        if (
          musicRunning &&
          generation === musicGeneration
        ) {
          scheduleLoop(
            march,
            bpm * 1.6,
            dest,
            "sawtooth",
            0.076,
            generation
          );
        }
      },
      35
    );
  }

  if (stage >= 3) {
    const eventLine = [
      1318.51, 1174.66, 987.77, 880.00,
      987.77, 1318.51, 1760.00, 2093.00,
      1567.98, 1396.91, 1174.66, 1046.50,
      1318.51, 1760.00, 2093.00, 2637.02,
    ];

    setTimeout(
      () => {
        if (
          musicRunning &&
          generation === musicGeneration
        ) {
          scheduleLoop(
            eventLine,
            bpm,
            dest,
            "square",
            0.039,
            generation
          );
        }
      },
      110
    );
  }
}

function scheduleCateusCelestialLayers(
  dest: GainNode,
  bpm: number,
  stage: number,
  generation: number
) {
  // These lines are fully original. The goal is a rapidly escalating,
  // cosmic "two enormous forces colliding" final-boss feeling:
  // bright bells + fast arpeggios + a relentless low pulse.

  const bellLine = [
    1318.51, 1567.98, 1760.00, 2093.00,
    1760.00, 1567.98, 1396.91, 1174.66,
    1396.91, 1760.00, 2093.00, 2349.32,
    2093.00, 1760.00, 1567.98, 1318.51,
  ];

  const risingArp = [
    329.63, 493.88, 659.25, 987.77,
    369.99, 554.37, 739.99, 1108.73,
    392.00, 587.33, 783.99, 1174.66,
    440.00, 659.25, 880.00, 1318.51,
  ];

  const collisionPulse = [
    41.20, 41.20, 61.74, 41.20,
    55.00, 41.20, 82.41, 61.74,
    46.25, 46.25, 69.30, 46.25,
    61.74, 46.25, 92.50, 69.30,
  ];

  // Bright celestial bell layer.
  scheduleLoop(
    bellLine,
    bpm * 0.5,
    dest,
    "sine",
    stage >= 2
      ? 0.048
      : 0.035,
    generation
  );

  // Phase 2 onward: rapid ascending/descending arpeggios.
  if (stage >= 1) {
    setTimeout(
      () => {
        if (
          musicRunning &&
          generation === musicGeneration
        ) {
          scheduleLoop(
            risingArp,
            bpm * 2,
            dest,
            "triangle",
            stage >= 3
              ? 0.052
              : 0.041,
            generation
          );
        }
      },
      80
    );
  }

  // Phase 3 onward: heavy "approaching collision" pulse.
  if (stage >= 2) {
    setTimeout(
      () => {
        if (
          musicRunning &&
          generation === musicGeneration
        ) {
          scheduleLoop(
            collisionPulse,
            bpm * 1.5,
            dest,
            "sawtooth",
            0.070,
            generation
          );
        }
      },
      40
    );
  }

  // Phase 4: a second high line moving against the first,
  // making The CAT Event sound much larger and more unstable.
  if (stage >= 3) {
    const counterLine = [
      987.77, 880.00, 783.99, 698.46,
      783.99, 987.77, 1174.66, 1396.91,
      1046.50, 932.33, 830.61, 739.99,
      880.00, 1108.73, 1318.51, 1567.98,
    ];

    setTimeout(
      () => {
        if (
          musicRunning &&
          generation === musicGeneration
        ) {
          scheduleLoop(
            counterLine,
            bpm,
            dest,
            "square",
            0.036,
            generation
          );
        }
      },
      120
    );
  }
}

export function startBossMusic(
  bossId: string,
  stage = 0
) {
  if (
    musicRunning &&
    currentBossId ===
      bossId &&
    currentMusicStage ===
      stage
  ) {
    return;
  }

  stopMusic();

  currentBossId =
    bossId;

  currentMusicStage =
    stage;

  musicRunning = true;

  const generation =
    musicGeneration;

  const c =
    getCtx();

  const theme =
    getTheme(
      bossId
    );

  const stageMultiplier =
    stage === 0
      ? 1
      : stage === 1
      ? 1.12
      : stage === 2
      ? 1.27
      : stage === 3
      ? 1.42
      : 1.58;

  const bpm =
    theme.bpm *
    stageMultiplier;

  const musicGain =
    c.createGain();

  musicGain.gain.setValueAtTime(
    0,
    c.currentTime
  );

  musicGain.gain.linearRampToValueAtTime(
    stage >= 4
      ? 0.22
      : 0.18,
    c.currentTime +
    0.75
  );

  musicGain.connect(
    getMaster()
  );

  musicNodes.push(
    musicGain
  );

  const filt =
    c.createBiquadFilter();

  filt.type =
    "lowpass";

  filt.frequency.setValueAtTime(
    stage === 0
      ? 1800
      : stage === 1
      ? 2300
      : stage === 2
      ? 3000
      : 3800,
    c.currentTime
  );

  filt.Q.setValueAtTime(
    stage >= 2
      ? 1.1
      : 0.65,
    c.currentTime
  );

  filt.connect(
    musicGain
  );

  musicNodes.push(
    filt
  );

  scheduleLoop(
    theme.bass,
    bpm,
    filt as unknown as GainNode,
    theme.bassType,
    stage >= 4
      ? 0.25
      : 0.22,
    generation
  );

  setTimeout(
    () => {
      if (
        musicRunning &&
        generation ===
          musicGeneration
      ) {
        scheduleLoop(
          theme.mel,
          bpm,
          filt as unknown as GainNode,
          theme.melType,
          stage >= 2
            ? 0.14
            : 0.12,
          generation
        );
      }
    },
    (
      60 /
      bpm
    ) *
    500
  );

  // Phase 2: the boss's melody gains an octave echo.
  if (
    stage >= 1
  ) {
    const echo =
      theme.mel.map(
        freq =>
          freq > 0
            ? freq * 2
            : 0
      );

    setTimeout(
      () => {
        if (
          musicRunning &&
          generation ===
            musicGeneration
        ) {
          scheduleLoop(
            echo,
            bpm / 2,
            filt as unknown as GainNode,
            "triangle",
            stage >= 4
              ? 0.065
              : 0.04,
            generation
          );
        }
      },
      150
    );
  }

  // Phase 3: add a tense counter-line derived from this boss's melody.
  if (
    stage >= 2
  ) {
    const counter =
      theme.mel.map(
        (freq, index) => {
          if (
            freq <= 0
          ) {
            return 0;
          }

          return (
            freq *
            (
              index % 2 === 0
                ? 1.5
                : 1.25
            )
          );
        }
      );

    setTimeout(
      () => {
        if (
          musicRunning &&
          generation ===
            musicGeneration
        ) {
          scheduleLoop(
            counter,
            bpm,
            filt as unknown as GainNode,
            "sine",
            0.055,
            generation
          );
        }
      },
      90
    );
  }

  // Desperation: fast repeating pulse underneath the transformed theme.
  if (
    stage >= 4
  ) {
    const pulseRoot =
      theme.bass.find(
        freq =>
          freq > 0
      ) ??
      55;

    const pulse = [
      pulseRoot,
      pulseRoot,
      0,
      pulseRoot * 1.5,
      pulseRoot,
      0,
      pulseRoot * 1.25,
      pulseRoot,
    ];

    setTimeout(
      () => {
        if (
          musicRunning &&
          generation ===
            musicGeneration
        ) {
          scheduleLoop(
            pulse,
            bpm * 1.25,
            filt as unknown as GainNode,
            "square",
            0.06,
            generation
          );
        }
      },
      60
    );
  }

  // ARCEUS is the true final-boss arrangement.
  if (
    bossId ===
      "arceus"
  ) {
    scheduleArceusFinalLayers(
      filt as unknown as GainNode,
      bpm,
      stage,
      generation
    );
  }

  // Cateus gets a unique celestial/cosmic arrangement on top of
  // his base theme, with more layers unlocked every phase.
  if (
    bossId ===
      "cateus"
  ) {
    scheduleCateusCelestialLayers(
      filt as unknown as GainNode,
      bpm,
      stage,
      generation
    );
  }

  // Calamitas remains the most layered theme in the game.
  if (
    bossId ===
      "calamitas"
  ) {
    setTimeout(
      () => {
        if (
          musicRunning &&
          generation ===
            musicGeneration
        ) {
          scheduleLoop(
            [
              784,0,932,0,
              1047,932,0,831
            ],
            bpm,
            filt as unknown as GainNode,
            "triangle",
            stage >= 2
              ? 0.09
              : 0.07,
            generation
          );
        }
      },
      (
        60 /
        bpm
      ) *
      250
    );
  }
}

export function setBossMusicStage(
  bossId: string,
  phaseIndex: number,
  desperation = false
) {
  const stage =
    desperation
      ? 4
      : Math.max(
          0,
          Math.min(
            3,
            phaseIndex
          )
        );

  if (
    musicRunning &&
    currentBossId ===
      bossId &&
    currentMusicStage ===
      stage
  ) {
    return;
  }

  playBossTransitionCue(
    bossId,
    stage
  );

  startBossMusic(
    bossId,
    stage
  );
}

export function stopBossMusic() {
  stopMusic();
}

// ── Victory fanfare ───────────────────────────────────────────────────────────

export function playVictory() {
  if (_muted) return;
  stopMusic();
  const c = getCtx();
  const g = c.createGain();
  g.connect(getMaster());

  // Ascending fanfare notes
  const fanfare = [
    { freq: 523, t: 0,    dur: 0.15 },
    { freq: 659, t: 0.18, dur: 0.15 },
    { freq: 784, t: 0.36, dur: 0.15 },
    { freq: 1047,t: 0.54, dur: 0.4  },
    { freq: 880, t: 0.58, dur: 0.15 },
    { freq: 1047,t: 0.76, dur: 0.6  },
  ];

  for (const { freq, t, dur } of fanfare) {
    const og = c.createGain();
    og.gain.setValueAtTime(0, c.currentTime + t);
    og.gain.linearRampToValueAtTime(0.2, c.currentTime + t + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, c.currentTime + t + dur);
    og.connect(getMaster());

    const osc = c.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, c.currentTime + t);
    osc.connect(og);
    osc.start(c.currentTime + t);
    osc.stop(c.currentTime + t + dur + 0.02);

    // Harmony a fifth up
    const og2 = c.createGain();
    og2.gain.setValueAtTime(0, c.currentTime + t);
    og2.gain.linearRampToValueAtTime(0.1, c.currentTime + t + 0.02);
    og2.gain.exponentialRampToValueAtTime(0.001, c.currentTime + t + dur);
    og2.connect(getMaster());
    const osc2 = c.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 1.5, c.currentTime + t);
    osc2.connect(og2);
    osc2.start(c.currentTime + t);
    osc2.stop(c.currentTime + t + dur + 0.02);
  }

  // Snare-like burst at start
  const noise = noiseBuffer(0.08);
  const nf = c.createBiquadFilter();
  nf.type = "highpass";
  nf.frequency.setValueAtTime(2000, c.currentTime);
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.3, c.currentTime);
  ng.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
  noise.connect(nf);
  nf.connect(ng);
  ng.connect(getMaster());
  noise.start();
  noise.stop(c.currentTime + 0.1);
}

// ── Resume audio context on first user interaction ────────────────────────────

export function resumeAudio() {
  if (ctx?.state === "suspended") ctx.resume();
}
