// Procedural audio engine using Web Audio API

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicNodes: AudioNode[] = [];
let musicRunning = false;
let stepCooldown = 0;
let currentBossId = "";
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
// Each boss gets a different looping theme via oscillators + LFO modulation

function stopMusic() {
  musicRunning = false;
  musicNodes.forEach(n => {
    try { (n as OscillatorNode).stop?.(); } catch (_) {}
    try { n.disconnect(); } catch (_) {}
  });
  musicNodes = [];
}

function scheduleLoop(notes: number[], bpm: number, dest: GainNode, oType: OscillatorType, gainVal: number, stepCb?: (beat: number) => void) {
  const c = getCtx();
  const beatDur = 60 / bpm;
  let beat = 0;

  function scheduleBeat(time: number) {
    if (!musicRunning) return;
    const note = notes[beat % notes.length];
    if (note > 0) {
      const g = c.createGain();
      g.gain.setValueAtTime(gainVal, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + beatDur * 0.85);
      g.connect(dest);

      const osc = c.createOscillator();
      osc.type = oType;
      osc.frequency.setValueAtTime(note, time);
      osc.connect(g);
      osc.start(time);
      osc.stop(time + beatDur * 0.9);
      musicNodes.push(osc, g);
    }
    stepCb?.(beat);
    beat++;
    // Schedule next beat a bit ahead
    setTimeout(() => { if (musicRunning) scheduleBeat(c.currentTime + beatDur * 0.05); }, (beatDur * 0.9) * 1000);
  }

  scheduleBeat(c.currentTime);
}

// Frequency helpers
const note = (base: number, semitone: number) => base * Math.pow(2, semitone / 12);

export function startBossMusic(bossId: string) {
  if (musicRunning && currentBossId === bossId) return;
  stopMusic();
  currentBossId = bossId;
  musicRunning = true;

  const c = getCtx();
  const musicGain = c.createGain();
  musicGain.gain.setValueAtTime(0, c.currentTime);
  musicGain.gain.linearRampToValueAtTime(0.18, c.currentTime + 1.5);
  musicGain.connect(getMaster());
  musicNodes.push(musicGain);

  // Low-pass filter for warmth
  const filt = c.createBiquadFilter();
  filt.type = "lowpass";
  filt.frequency.setValueAtTime(1800, c.currentTime);
  filt.connect(musicGain);
  musicNodes.push(filt);

  // Each boss gets distinct melody + bass
  const themes: Record<string, { bass: number[]; mel: number[]; bpm: number; bassType: OscillatorType; melType: OscillatorType }> = {
    sandworm: {
      bpm: 96,
      bass: [55, 55, 49, 49, 52, 52, 41, 41].map(n => note(55, n - 55)), // E1 area
      mel:  [220, 0, 247, 0, 220, 196, 0, 175].map((f, i) => f || 0),
      bassType: "sawtooth", melType: "square",
    },
    dragon_tyrant: {
      bpm: 110,
      bass: [41, 41, 37, 37, 44, 44, 46, 41].map(n => note(41, n - 41)),
      mel:  [330, 0, 370, 330, 0, 277, 330, 0],
      bassType: "sawtooth", melType: "sawtooth",
    },
    shadow_golem: {
      bpm: 80,
      bass: [note(55, -5), 0, note(55, -7), 0, note(55, -5), 0, note(55, -8), 0],
      mel:  [note(440, -5), 0, note(440, -4), 0, note(440, -5), 0, note(440, -7), 0],
      bassType: "triangle", melType: "sine",
    },
    frost_titan: {
      bpm: 72,
      bass: [note(49, 0), 0, note(49, -2), 0, note(49, 3), 0, note(49, -5), 0],
      mel:  [note(392, 0), 0, note(392, 2), note(392, 3), 0, note(392, -2), 0, 0],
      bassType: "triangle", melType: "triangle",
    },
    plague_bringer: {
      bpm: 88,
      bass: [note(44, 0), note(44, 0), note(44, -3), 0, note(44, -1), note(44, -1), note(44, -4), 0],
      mel:  [note(277, 0), 0, note(277, 2), 0, note(277, -1), 0, note(277, -3), 0],
      bassType: "sawtooth", melType: "square",
    },
    void_leviathan: {
      bpm: 130,
      bass: [note(37, 0), note(37, 0), note(37, 5), note(37, 3), note(37, 0), note(37, 7), note(37, 5), note(37, -2)],
      mel:  [note(185, 0), 0, note(185, 5), 0, note(185, 3), note(185, 7), 0, note(185, -2)],
      bassType: "sawtooth", melType: "sawtooth",
    },
    ukko: {
      bpm: 78,
      bass: [65, 65, 58, 58, 49, 49, 58, 49],
      mel: [392, 0, 440, 494, 0, 440, 370, 0],
      bassType: "triangle", melType: "sine",
    },
    ocean_leviathan: {
      bpm: 92,
      bass: [note(41, 0), note(41, 5), note(41, 7), note(41, 5), note(41, -2), note(41, 0), note(41, 3), note(41, 0)],
      mel: [note(196, 0), 0, note(196, 5), note(196, 7), 0, note(196, 3), note(196, 5), 0],
      bassType: "sine", melType: "triangle",
    },
    ignarath: {
      bpm: 128,
      bass: [46, 46, 55, 46, 43, 43, 58, 55],
      mel: [110, 0, 146, 165, 0, 138, 110, 98],
      bassType: "sawtooth", melType: "square",
    },
    seraphel: {
      bpm: 150,
      bass: [note(55, 0), note(55, 7), note(55, 5), note(55, 9), note(55, 0), note(55, 7), note(55, 12), note(55, 9)],
      mel: [523, 0, 659, 784, 0, 880, 784, 659],
      bassType: "triangle", melType: "sine",
    },
    malachar: {
      bpm: 70,
      bass: [41, 0, 41, 0, 49, 0, 37, 0],
      mel: [note(220, 0), 0, note(220, -1), 0, note(220, -5), 0, note(220, -7), 0],
      bassType: "sawtooth", melType: "square",
    },
    zyx: {
      bpm: 145,
      bass: [55, 55, 73, 55, 82, 73, 55, 49],
      mel: [330, 392, 0, 494, 440, 0, 370, 330],
      bassType: "square", melType: "sawtooth",
    },
    crystallex: {
      bpm: 84,
      bass: [note(49, 0), 0, note(49, 4), 0, note(49, 7), 0, note(49, 4), 0],
      mel: [784, 0, 988, 1175, 0, 988, 880, 0],
      bassType: "triangle", melType: "triangle",
    },
    mirefall: {
      bpm: 66,
      bass: [note(44, 0), note(44, -3), 0, note(44, -5), note(44, 0), 0, note(44, -7), 0],
      mel: [note(277, 0), 0, 0, note(277, -3), 0, note(277, -5), note(277, -7), 0],
      bassType: "sine", melType: "sawtooth",
    },
    nexus: {
      bpm: 118,
      bass: [73, 0, 73, 92, 0, 82, 0, 110],
      mel: [220, 247, 0, 277, 220, 0, 330, 277],
      bassType: "square", melType: "triangle",
    },
    gorgath: {
      bpm: 74,
      bass: [37, 37, 44, 37, 37, 49, 44, 37],
      mel: [147, 0, 165, 0, 147, 131, 0, 110],
      bassType: "sawtooth", melType: "square",
    },
    eclipse_specter: {
      bpm: 100,
      bass: [note(37, 0), 0, note(37, -5), note(37, 2), 0, note(37, -7), note(37, -5), 0],
      mel: [note(330, 0), 0, note(330, -2), 0, note(330, -7), note(330, -5), 0, 0],
      bassType: "sine", melType: "sine",
    },
    arachnia: {
      bpm: 108,
      bass: [55, 73, 55, 82, 55, 73, 92, 73],
      mel: [262, 0, 311, 349, 0, 392, 349, 311],
      bassType: "triangle", melType: "square",
    },
    cerberus: {
      bpm: 138,
      bass: [41, 41, 49, 41, 55, 49, 41, 37],
      mel: [165, 196, 0, 220, 196, 0, 165, 147],
      bassType: "sawtooth", melType: "sawtooth",
    },
    satan: {
      bpm: 148,
      bass: [37, 37, 44, 37, 49, 44, 37, 32],
      mel: [110, 0, 131, 147, 0, 165, 147, 131],
      bassType: "sawtooth", melType: "square",
    },
    calamitas: {
      // Final-boss theme: fast, dissonant, and layered for the last encounter.
      bpm: 168,
      bass: [33, 33, 39, 33, 46, 39, 33, 31],
      mel: [523, 0, 622, 740, 0, 831, 740, 622],
      bassType: "sawtooth", melType: "square",
    },
    maledictus: {
      bpm: 104,
      bass: [41, 0, 49, 41, 37, 0, 44, 0],
      mel: [330, 0, 392, 440, 0, 370, 330, 0],
      bassType: "triangle", melType: "sine",
    },
    scylla: {
      bpm: 122,
      bass: [49, 49, 56, 49, 61, 56, 49, 44],
      mel: [262, 0, 330, 392, 0, 349, 294, 0],
      bassType: "sawtooth", melType: "triangle",
    },
    vharos: {
      bpm: 136,
      bass: [37, 0, 44, 49, 37, 0, 55, 49],
      mel: [185, 0, 277, 330, 0, 247, 220, 0],
      bassType: "square", melType: "sawtooth",
    },
  };

  const theme = themes[bossId] ?? themes.sandworm;

  scheduleLoop(theme.bass, theme.bpm, filt as unknown as GainNode, theme.bassType, 0.22);
  // Melody at half BPM offset
  setTimeout(() => {
    if (musicRunning) scheduleLoop(theme.mel, theme.bpm, filt as unknown as GainNode, theme.melType, 0.12);
  }, (60 / theme.bpm) * 500); // half beat offset

  // Calamitas gets a third, dissonant counter-melody so the final fight
  // sounds more like a climax than a normal boss encounter.
  if (bossId === "calamitas") {
    setTimeout(() => {
      if (musicRunning) {
        scheduleLoop(
          [784, 0, 932, 0, 1047, 932, 0, 831],
          theme.bpm,
          filt as unknown as GainNode,
          "triangle",
          0.07
        );
      }
    }, (60 / theme.bpm) * 250);
  }
}

export function stopBossMusic() {
  const c = getCtx();
  // Fade out
  if (masterGain && musicNodes.length) {
    const fadeGain = musicNodes.find(n => n instanceof GainNode && (n as GainNode).gain.value > 0.01) as GainNode | undefined;
  }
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
