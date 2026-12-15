import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "demo-assets");
fs.mkdirSync(outDir, { recursive: true });

// ---- 1. WAV PCM Generator (16-bit mono 22050Hz/44100Hz) ----
function writeWav(filePath, sampleRate, samplesFloat) {
  const numSamples = samplesFloat.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samplesFloat[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

// Deterministic PRNG for clean repeatable audio noise
function makeRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return (s / 4294967296) * 2 - 1;
  };
}

const SR = 24000; // Crisp studio preview quality while keeping repo & Vercel bundle super fast

function synth(name, durationSec, fn, seed = 42) {
  const n = Math.floor(SR * durationSec);
  const samples = new Float32Array(n);
  const rng = makeRng(seed);
  const state = { phase: 0, phase2: 0, lp: 0, hp: 0, prev: 0 };
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = t / durationSec;
    samples[i] = fn(t, u, i, rng, state);
  }
  writeWav(path.join(outDir, name), SR, samples);
}

// 24 Distinct Studio SFX
synth("cinematic-sub-boom.wav", 2.0, (t, _u, _i, rng, s) => {
  const freq = 34 + 95 * Math.exp(-t * 4.5);
  s.phase += (2 * Math.PI * freq) / SR;
  const sub = Math.sin(s.phase) * Math.exp(-t * 1.9);
  const punch = Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 28) * 0.45;
  s.lp += 0.08 * (rng() - s.lp);
  const tail = s.lp * Math.exp(-t * 2.6) * 0.4;
  const env = t < 0.008 ? t / 0.008 : 1;
  return Math.tanh((sub * 0.9 + punch + tail) * 1.35) * env;
}, 1);

synth("whoosh-transition.wav", 0.85, (t, u, _i, rng, s) => {
  const bell = Math.sin(Math.PI * Math.pow(u, 0.85));
  const cutoff = 0.04 + 0.36 * bell;
  s.lp += cutoff * (rng() - s.lp);
  const hp = 0.85 * (s.hp + s.lp - s.prev);
  s.prev = s.lp;
  s.hp = hp;
  const tone = Math.sin(2 * Math.PI * (140 + 380 * bell) * t) * 0.12 * bell;
  return Math.tanh((hp * 1.8 + tone) * bell * 1.4);
}, 2);

synth("ui-crisp-click.wav", 0.16, (t, _u, _i, rng) => {
  const snap = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 95) * 0.65;
  const body = Math.sin(2 * Math.PI * 620 * t) * Math.exp(-t * 55) * 0.55;
  const tick = rng() * Math.exp(-t * 180) * 0.45;
  return Math.tanh((snap + body + tick) * 1.2);
}, 3);

synth("meme-vine-boom.wav", 1.25, (t, _u, _i, _rng, s) => {
  const freq = 42 + 125 * Math.exp(-t * 7.5);
  s.phase += (2 * Math.PI * freq) / SR;
  const bass = Math.sin(s.phase) * Math.exp(-t * 2.4);
  const harm = Math.sin(s.phase * 2.02) * Math.exp(-t * 5.0) * 0.45;
  const click = Math.sin(2 * Math.PI * 310 * t) * Math.exp(-t * 40) * 0.4;
  return Math.tanh((bass + harm + click) * 2.1) * 0.92;
}, 4);

synth("cinematic-riser-tension.wav", 2.6, (t, u, _i, rng, s) => {
  const freq = 75 * Math.pow(10, u * 1.15);
  s.phase += (2 * Math.PI * freq) / SR;
  const saw = (2 * ((s.phase / (2 * Math.PI)) % 1) - 1) * 0.35;
  const sine = Math.sin(s.phase * 0.5) * 0.45;
  s.lp += (0.02 + u * 0.45) * (rng() - s.lp);
  const env = Math.pow(u, 1.7) * (u > 0.96 ? (1 - u) / 0.04 : 1);
  return Math.tanh((saw + sine + s.lp * 0.7) * env * 1.5);
}, 5);

synth("cinematic-braam-horn.wav", 2.2, (t, u, _i, rng, s) => {
  const base = 55; // A1
  const env = (t < 0.08 ? t / 0.08 : 1) * Math.exp(-Math.max(0, t - 0.3) * 1.15);
  const brass =
    Math.sin(2 * Math.PI * base * t) * 0.6 +
    Math.sin(2 * Math.PI * base * 2 * t) * 0.45 +
    Math.sin(2 * Math.PI * base * 3.01 * t) * 0.32 +
    Math.sin(2 * Math.PI * base * 4.02 * t) * 0.22 +
    Math.sin(2 * Math.PI * base * 5.99 * t) * 0.14;
  s.lp += 0.05 * (rng() - s.lp);
  return Math.tanh((brass * 1.6 + s.lp * 0.25) * env * (1 - u * 0.2));
}, 6);

synth("fast-whip-swoosh.wav", 0.42, (t, u, _i, rng, s) => {
  const bell = Math.sin(Math.PI * u);
  s.lp += (0.08 + 0.55 * bell) * (rng() - s.lp);
  const hp = 0.8 * (s.hp + s.lp - s.prev);
  s.prev = s.lp;
  s.hp = hp;
  const pitch = Math.sin(2 * Math.PI * (260 + 900 * bell) * t) * 0.18;
  return Math.tanh((hp * 2.1 + pitch) * bell * 1.5);
}, 7);

synth("glitch-digital-burst.wav", 0.55, (t, u, i, rng) => {
  const gate = Math.sin(t * 95) > -0.15 ? 1 : 0;
  const stepFreq = 180 + ((Math.floor(t * 42) * 379) % 1900);
  const sq = Math.sin(2 * Math.PI * stepFreq * t) > 0 ? 0.5 : -0.5;
  const crushed = Math.round((sq + rng() * 0.4) * 5) / 5;
  const env = (1 - u * 0.6) * (i % 700 < 520 ? 1 : 0.1);
  return crushed * gate * env * 0.85;
}, 8);

synth("tape-stop-vinyl.wav", 1.1, (t, u, _i, rng, s) => {
  const speed = Math.max(0.02, Math.pow(1 - u, 1.85));
  const freq = 340 * speed;
  s.phase += (2 * Math.PI * freq) / SR;
  const tone =
    Math.sin(s.phase) * 0.5 +
    Math.sin(s.phase * 1.5) * 0.35 +
    Math.sin(s.phase * 2) * 0.2;
  const hiss = rng() * 0.06 * speed;
  const env = u > 0.9 ? (1 - u) / 0.1 : 1;
  return Math.tanh((tone + hiss) * env * 1.15);
}, 9);

synth("camera-dslr-shutter.wav", 0.28, (t, _u, _i, rng) => {
  const click1 = rng() * Math.exp(-t * 140) * 0.9 + Math.sin(2 * Math.PI * 1600 * t) * Math.exp(-t * 110) * 0.5;
  const t2 = Math.max(0, t - 0.085);
  const click2 =
    t >= 0.085
      ? rng() * Math.exp(-t2 * 130) * 0.75 + Math.sin(2 * Math.PI * 1150 * t2) * Math.exp(-t2 * 95) * 0.45
      : 0;
  return Math.tanh((click1 + click2) * 1.25);
}, 10);

synth("pop-bubble-notification.wav", 0.22, (t, u, _i, _rng, s) => {
  const freq = 360 + 620 * Math.pow(u, 0.7);
  s.phase += (2 * Math.PI * freq) / SR;
  const env = Math.sin(Math.PI * u) * Math.exp(-t * 7.5);
  return Math.sin(s.phase) * env * 0.92;
}, 11);

synth("bell-subscribe-ding.wav", 1.15, (t) => {
  const env1 = Math.exp(-t * 3.8);
  const env2 = Math.exp(-t * 6.5);
  const env3 = Math.exp(-t * 12);
  const bell =
    Math.sin(2 * Math.PI * 1318.5 * t) * 0.55 * env1 +
    Math.sin(2 * Math.PI * 2637 * t) * 0.32 * env2 +
    Math.sin(2 * Math.PI * 3951 * t) * 0.18 * env3 +
    Math.sin(2 * Math.PI * 1975.5 * t) * 0.15 * env2;
  const att = t < 0.004 ? t / 0.004 : 1;
  return Math.tanh(bell * att * 1.2);
}, 12);

synth("censor-tv-beep.wav", 0.65, (t, u) => {
  const env = (t < 0.008 ? t / 0.008 : 1) * (u > 0.96 ? (1 - u) / 0.04 : 1);
  return Math.sin(2 * Math.PI * 1000 * t) * env * 0.72;
}, 13);

synth("anime-flash-slice.wav", 0.6, (t, u, _i, rng, s) => {
  const freq = 3200 * Math.exp(-t * 5.2) + 420;
  s.phase += (2 * Math.PI * freq) / SR;
  const metallic =
    Math.sin(s.phase) * 0.45 +
    Math.sin(s.phase * 1.414) * 0.35 +
    Math.sin(s.phase * 2.73) * 0.2;
  s.lp += 0.35 * (rng() - s.lp);
  const env = (t < 0.01 ? t / 0.01 : 1) * Math.exp(-t * 6.2) * (1 - u * 0.2);
  return Math.tanh((metallic + s.lp * 0.55) * env * 1.5);
}, 14);

synth("cartoon-boing-spring.wav", 0.75, (t, u, _i, _rng, s) => {
  const wobble = Math.sin(2 * Math.PI * 16 * t) * 95 * Math.exp(-t * 2.5);
  const freq = 180 + 240 * u + wobble;
  s.phase += (2 * Math.PI * Math.max(60, freq)) / SR;
  const env = (t < 0.01 ? t / 0.01 : 1) * Math.exp(-t * 3.1);
  return Math.tanh((Math.sin(s.phase) + Math.sin(s.phase * 2) * 0.3) * env * 1.25);
}, 15);

synth("record-scratch-rewind.wav", 0.5, (t, u, _i, rng, s) => {
  const sweep = Math.sin(u * Math.PI * 3);
  const freq = 420 + Math.abs(sweep) * 1300;
  s.phase += (2 * Math.PI * freq) / SR;
  const env = Math.sin(Math.PI * u);
  return Math.tanh((Math.sin(s.phase) * 0.6 + rng() * 0.35) * env * 1.6);
}, 16);

synth("keyboard-mech-type.wav", 0.9, (t, _u, _i, rng) => {
  const hits = [0.02, 0.13, 0.22, 0.34, 0.45, 0.54, 0.66, 0.78];
  let out = 0;
  for (let h = 0; h < hits.length; h++) {
    const dt = t - hits[h];
    if (dt >= 0 && dt < 0.07) {
      const pitch = 900 + (h % 3) * 260;
      out +=
        (rng() * Math.exp(-dt * 150) * 0.7 +
          Math.sin(2 * Math.PI * pitch * dt) * Math.exp(-dt * 120) * 0.5) *
        0.95;
    }
  }
  return Math.tanh(out * 1.2);
}, 17);

synth("heartbeat-suspense-double.wav", 1.5, (t) => {
  const beat = (dt, f0) =>
    dt >= 0
      ? Math.sin(2 * Math.PI * (f0 * Math.exp(-dt * 6) + 32) * dt) *
        Math.exp(-dt * 12) *
        (dt < 0.01 ? dt / 0.01 : 1)
      : 0;
  const out =
    beat(t - 0.05, 68) * 1.0 +
    beat(t - 0.32, 56) * 0.75 +
    beat(t - 0.85, 68) * 0.95 +
    beat(t - 1.12, 56) * 0.7;
  return Math.tanh(out * 1.45);
}, 18);

synth("clock-tick-countdown.wav", 1.6, (t, _u, _i, rng) => {
  const beats = [0.02, 0.42, 0.82, 1.22];
  let out = 0;
  for (let b = 0; b < beats.length; b++) {
    const dt = t - beats[b];
    if (dt >= 0 && dt < 0.09) {
      const f = b % 2 === 0 ? 2200 : 1750;
      out +=
        Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 130) * 0.75 +
        rng() * Math.exp(-dt * 200) * 0.35;
    }
  }
  return Math.tanh(out * 1.3);
}, 19);

synth("vinyl-crackle-lofi.wav", 2.4, (t, u, _i, rng, s) => {
  const r = rng();
  s.lp += 0.08 * (r - s.lp);
  const pop = Math.abs(r) > 0.996 ? Math.sign(r) * 0.85 : 0;
  const hum = Math.sin(2 * Math.PI * 60 * t) * 0.03;
  const fade = (t < 0.08 ? t / 0.08 : 1) * (u > 0.92 ? (1 - u) / 0.08 : 1);
  return (s.lp * 0.25 + pop * 0.65 + hum) * fade;
}, 20);

synth("rain-ambient-soft.wav", 2.4, (t, u, _i, rng, s) => {
  const r = rng();
  s.lp += 0.16 * (r - s.lp);
  const drop = Math.abs(r) > 0.992 ? r * 0.32 : 0;
  const swell = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.45 * t);
  const fade = (t < 0.15 ? t / 0.15 : 1) * (u > 0.9 ? (1 - u) / 0.1 : 1);
  return (s.lp * 0.55 + drop) * swell * fade;
}, 21);

synth("dramatic-dun-dun.wav", 1.45, (t) => {
  const chord = (dt, freqs) => {
    if (dt < 0) return 0;
    const env = (dt < 0.01 ? dt / 0.01 : 1) * Math.exp(-dt * 3.2);
    let sum = 0;
    for (const f of freqs) {
      sum += Math.sin(2 * Math.PI * f * dt) + 0.35 * Math.sin(2 * Math.PI * f * 2 * dt);
    }
    return (sum / freqs.length) * env;
  };
  const hit1 = chord(t - 0.02, [110, 130.8, 164.8, 220]);
  const hit2 = chord(t - 0.42, [98, 116.5, 146.8, 196]);
  return Math.tanh((hit1 * 1.1 + hit2 * 1.35) * 1.25);
}, 22);

synth("error-windows-buzz.wav", 0.5, (t, u) => {
  const saw1 = 2 * ((145 * t) % 1) - 1;
  const saw2 = 2 * ((153 * t) % 1) - 1;
  const gate = t < 0.2 || t > 0.26 ? 1 : 0;
  const env = gate * (u > 0.92 ? (1 - u) / 0.08 : 1);
  return Math.tanh((saw1 + saw2) * 0.45) * env * 0.78;
}, 23);

synth("level-up-sparkle.wav", 0.85, (t) => {
  const notes = [
    { start: 0.0, f: 523.25 },
    { start: 0.1, f: 659.25 },
    { start: 0.2, f: 783.99 },
    { start: 0.3, f: 1046.5 },
  ];
  let out = 0;
  for (const n of notes) {
    const dt = t - n.start;
    if (dt >= 0) {
      const env = (dt < 0.005 ? dt / 0.005 : 1) * Math.exp(-dt * 6.2);
      out +=
        (Math.sin(2 * Math.PI * n.f * dt) * 0.6 +
          Math.sin(2 * Math.PI * n.f * 2 * dt) * 0.25) *
        env;
    }
  }
  return Math.tanh(out * 0.95);
}, 24);

// 6 Additional Viral Meme & Comedy SFX (Tuna / Myinstants / Free Sounds style)
synth("metal-pipe-clang.wav", 1.85, (t, _u, _i, rng) => {
  const partials = [487, 742, 1138, 1689, 2310, 3145, 4210];
  let clang = 0;
  for (let p = 0; p < partials.length; p++) {
    const decay = Math.exp(-t * (1.5 + p * 0.65));
    clang += Math.sin(2 * Math.PI * partials[p] * t) * decay * (0.45 / (1 + p * 0.22));
  }
  const strike = rng() * Math.exp(-t * 95) * 0.9;
  const att = t < 0.003 ? t / 0.003 : 1;
  return Math.tanh((clang * 1.9 + strike) * att);
}, 25);

synth("bonk-cartoon-hit.wav", 0.48, (t, u, _i, rng, s) => {
  const freq = 290 + 210 * Math.exp(-t * 16) - 90 * u;
  s.phase += (2 * Math.PI * Math.max(110, freq)) / SR;
  const hollow = Math.sin(s.phase) * 0.7 + Math.sin(s.phase * 2.42) * 0.35;
  const thwack = rng() * Math.exp(-t * 110) * 0.5;
  const env = (t < 0.004 ? t / 0.004 : 1) * Math.exp(-t * 8.5);
  return Math.tanh((hollow + thwack) * env * 1.5);
}, 26);

synth("drum-roll-snare.wav", 1.9, (t, u, _i, rng) => {
  const rate = 16 + u * 12;
  const hitPhase = (t * rate) % 1;
  const hitEnv = Math.exp(-hitPhase * 10);
  const snare = rng() * 0.72 + Math.sin(2 * Math.PI * 195 * t) * 0.35;
  const crescendo = 0.28 + Math.pow(u, 1.4) * 0.72;
  const finalCrash =
    t > 1.55
      ? (rng() * 0.8 + Math.sin(2 * Math.PI * 130 * (t - 1.55)) * 0.45) *
        Math.exp(-(t - 1.55) * 5.2)
      : 0;
  return Math.tanh((t <= 1.55 ? snare * hitEnv * crescendo : finalCrash) * 1.25);
}, 27);

synth("airhorn-mlg-blast.wav", 1.15, (t, u) => {
  const f1 = 442 + Math.sin(t * 28) * 3;
  const f2 = 556 + Math.sin(t * 24) * 3;
  const f3 = 661;
  const saw = (f) => 2 * ((f * t) % 1) - 1;
  const horn = (saw(f1) + saw(f2) * 0.85 + saw(f3) * 0.7) * 0.38;
  const env = (t < 0.015 ? t / 0.015 : 1) * (u > 0.82 ? (1 - u) / 0.18 : 1);
  return Math.tanh(horn * 1.65) * env * 0.86;
}, 28);

synth("bruh-deep-drop.wav", 0.75, (t, u, _i, _rng, s) => {
  const freq = 115 * Math.pow(0.58, u);
  s.phase += (2 * Math.PI * freq) / SR;
  const formant =
    Math.sin(s.phase) * 0.6 +
    Math.sin(s.phase * 2) * 0.38 +
    Math.sin(s.phase * 3) * 0.25 +
    Math.sin(s.phase * 5) * 0.14;
  const env = (t < 0.025 ? t / 0.025 : 1) * Math.exp(-t * 2.8);
  return Math.tanh(formant * 1.4) * env;
}, 29);

synth("oof-retro-hit.wav", 0.38, (t, u, _i, rng, s) => {
  const freq = 260 * Math.pow(0.45, u);
  s.phase += (2 * Math.PI * freq) / SR;
  const body = Math.sin(s.phase) * 0.75 + Math.sin(s.phase * 1.98) * 0.3;
  const pop = rng() * Math.exp(-t * 70) * 0.35;
  const env = (t < 0.008 ? t / 0.008 : 1) * Math.exp(-t * 7.2);
  return Math.tanh((body + pop) * env * 1.45);
}, 30);

// 16 Additional Foley, VFX, Cinema & Transition SFX (BBC / SoundJay / Freesound / FootageCrate style)
synth("explosion-at-camera.wav", 2.3, (t, _u, _i, rng, s) => {
  const subF = 30 + 110 * Math.exp(-t * 6);
  s.phase += (2 * Math.PI * subF) / SR;
  const blast = Math.sin(s.phase) * Math.exp(-t * 1.8) * 0.95;
  const raw = rng();
  s.lp += (0.04 + 0.35 * Math.exp(-t * 2.5)) * (raw - s.lp);
  const crackle = Math.abs(raw) > 0.985 ? raw * 0.6 * Math.exp(-t * 2.2) : 0;
  const rumble = s.lp * Math.exp(-t * 1.5) * 1.3;
  const env = t < 0.005 ? t / 0.005 : 1;
  return Math.tanh((blast + rumble + crackle) * 1.55) * env;
}, 31);

synth("thunder-crack-storm.wav", 2.5, (t, _u, _i, rng, s) => {
  const raw = rng();
  const crack = raw * Math.exp(-t * 18) * 1.2;
  s.lp += 0.045 * (raw - s.lp);
  const roll = s.lp * (0.7 + 0.3 * Math.sin(t * 7)) * Math.exp(-Math.max(0, t - 0.15) * 1.15) * 1.6;
  return Math.tanh(crack + roll);
}, 32);

synth("glass-shatter-break.wav", 1.1, (t, _u, _i, rng) => {
  const shards = [2800, 3950, 5120, 6400, 7850];
  let ting = 0;
  for (let k = 0; k < shards.length; k++) {
    const dt = t - k * 0.035;
    if (dt >= 0) ting += Math.sin(2 * Math.PI * shards[k] * dt) * Math.exp(-dt * (12 + k * 3)) * 0.25;
  }
  const burst = rng() * Math.exp(-t * 9) * 0.75;
  const tinkle = Math.abs(rng()) > 0.97 ? rng() * Math.exp(-t * 3.5) * 0.5 : 0;
  return Math.tanh((ting + burst + tinkle) * 1.5);
}, 33);

synth("door-slam-heavy.wav", 0.55, (t, _u, _i, rng, s) => {
  const thud = Math.sin(2 * Math.PI * (75 * Math.exp(-t * 12) + 42) * t) * Math.exp(-t * 11) * 1.1;
  s.lp += 0.18 * (rng() - s.lp);
  const wood = s.lp * Math.exp(-t * 16) * 0.9;
  const latch = Math.sin(2 * Math.PI * 1450 * t) * Math.exp(-t * 85) * 0.4;
  return Math.tanh((thud + wood + latch) * 1.45);
}, 34);

synth("laser-scifi-zap.wav", 0.45, (t, u, _i, _rng, s) => {
  const freq = 2600 * Math.pow(0.06, u) + 120;
  s.phase += (2 * Math.PI * freq) / SR;
  const sq = Math.sin(s.phase) * 0.65 + (Math.sin(s.phase * 2) > 0 ? 0.25 : -0.25);
  const env = (t < 0.004 ? t / 0.004 : 1) * Math.exp(-t * 6.5);
  return Math.tanh(sq * env * 1.35);
}, 35);

synth("siren-police-alert.wav", 1.8, (t, u) => {
  const lfo = 0.5 + 0.5 * Math.sin(2 * Math.PI * 1.65 * t - Math.PI / 2);
  const freq = 620 + lfo * 520;
  const sig = Math.sin(2 * Math.PI * freq * t) * 0.65 + Math.sin(2 * Math.PI * freq * 2 * t) * 0.22;
  const env = (t < 0.04 ? t / 0.04 : 1) * (u > 0.92 ? (1 - u) / 0.08 : 1);
  return Math.tanh(sig * 1.25) * env * 0.8;
}, 36);

synth("applause-crowd-cheer.wav", 2.2, (t, u, _i, rng, s) => {
  const r = rng();
  s.lp += 0.28 * (r - s.lp);
  const hp = s.lp - s.prev * 0.75;
  s.prev = s.lp;
  const clapMod = 0.55 + 0.45 * Math.sin(2 * Math.PI * 11 * t) * Math.sin(2 * Math.PI * 7.3 * t);
  const fade = (t < 0.18 ? t / 0.18 : 1) * (u > 0.72 ? (1 - u) / 0.28 : 1);
  return Math.tanh(hp * clapMod * 2.1) * fade;
}, 37);

synth("cash-register-kaching.wav", 1.05, (t, _u, _i, rng) => {
  const drawer = t < 0.14 ? rng() * Math.exp(-t * 25) * 0.65 + Math.sin(2 * Math.PI * 420 * t) * Math.exp(-t * 35) * 0.35 : 0;
  const dt = Math.max(0, t - 0.13);
  const bell = t >= 0.13
    ? (Math.sin(2 * Math.PI * 2217 * dt) * 0.55 + Math.sin(2 * Math.PI * 4434 * dt) * 0.3 + Math.sin(2 * Math.PI * 3322 * dt) * 0.2) * Math.exp(-dt * 4.5)
    : 0;
  return Math.tanh((drawer + bell) * 1.3);
}, 38);

synth("phone-vibrate-buzz.wav", 1.15, (t) => {
  const pulse = (t > 0.04 && t < 0.38) || (t > 0.54 && t < 0.92) ? 1 : 0;
  const buzz = Math.sin(2 * Math.PI * 135 * t) * 0.6 + Math.sin(2 * Math.PI * 270 * t) * 0.35 + Math.sin(2 * Math.PI * 405 * t) * 0.15;
  return Math.tanh(buzz * 1.2) * pulse * 0.75;
}, 39);

synth("paper-rip-tear.wav", 0.62, (t, u, _i, rng, s) => {
  const r = rng();
  s.lp += 0.42 * (r - s.lp);
  const hp = s.lp - s.prev * 0.85;
  s.prev = s.lp;
  const grain = 0.5 + 0.5 * Math.sin(2 * Math.PI * (38 + u * 25) * t);
  const env = Math.sin(Math.PI * Math.pow(u, 0.75));
  return Math.tanh(hp * grain * 2.4) * env;
}, 40);

synth("reverse-cymbal-swell.wav", 1.85, (t, u, _i, rng, s) => {
  const r = rng();
  s.lp += (0.15 + u * 0.55) * (r - s.lp);
  const shimmer = Math.sin(2 * Math.PI * 4820 * t) * 0.12 + Math.sin(2 * Math.PI * 6310 * t) * 0.1;
  const env = Math.pow(u, 2.8) * (u > 0.97 ? (1 - u) / 0.03 : 1);
  return Math.tanh((s.lp * 1.4 + shimmer) * env * 1.6);
}, 41);

synth("bass-drop-ncs-sub.wav", 1.75, (t, _u, _i, _rng, s) => {
  const freq = 36 + 80 * Math.exp(-t * 9);
  s.phase += (2 * Math.PI * freq) / SR;
  const kick = Math.sin(2 * Math.PI * (190 * Math.exp(-t * 45) + 48) * t) * Math.exp(-t * 14) * 0.8;
  const sub = Math.sin(s.phase) * Math.exp(-t * 1.7) * 0.9;
  const sidechain = t < 0.08 ? 0.5 : 1;
  return Math.tanh((kick + sub * sidechain) * 1.45);
}, 42);

synth("sword-unsheathe-ring.wav", 0.95, (t, u, _i, rng, s) => {
  const sweep = 1800 + 2400 * Math.pow(u, 0.5) * Math.exp(-t * 1.5);
  s.phase += (2 * Math.PI * sweep) / SR;
  const ring = Math.sin(s.phase) * 0.4 + Math.sin(2 * Math.PI * 3120 * t) * 0.3 + Math.sin(2 * Math.PI * 4680 * t) * 0.22;
  const scrape = rng() * 0.25 * Math.exp(-t * 5);
  const env = (t < 0.02 ? t / 0.02 : 1) * Math.exp(-t * 3.4);
  return Math.tanh((ring + scrape) * env * 1.35);
}, 43);

synth("magic-sparkle-wand.wav", 1.15, (t) => {
  const notes = [1046.5, 1318.5, 1568, 2093, 2637, 3136];
  let out = 0;
  for (let i = 0; i < notes.length; i++) {
    const dt = t - i * 0.085;
    if (dt >= 0) {
      out += Math.sin(2 * Math.PI * notes[i] * dt) * Math.exp(-dt * 5.8) * 0.38;
    }
  }
  return Math.tanh(out * 1.2);
}, 44);

synth("footsteps-concrete-walk.wav", 1.55, (t, _u, _i, rng, s) => {
  const steps = [0.05, 0.42, 0.78, 1.15];
  let out = 0;
  const r = rng();
  s.lp += 0.22 * (r - s.lp);
  for (const st of steps) {
    const dt = t - st;
    if (dt >= 0 && dt < 0.14) {
      out += (s.lp * 0.9 + Math.sin(2 * Math.PI * 125 * dt) * 0.5) * Math.exp(-dt * 42);
    }
  }
  return Math.tanh(out * 1.7);
}, 45);

synth("radio-static-tuning.wav", 0.85, (t, u, _i, rng, s) => {
  const r = rng();
  const whistle = Math.sin(2 * Math.PI * (900 + Math.sin(u * Math.PI * 4) * 700) * t) * 0.25;
  s.lp += 0.32 * (r - s.lp);
  const env = (t < 0.02 ? t / 0.02 : 1) * (u > 0.9 ? (1 - u) / 0.1 : 1);
  return Math.tanh((s.lp * 1.1 + whistle) * env * 1.25);
}, 46);

// ---- 2. 12 .cube 3D LUTs (9x9x9 Adobe spec) ----
function writeCubeLut(filePath, title, size, transformFn) {
  const lines = [
    `# Generated by Edit Stash Pro Pack`,
    `TITLE "${title}"`,
    `LUT_3D_SIZE ${size}`,
    `DOMAIN_MIN 0.0 0.0 0.0`,
    `DOMAIN_MAX 1.0 1.0 1.0`,
    ``,
  ];
  const clamp = (v) => Math.max(0, Math.min(1, v));
  for (let b = 0; b < size; b++) {
    for (let g = 0; g < size; g++) {
      for (let r = 0; r < size; r++) {
        const rn = r / (size - 1);
        const gn = g / (size - 1);
        const bn = b / (size - 1);
        const [or, og, ob] = transformFn(rn, gn, bn);
        lines.push(
          `${clamp(or).toFixed(6)} ${clamp(og).toFixed(6)} ${clamp(ob).toFixed(6)}`
        );
      }
    }
  }
  fs.writeFileSync(filePath, lines.join("\n"), "utf8");
}

function sCurve(v, strength = 0.28) {
  return v + strength * Math.sin(Math.PI * 2 * v - Math.PI) * 0.16;
}

writeCubeLut(path.join(outDir, "teal-orange-cinema.cube"), "Teal & Orange Cinema", 9, (r, g, b) => {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const shadow = Math.pow(1 - lum, 1.8);
  const high = Math.pow(lum, 1.4);
  return [sCurve(r) + high * 0.16 - shadow * 0.12, sCurve(g) + shadow * 0.06 + high * 0.03, sCurve(b) + shadow * 0.18 - high * 0.15];
});

writeCubeLut(path.join(outDir, "fuji-nostalgia-35mm.cube"), "Fuji Nostalgia 35mm", 9, (r, g, b) => {
  const lift = 0.045;
  return [(lift + r * 0.94 + g * 0.04) * 1.03, (lift + g * 0.97 + b * 0.03) * 1.02, (lift * 1.15 + b * 0.84 + r * 0.05) * 0.95];
});

writeCubeLut(path.join(outDir, "noir-high-contrast.cube"), "Noir High Contrast B&W", 9, (r, g, b) => {
  const lum = 0.34 * r + 0.54 * g + 0.12 * b;
  const contrasted = 1 / (1 + Math.exp(-(lum - 0.48) * 6.5));
  const norm = (contrasted - 0.04) / 0.92;
  return [norm * 0.97, norm * 0.99, norm * 1.04];
});

writeCubeLut(path.join(outDir, "kodak-portra-warm.cube"), "Kodak Portra 400 Warm", 9, (r, g, b) => {
  const lift = 0.03;
  return [lift + Math.pow(r, 0.92) * 0.98 + 0.03 * g, lift + Math.pow(g, 0.96) * 0.95, lift + Math.pow(b, 1.04) * 0.88 + 0.02 * r];
});

writeCubeLut(path.join(outDir, "cyberpunk-neon-night.cube"), "Cyberpunk Neon Night", 9, (r, g, b) => {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const sh = Math.pow(1 - lum, 1.6);
  const hi = Math.pow(lum, 1.3);
  return [sCurve(r, 0.45) + hi * 0.22 - sh * 0.08, sCurve(g, 0.35) + sh * 0.14 - hi * 0.08, sCurve(b, 0.45) + sh * 0.25 + hi * 0.18];
});

writeCubeLut(path.join(outDir, "moody-emerald-forest.cube"), "Moody Emerald Forest", 9, (r, g, b) => {
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const desat = 0.72;
  const nr = lum + (r - lum) * desat;
  const ng = lum + (g - lum) * (desat + 0.14);
  const nb = lum + (b - lum) * desat;
  return [sCurve(nr, 0.32) * 0.92, sCurve(ng, 0.28) * 1.04 + 0.02, sCurve(nb, 0.3) * 0.94];
});

writeCubeLut(path.join(outDir, "golden-hour-sunset.cube"), "Golden Hour Sunset", 9, (r, g, b) => {
  return [Math.pow(r, 0.85) * 1.08, Math.pow(g, 0.94) * 1.01, Math.pow(b, 1.18) * 0.82];
});

writeCubeLut(path.join(outDir, "arctic-cold-thriller.cube"), "Arctic Cold Thriller", 9, (r, g, b) => {
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  return [sCurve(lum * 0.2 + r * 0.8, 0.35) * 0.88, sCurve(g, 0.3) * 0.98 + 0.02, sCurve(b, 0.35) * 1.12 + 0.05];
});

writeCubeLut(path.join(outDir, "vhs-retro-1995.cube"), "VHS Retro 1995 Fade", 9, (r, g, b) => {
  return [0.08 + r * 0.86 + 0.05 * b, 0.06 + g * 0.84, 0.09 + b * 0.82 + 0.04 * r];
});

writeCubeLut(path.join(outDir, "matrix-green-noir.cube"), "Matrix Phosphor Green", 9, (r, g, b) => {
  const lum = 0.25 * r + 0.65 * g + 0.1 * b;
  return [sCurve(r, 0.4) * 0.62, sCurve(lum * 0.35 + g * 0.65, 0.4) * 1.16 + 0.03, sCurve(b, 0.4) * 0.68];
});

writeCubeLut(path.join(outDir, "pastel-dream-vlog.cube"), "Pastel Dream Vlog", 9, (r, g, b) => {
  const lift = 0.075;
  return [lift + Math.pow(r, 0.9) * 0.93, lift + Math.pow(g, 0.92) * 0.91, lift + Math.pow(b, 0.9) * 0.94];
});

writeCubeLut(path.join(outDir, "bleach-bypass-action.cube"), "Bleach Bypass Action", 9, (r, g, b) => {
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const nr = lum * 0.52 + r * 0.48;
  const ng = lum * 0.52 + g * 0.48;
  const nb = lum * 0.52 + b * 0.48;
  return [sCurve(nr, 0.65), sCurve(ng, 0.65), sCurve(nb, 0.65)];
});

// 8 Additional Pro 3D LUTs (total 20 .cube files)
writeCubeLut(path.join(outDir, "ncs-neon-edm.cube"), "NCS Neon EDM Festival", 9, (r, g, b) => {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return [sCurve(r, 0.5) + lum * 0.12, sCurve(g, 0.3) * 0.94, sCurve(b, 0.55) + (1 - lum) * 0.18 + lum * 0.12];
});

writeCubeLut(path.join(outDir, "tokyo-night-drift.cube"), "Tokyo Night Drift", 9, (r, g, b) => {
  const lum = 0.3 * r + 0.59 * g + 0.11 * b;
  const sh = Math.pow(1 - lum, 1.5);
  return [sCurve(r, 0.4) + Math.pow(lum, 1.6) * 0.2 - sh * 0.06, sCurve(g, 0.35) + sh * 0.05, sCurve(b, 0.45) + sh * 0.22];
});

writeCubeLut(path.join(outDir, "warm-documentary-doc.cube"), "Warm Documentary Rec709", 9, (r, g, b) => {
  return [sCurve(r, 0.18) * 1.04 + 0.015, sCurve(g, 0.18) * 1.01 + 0.01, sCurve(b, 0.18) * 0.95 + 0.01];
});

writeCubeLut(path.join(outDir, "desert-dune-cinema.cube"), "Desert Dune Blockbuster", 9, (r, g, b) => {
  return [sCurve(r, 0.32) * 1.12 + 0.03, sCurve(g, 0.28) * 0.98 + 0.01, sCurve(b, 0.25) * 0.76];
});

writeCubeLut(path.join(outDir, "autumn-orange-foliage.cube"), "Autumn Copper Foliage", 9, (r, g, b) => {
  return [sCurve(r, 0.3) * 1.1 + g * 0.08, sCurve(g, 0.28) * 0.92, sCurve(b, 0.3) * 0.84];
});

writeCubeLut(path.join(outDir, "teal-shadows-matte.cube"), "YouTube Studio Teal Matte", 9, (r, g, b) => {
  const lift = 0.04;
  return [lift + sCurve(r, 0.22) * 0.92, lift + 0.01 + sCurve(g, 0.22) * 0.97, lift + 0.02 + sCurve(b, 0.22) * 1.02];
});

writeCubeLut(path.join(outDir, "sepia-flashback-1920.cube"), "Sepia Flashback 1920", 9, (r, g, b) => {
  const lum = 0.33 * r + 0.55 * g + 0.12 * b;
  return [Math.min(1, lum * 1.14 + 0.05), Math.min(1, lum * 0.95 + 0.02), Math.min(1, lum * 0.72)];
});

writeCubeLut(path.join(outDir, "infrared-surreal-pop.cube"), "Infrared Surreal Music Video", 9, (r, g, b) => {
  return [sCurve(g * 0.65 + r * 0.45, 0.4), sCurve(r * 0.25 + b * 0.35, 0.35), sCurve(b * 0.9 + r * 0.25, 0.4)];
});

// ---- 3. 12 Alpha Overlays & VFX SVGs ----
const writeSvg = (name, content) =>
  fs.writeFileSync(path.join(outDir, name), content, "utf8");

writeSvg("rec-viewfinder-hud.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" fill="none">
  <g stroke="#F8FAFC" stroke-width="4" stroke-opacity="0.9">
    <path d="M90 190 V90 H190"/><path d="M1830 190 V90 H1730"/>
    <path d="M90 890 V990 H190"/><path d="M1830 890 V990 H1730"/>
  </g>
  <g stroke="#F8FAFC" stroke-width="2" stroke-opacity="0.45">
    <line x1="920" y1="540" x2="1000" y2="540"/><line x1="960" y1="500" x2="960" y2="580"/>
    <rect x="240" y="160" width="1440" height="760" stroke-dasharray="14 14"/>
  </g>
  <circle cx="155" cy="145" r="14" fill="#EF4444"/>
  <text x="188" y="157" fill="#F8FAFC" font-family="monospace" font-size="38" font-weight="700" letter-spacing="4">REC</text>
  <text x="1480" y="157" fill="#F8FAFC" font-family="monospace" font-size="34" font-weight="600" opacity="0.9">4K RAW · 24FPS</text>
  <text x="130" y="950" fill="#F8FAFC" font-family="monospace" font-size="34" opacity="0.88">ISO 800   1/48   F2.0   5600K</text>
  <text x="1450" y="950" fill="#F8FAFC" font-family="monospace" font-size="36" font-weight="700">01:14:22:08</text>
</svg>`);

writeSvg("anamorphic-flare-cyan.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <defs>
    <radialGradient id="core" cx="50%" cy="50%" r="35%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="22%" stop-color="#67E8F9" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="#0EA5E9" stop-opacity="0.35"/><stop offset="100%" stop-color="#0EA5E9" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="streak" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#06B6D4" stop-opacity="0"/><stop offset="25%" stop-color="#38BDF8" stop-opacity="0.65"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="75%" stop-color="#38BDF8" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#06B6D4" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <ellipse cx="800" cy="450" rx="790" ry="18" fill="url(#streak)"/>
  <ellipse cx="800" cy="450" rx="640" ry="6" fill="url(#streak)"/>
  <circle cx="800" cy="450" r="210" fill="url(#core)"/>
  <circle cx="480" cy="450" r="52" fill="#38BDF8" fill-opacity="0.18"/>
  <circle cx="1160" cy="450" r="78" fill="#818CF8" fill-opacity="0.16"/>
</svg>`);

writeSvg("anamorphic-flare-amber.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <defs>
    <radialGradient id="coreA" cx="50%" cy="50%" r="38%">
      <stop offset="0%" stop-color="#FFFBEB" stop-opacity="1"/><stop offset="25%" stop-color="#FBBF24" stop-opacity="0.9"/>
      <stop offset="60%" stop-color="#EA580C" stop-opacity="0.35"/><stop offset="100%" stop-color="#EA580C" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="streakA" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#F59E0B" stop-opacity="0"/><stop offset="25%" stop-color="#F59E0B" stop-opacity="0.7"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="75%" stop-color="#FB923C" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <ellipse cx="800" cy="450" rx="790" ry="22" fill="url(#streakA)"/>
  <ellipse cx="800" cy="450" rx="620" ry="7" fill="url(#streakA)"/>
  <circle cx="800" cy="450" r="230" fill="url(#coreA)"/>
  <circle cx="420" cy="450" r="64" fill="#F97316" fill-opacity="0.22"/>
  <circle cx="1190" cy="450" r="88" fill="#FACC15" fill-opacity="0.18"/>
</svg>`);

writeSvg("letterbox-235-guides.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">
  <rect x="0" y="0" width="1920" height="132" fill="#000000"/>
  <rect x="0" y="948" width="1920" height="132" fill="#000000"/>
  <g stroke="#F8FAFC" stroke-opacity="0.32" stroke-width="2" stroke-dasharray="10 10">
    <line x1="640" y1="132" x2="640" y2="948"/><line x1="1280" y1="132" x2="1280" y2="948"/>
    <line x1="0" y1="404" x2="1920" y2="404"/><line x1="0" y1="676" x2="1920" y2="676"/>
  </g>
  <text x="56" y="84" fill="#94A3B8" font-family="monospace" font-size="30" letter-spacing="3">2.35:1 ANAMORPHIC MATTE GUIDE</text>
</svg>`);

writeSvg("vhs-timestamp-1998.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <g font-family="monospace" font-weight="700" fill="#F8FAFC" filter="drop-shadow(3px 0 0 #EF4444)">
    <text x="88" y="128" font-size="58" letter-spacing="6">PLAY ▶</text>
    <text x="1290" y="128" font-size="52" letter-spacing="5">SP</text>
    <text x="88" y="790" font-size="48" letter-spacing="4">PM 09:42</text>
    <text x="88" y="848" font-size="52" letter-spacing="5">DEC. 15 1998</text>
    <text x="1150" y="848" font-size="44" letter-spacing="4">SLP 01:24:09</text>
  </g>
  <rect x="0" y="864" width="1600" height="10" fill="#FFFFFF" fill-opacity="0.24"/>
</svg>`);

writeSvg("glitch-rgb-bars.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <rect x="0" y="120" width="1600" height="18" fill="#06B6D4" fill-opacity="0.55"/>
  <rect x="60" y="132" width="1480" height="10" fill="#F43F5E" fill-opacity="0.65"/>
  <rect x="220" y="340" width="980" height="36" fill="#A855F7" fill-opacity="0.45"/>
  <rect x="245" y="348" width="960" height="14" fill="#FFFFFF" fill-opacity="0.5"/>
  <rect x="0" y="610" width="1600" height="24" fill="#EF4444" fill-opacity="0.5"/>
  <rect x="0" y="622" width="1600" height="14" fill="#22D3EE" fill-opacity="0.6"/>
  <rect x="890" y="760" width="640" height="28" fill="#10B981" fill-opacity="0.45"/>
</svg>`);

writeSvg("film-35mm-sprockets.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <rect x="0" y="0" width="130" height="900" fill="#09090B"/>
  <rect x="1470" y="0" width="130" height="900" fill="#09090B"/>
  <g fill="#F8FAFC" fill-opacity="0.9">
    <rect x="32" y="40" width="66" height="44" rx="8"/><rect x="32" y="160" width="66" height="44" rx="8"/>
    <rect x="32" y="280" width="66" height="44" rx="8"/><rect x="32" y="400" width="66" height="44" rx="8"/>
    <rect x="32" y="520" width="66" height="44" rx="8"/><rect x="32" y="640" width="66" height="44" rx="8"/>
    <rect x="32" y="760" width="66" height="44" rx="8"/>
    <rect x="1502" y="40" width="66" height="44" rx="8"/><rect x="1502" y="160" width="66" height="44" rx="8"/>
    <rect x="1502" y="280" width="66" height="44" rx="8"/><rect x="1502" y="400" width="66" height="44" rx="8"/>
    <rect x="1502" y="520" width="66" height="44" rx="8"/><rect x="1502" y="640" width="66" height="44" rx="8"/>
    <rect x="1502" y="760" width="66" height="44" rx="8"/>
  </g>
  <text x="1480" y="880" fill="#F59E0B" font-family="monospace" font-size="24" font-weight="700">KODAK 5219 · 36A</text>
</svg>`);

writeSvg("subscribe-bell-cta.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 260">
  <rect x="30" y="40" width="1040" height="180" rx="90" fill="#0F172A" fill-opacity="0.95" stroke="#334155" stroke-width="4"/>
  <circle cx="122" cy="130" r="56" fill="#E11D48"/>
  <polygon points="108,104 152,130 108,156" fill="#FFFFFF"/>
  <text x="210" y="118" fill="#F8FAFC" font-family="sans-serif" font-size="44" font-weight="800">YOUR CHANNEL</text>
  <text x="210" y="164" fill="#94A3B8" font-family="sans-serif" font-size="28" font-weight="500">New edits &amp; tutorials every week</text>
  <rect x="700" y="84" width="230" height="92" rx="46" fill="#DC2626"/>
  <text x="740" y="142" fill="#FFFFFF" font-family="sans-serif" font-size="30" font-weight="800">SUBSCRIBE</text>
  <circle cx="990" cy="130" r="44" fill="#1E293B" stroke="#FACC15" stroke-width="3"/>
  <path d="M990 104 C978 104 970 113 970 126 V140 L962 148 H1018 L1010 140 V126 C1010 113 1002 104 990 104 Z" fill="#FACC15"/>
</svg>`);

writeSvg("anime-speed-lines.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <g stroke="#FFFFFF" stroke-opacity="0.88" stroke-linecap="round">
    <line x1="0" y1="0" x2="540" y2="300" stroke-width="10"/>
    <line x1="180" y1="0" x2="610" y2="270" stroke-width="6"/>
    <line x1="420" y1="0" x2="690" y2="240" stroke-width="12"/>
    <line x1="800" y1="0" x2="800" y2="220" stroke-width="8"/>
    <line x1="1180" y1="0" x2="910" y2="240" stroke-width="11"/>
    <line x1="1420" y1="0" x2="990" y2="270" stroke-width="6"/>
    <line x1="1600" y1="0" x2="1060" y2="300" stroke-width="10"/>
    <line x1="1600" y1="240" x2="1120" y2="380" stroke-width="8"/>
    <line x1="1600" y1="450" x2="1160" y2="450" stroke-width="12"/>
    <line x1="1600" y1="660" x2="1120" y2="520" stroke-width="8"/>
    <line x1="1600" y1="900" x2="1060" y2="600" stroke-width="11"/>
    <line x1="1180" y1="900" x2="910" y2="660" stroke-width="9"/>
    <line x1="800" y1="900" x2="800" y2="680" stroke-width="7"/>
    <line x1="420" y1="900" x2="690" y2="660" stroke-width="10"/>
    <line x1="0" y1="900" x2="540" y2="600" stroke-width="12"/>
    <line x1="0" y1="660" x2="480" y2="520" stroke-width="7"/>
    <line x1="0" y1="450" x2="440" y2="450" stroke-width="11"/>
    <line x1="0" y1="240" x2="480" y2="380" stroke-width="8"/>
  </g>
</svg>`);

writeSvg("tactical-target-hud.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" fill="none">
  <circle cx="800" cy="450" r="240" stroke="#22D3EE" stroke-width="3" stroke-dasharray="28 16" stroke-opacity="0.85"/>
  <circle cx="800" cy="450" r="160" stroke="#22D3EE" stroke-width="2" stroke-opacity="0.5"/>
  <circle cx="800" cy="450" r="12" stroke="#F43F5E" stroke-width="3"/>
  <g stroke="#22D3EE" stroke-width="3">
    <line x1="480" y1="450" x2="620" y2="450"/><line x1="980" y1="450" x2="1120" y2="450"/>
    <line x1="800" y1="150" x2="800" y2="270"/><line x1="800" y1="630" x2="800" y2="750"/>
  </g>
  <text x="1060" y="340" fill="#22D3EE" font-family="monospace" font-size="28" font-weight="700">LOCKED // 98.4%</text>
  <text x="1060" y="378" fill="#94A3B8" font-family="monospace" font-size="22">DIST 42.8M · TRACK ON</text>
</svg>`);

writeSvg("cinema-soft-vignette.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <defs>
    <radialGradient id="vig" cx="50%" cy="50%" r="68%">
      <stop offset="45%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="82%" stop-color="#000000" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.92"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#vig)"/>
</svg>`);

writeSvg("polaroid-frame-matte.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1080">
  <path fill="#F8FAFC" fill-rule="evenodd" d="M60 40 H840 V1040 H60 Z M115 95 V835 H785 V95 Z"/>
  <text x="120" y="955" fill="#334155" font-family="Georgia, serif" font-style="italic" font-size="42">Memory Frame · Edit Stash</text>
</svg>`);

// 10 Additional VFX, Audio Spectrum, Transitions & Streamer Overlays
writeSvg("audio-spectrum-neon-bars.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 420">
  <defs><linearGradient id="spec" x1="0%" y1="100%" x2="0%" y2="0%"><stop offset="0%" stop-color="#06B6D4"/><stop offset="55%" stop-color="#A855F7"/><stop offset="100%" stop-color="#F43F5E"/></linearGradient></defs>
  <g fill="url(#spec)">
    <rect x="80" y="250" width="28" height="120" rx="8"/><rect x="126" y="180" width="28" height="190" rx="8"/>
    <rect x="172" y="110" width="28" height="260" rx="8"/><rect x="218" y="210" width="28" height="160" rx="8"/>
    <rect x="264" y="80" width="28" height="290" rx="8"/><rect x="310" y="150" width="28" height="220" rx="8"/>
    <rect x="356" y="45" width="28" height="325" rx="8"/><rect x="402" y="120" width="28" height="250" rx="8"/>
    <rect x="448" y="190" width="28" height="180" rx="8"/><rect x="494" y="90" width="28" height="280" rx="8"/>
    <rect x="540" y="35" width="28" height="335" rx="8"/><rect x="586" y="140" width="28" height="230" rx="8"/>
    <rect x="632" y="70" width="28" height="300" rx="8"/><rect x="678" y="160" width="28" height="210" rx="8"/>
    <rect x="724" y="20" width="28" height="350" rx="8"/><rect x="770" y="65" width="28" height="305" rx="8"/>
    <rect x="816" y="130" width="28" height="240" rx="8"/><rect x="862" y="40" width="28" height="330" rx="8"/>
    <rect x="908" y="110" width="28" height="260" rx="8"/><rect x="954" y="175" width="28" height="195" rx="8"/>
    <rect x="1000" y="85" width="28" height="285" rx="8"/><rect x="1046" y="150" width="28" height="220" rx="8"/>
    <rect x="1092" y="55" width="28" height="315" rx="8"/><rect x="1138" y="135" width="28" height="235" rx="8"/>
    <rect x="1184" y="200" width="28" height="170" rx="8"/><rect x="1230" y="100" width="28" height="270" rx="8"/>
    <rect x="1276" y="165" width="28" height="205" rx="8"/><rect x="1322" y="220" width="28" height="150" rx="8"/>
    <rect x="1368" y="145" width="28" height="225" rx="8"/><rect x="1414" y="240" width="28" height="130" rx="8"/>
    <rect x="1460" y="280" width="28" height="90" rx="8"/>
  </g>
</svg>`);

writeSvg("audio-spectrum-circular.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" fill="none">
  <defs><linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22D3EE"/><stop offset="50%" stop-color="#A855F7"/><stop offset="100%" stop-color="#F43F5E"/></linearGradient></defs>
  <circle cx="450" cy="450" r="240" stroke="url(#ring)" stroke-width="10"/>
  <circle cx="450" cy="450" r="285" stroke="url(#ring)" stroke-width="18" stroke-dasharray="14 14" stroke-opacity="0.85"/>
  <circle cx="450" cy="450" r="330" stroke="#38BDF8" stroke-width="8" stroke-dasharray="6 22" stroke-opacity="0.55"/>
  <text x="450" y="468" text-anchor="middle" fill="#F8FAFC" font-family="sans-serif" font-size="68" font-weight="900" letter-spacing="10">AUDIO</text>
</svg>`);

writeSvg("explosion-flash-burst.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
  <defs>
    <radialGradient id="exp1" cx="50%" cy="50%" r="48%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="22%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#F97316" stop-opacity="0.9"/><stop offset="78%" stop-color="#DC2626" stop-opacity="0.45"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="600" cy="450" r="410" fill="url(#exp1)"/>
  <g stroke="#FEF08A" stroke-width="8" stroke-linecap="round" stroke-opacity="0.75">
    <line x1="600" y1="450" x2="210" y2="180"/><line x1="600" y1="450" x2="980" y2="190"/>
    <line x1="600" y1="450" x2="180" y2="710"/><line x1="600" y1="450" x2="1030" y2="700"/>
    <line x1="600" y1="450" x2="600" y2="60"/><line x1="600" y1="450" x2="600" y2="840"/>
  </g>
</svg>`);

writeSvg("paper-rip-transition-edge.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <path d="M0 0 H815 L775 75 L825 160 L765 250 L835 340 L770 435 L845 530 L780 620 L830 715 L775 810 L820 900 H0 Z" fill="#F1E8D8"/>
  <path d="M815 0 L775 75 L825 160 L765 250 L835 340 L770 435 L845 530 L780 620 L830 715 L775 810 L820 900" fill="none" stroke="#FFFFFF" stroke-width="14"/>
</svg>`);

writeSvg("countdown-321-intro.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" fill="none">
  <circle cx="800" cy="450" r="300" stroke="#F8FAFC" stroke-width="8" stroke-opacity="0.85"/>
  <circle cx="800" cy="450" r="245" stroke="#F8FAFC" stroke-width="3" stroke-dasharray="16 12" stroke-opacity="0.5"/>
  <line x1="800" y1="70" x2="800" y2="830" stroke="#F8FAFC" stroke-width="3" stroke-opacity="0.4"/>
  <line x1="360" y1="450" x2="1240" y2="450" stroke="#F8FAFC" stroke-width="3" stroke-opacity="0.4"/>
  <text x="800" y="545" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="310" font-weight="900">3</text>
</svg>`);

writeSvg("facecam-neon-frame.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" fill="none">
  <defs><linearGradient id="fc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#06B6D4"/><stop offset="50%" stop-color="#A855F7"/><stop offset="100%" stop-color="#E11D48"/></linearGradient></defs>
  <rect x="44" y="44" width="1512" height="812" rx="34" stroke="url(#fc)" stroke-width="18"/>
  <rect x="68" y="68" width="1464" height="764" rx="22" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="3"/>
  <rect x="110" y="810" width="380" height="58" rx="14" fill="#0F172A" stroke="url(#fc)" stroke-width="4"/>
  <text x="300" y="849" text-anchor="middle" fill="#F8FAFC" font-family="monospace" font-size="28" font-weight="800" letter-spacing="4">LIVE STREAM CAM</text>
</svg>`);

writeSvg("lightning-bolt-vfx.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" fill="none">
  <path d="M510 30 L340 430 L485 450 L290 840 L450 855 L320 1170" stroke="#38BDF8" stroke-width="36" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.45"/>
  <path d="M510 30 L340 430 L485 450 L290 840 L450 855 L320 1170" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M390 440 L210 590 M360 760 L580 940" stroke="#67E8F9" stroke-width="10" stroke-linecap="round"/>
</svg>`);

writeSvg("fire-sparks-embers.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <g fill="#FB923C">
    <ellipse cx="180" cy="740" rx="16" ry="6" transform="rotate(-24 180 740)"/>
    <ellipse cx="340" cy="610" rx="22" ry="7" transform="rotate(-30 340 610)" fill="#FACC15"/>
    <ellipse cx="520" cy="480" rx="14" ry="5" transform="rotate(-18 520 480)"/>
    <ellipse cx="690" cy="790" rx="26" ry="8" transform="rotate(-35 690 790)" fill="#F97316"/>
    <ellipse cx="860" cy="360" rx="18" ry="6" transform="rotate(-28 860 360)" fill="#FEF08A"/>
    <ellipse cx="1040" cy="660" rx="24" ry="7" transform="rotate(-22 1040 660)"/>
    <ellipse cx="1220" cy="430" rx="20" ry="6" transform="rotate(-32 1220 430)" fill="#FACC15"/>
    <ellipse cx="1390" cy="720" rx="28" ry="9" transform="rotate(-25 1390 720)" fill="#EA580C"/>
    <circle cx="260" cy="310" r="7" fill="#FEF08A"/><circle cx="760" cy="220" r="9" fill="#FACC15"/>
    <circle cx="1150" cy="260" r="6" fill="#FB923C"/><circle cx="1460" cy="340" r="8" fill="#FEF08A"/>
  </g>
</svg>`);

writeSvg("lower-third-minimal-pro.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 260">
  <rect x="40" y="55" width="12" height="150" rx="6" fill="#E11D48"/>
  <rect x="66" y="55" width="760" height="150" rx="14" fill="#0F172A" fill-opacity="0.92" stroke="#334155" stroke-width="2"/>
  <text x="104" y="122" fill="#F8FAFC" font-family="sans-serif" font-size="48" font-weight="800">CREATOR NAME</text>
  <text x="104" y="172" fill="#94A3B8" font-family="monospace" font-size="28" letter-spacing="3">VIDEO EDITOR · MOTION DESIGNER</text>
</svg>`);

writeSvg("tiktok-ui-mockup-frame.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280" fill="none">
  <rect x="20" y="20" width="680" height="1240" rx="44" stroke="#F8FAFC" stroke-opacity="0.35" stroke-width="4"/>
  <text x="360" y="96" text-anchor="middle" fill="#F8FAFC" font-family="sans-serif" font-size="28" font-weight="700" opacity="0.85">Following   |   For You</text>
  <g fill="#F8FAFC" fill-opacity="0.85">
    <circle cx="640" cy="680" r="30"/><circle cx="640" cy="780" r="28"/><circle cx="640" cy="880" r="28"/><circle cx="640" cy="980" r="28"/>
  </g>
  <text x="48" y="1090" fill="#F8FAFC" font-family="sans-serif" font-size="30" font-weight="800">@yourhandle</text>
  <text x="48" y="1138" fill="#E2E8F0" font-family="sans-serif" font-size="24">Caption safe area preview #editing #reels</text>
</svg>`);

// ---- 4. 10 Textures & Grain SVGs ----
writeSvg("35mm-film-grain.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs><filter id="g35"><feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.7" intercept="-0.35"/><feFuncG type="linear" slope="1.7" intercept="-0.35"/><feFuncB type="linear" slope="1.7" intercept="-0.35"/></feComponentTransfer></filter></defs>
  <rect width="600" height="600" fill="#808080"/><rect width="600" height="600" filter="url(#g35)" opacity="0.88"/>
</svg>`);

writeSvg("16mm-heavy-grit.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs><filter id="g16"><feTurbulence type="turbulence" baseFrequency="0.38" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="2.2" intercept="-0.6"/><feFuncG type="linear" slope="2.2" intercept="-0.6"/><feFuncB type="linear" slope="2.2" intercept="-0.6"/></feComponentTransfer></filter></defs>
  <rect width="600" height="600" fill="#52525B"/><rect width="600" height="600" filter="url(#g16)" opacity="0.92"/>
</svg>`);

writeSvg("halftone-comic-dots.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="5.5" fill="#F43F5E" opacity="0.85"/><circle cx="0" cy="0" r="2.8" fill="#FB923C" opacity="0.55"/><circle cx="24" cy="24" r="2.8" fill="#FB923C" opacity="0.55"/></pattern></defs>
  <rect width="600" height="600" fill="#0F1117"/><rect width="600" height="600" fill="url(#dots)"/>
</svg>`);

writeSvg("motion-blueprint-grid.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <defs>
    <pattern id="sg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="1"/></pattern>
    <pattern id="bg" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="url(#sg)"/><path d="M 100 0 L 0 0 0 100" fill="none" stroke="#38BDF8" stroke-opacity="0.42" stroke-width="1.5"/></pattern>
  </defs>
  <rect width="800" height="600" fill="#07111E"/><rect width="800" height="600" fill="url(#bg)"/>
</svg>`);

writeSvg("crt-scanlines-overlay.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs><pattern id="scan" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="4" fill="#000000" fill-opacity="0.72"/><rect y="4" width="8" height="4" fill="#1E293B" fill-opacity="0.12"/></pattern></defs>
  <rect width="600" height="600" fill="url(#scan)"/>
</svg>`);

writeSvg("light-leak-warm-amber.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <radialGradient id="ll1" cx="18%" cy="48%" r="55%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="35%" stop-color="#F97316" stop-opacity="0.88"/><stop offset="72%" stop-color="#DC2626" stop-opacity="0.45"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>
    <radialGradient id="ll2" cx="85%" cy="22%" r="42%"><stop offset="0%" stop-color="#FDBA74" stop-opacity="0.85"/><stop offset="65%" stop-color="#EA580C" stop-opacity="0.3"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="675" fill="#050202"/>
  <rect width="1200" height="675" fill="url(#ll1)"/>
  <rect width="1200" height="675" fill="url(#ll2)"/>
</svg>`);

writeSvg("light-leak-prism-violet.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <radialGradient id="pv1" cx="25%" cy="35%" r="50%"><stop offset="0%" stop-color="#E879F9"/><stop offset="48%" stop-color="#7C3AED" stop-opacity="0.65"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>
    <radialGradient id="pv2" cx="76%" cy="62%" r="52%"><stop offset="0%" stop-color="#67E8F9"/><stop offset="45%" stop-color="#2563EB" stop-opacity="0.6"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="675" fill="#04050C"/>
  <rect width="1200" height="675" fill="url(#pv1)"/>
  <rect width="1200" height="675" fill="url(#pv2)"/>
</svg>`);

writeSvg("paper-kraft-grunge.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" result="noise"/><feDiffuseLighting in="noise" lighting-color="#E7D7BE" surfaceScale="2.2"><feDistantLight azimuth="45" elevation="55"/></feDiffuseLighting></filter></defs>
  <rect width="600" height="600" fill="#D6C2A3"/><rect width="600" height="600" filter="url(#paper)" opacity="0.82"/>
</svg>`);

writeSvg("carbon-tech-weave.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs><pattern id="cf" width="24" height="24" patternUnits="userSpaceOnUse">
    <rect width="24" height="24" fill="#0D0F14"/>
    <rect x="0" y="0" width="12" height="12" fill="#181C26"/><rect x="12" y="12" width="12" height="12" fill="#181C26"/>
    <path d="M0 12 L12 0 M12 24 L24 12" stroke="#334155" stroke-width="1.5" stroke-opacity="0.5"/>
  </pattern></defs>
  <rect width="600" height="600" fill="url(#cf)"/>
</svg>`);

writeSvg("starfield-nebula-bg.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
  <defs>
    <radialGradient id="neb1" cx="30%" cy="40%" r="45%"><stop offset="0%" stop-color="#3B82F6" stop-opacity="0.35"/><stop offset="100%" stop-color="#05070D" stop-opacity="0"/></radialGradient>
    <radialGradient id="neb2" cx="75%" cy="65%" r="42%"><stop offset="0%" stop-color="#EC4899" stop-opacity="0.28"/><stop offset="100%" stop-color="#05070D" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="675" fill="#05070D"/>
  <rect width="1200" height="675" fill="url(#neb1)"/>
  <rect width="1200" height="675" fill="url(#neb2)"/>
  <g fill="#FFFFFF">
    <circle cx="120" cy="90" r="2.2"/><circle cx="280" cy="190" r="1.4"/><circle cx="440" cy="70" r="2.6"/><circle cx="620" cy="240" r="1.8"/>
    <circle cx="790" cy="110" r="2.1"/><circle cx="960" cy="180" r="1.5"/><circle cx="1090" cy="95" r="2.4"/><circle cx="160" cy="430" r="1.7"/>
    <circle cx="340" cy="520" r="2.5"/><circle cx="510" cy="390" r="1.5"/><circle cx="690" cy="560" r="2.3"/><circle cx="880" cy="420" r="1.9"/>
    <circle cx="1040" cy="540" r="2.8"/><circle cx="1140" cy="340" r="1.6"/><circle cx="210" cy="610" r="2.0"/><circle cx="580" cy="130" r="1.3"/>
  </g>
</svg>`);

// ---- 5. 10 Meme & Graphic Stickers SVGs ----
writeSvg("to-be-continued-arrow.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 260">
  <defs><linearGradient id="af" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#D4B483"/><stop offset="100%" stop-color="#F6E7CB"/></linearGradient></defs>
  <path d="M220 35 L78 130 L220 225 L220 175 L880 175 L850 130 L880 85 L220 85 Z" fill="url(#af)" stroke="#1E140B" stroke-width="10" stroke-linejoin="round"/>
  <text x="242" y="150" fill="#1E140B" font-family="Georgia, serif" font-size="60" font-style="italic" font-weight="700" letter-spacing="2">To Be Continued</text>
</svg>`);

writeSvg("breaking-news-lower-third.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 280">
  <rect x="40" y="50" width="380" height="72" rx="6" fill="#DC2626"/>
  <circle cx="82" cy="86" r="12" fill="#FFFFFF"/>
  <text x="112" y="99" fill="#FFFFFF" font-family="sans-serif" font-size="38" font-weight="900" letter-spacing="3">BREAKING NEWS</text>
  <rect x="40" y="122" width="1200" height="102" rx="6" fill="#0F172A" fill-opacity="0.94" stroke="#E11D48" stroke-width="3"/>
  <rect x="40" y="122" width="14" height="102" fill="#FACC15"/>
  <text x="82" y="186" fill="#F8FAFC" font-family="sans-serif" font-size="44" font-weight="800">EDITOR FINDS PERFECT SFX IN 3 SECONDS</text>
</svg>`);

writeSvg("censored-black-bar.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 260">
  <rect x="40" y="55" width="820" height="150" rx="8" fill="#000000" stroke="#EF4444" stroke-width="10"/>
  <text x="450" y="155" text-anchor="middle" fill="#EF4444" font-family="monospace" font-size="88" font-weight="900" letter-spacing="14">CENSORED</text>
</svg>`);

writeSvg("thumbnail-red-arrow-circle.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" fill="none">
  <circle cx="720" cy="280" r="155" stroke="#EF4444" stroke-width="24"/>
  <path d="M90 120 Q290 130 460 245" stroke="#EF4444" stroke-width="28" stroke-linecap="round"/>
  <path d="M405 170 L505 268 L368 292" stroke="#EF4444" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`);

writeSvg("mission-passed-banner.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 320">
  <text x="500" y="140" text-anchor="middle" fill="#FACC15" stroke="#000000" stroke-width="12" paint-order="stroke" font-family="Impact, sans-serif" font-size="112" letter-spacing="6">MISSION PASSED!</text>
  <text x="500" y="232" text-anchor="middle" fill="#F8FAFC" stroke="#000000" stroke-width="8" paint-order="stroke" font-family="sans-serif" font-size="56" font-weight="900" letter-spacing="4">RESPECT +</text>
</svg>`);

writeSvg("plot-twist-stamp.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 340">
  <g transform="rotate(-7 450 170)">
    <rect x="70" y="75" width="760" height="190" rx="18" fill="#DC2626" fill-opacity="0.14" stroke="#EF4444" stroke-width="14" stroke-dasharray="28 8"/>
    <text x="450" y="205" text-anchor="middle" fill="#EF4444" font-family="Impact, sans-serif" font-size="118" letter-spacing="10">PLOT TWIST</text>
  </g>
</svg>`);

writeSvg("comic-speech-boom.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 500">
  <polygon points="450,25 530,130 680,75 645,205 830,240 675,320 735,445 550,390 450,475 350,390 165,445 225,320 70,240 255,205 220,75 370,130" fill="#FACC15" stroke="#0F172A" stroke-width="14" stroke-linejoin="round"/>
  <text x="450" y="275" text-anchor="middle" fill="#0F172A" font-family="Impact, sans-serif" font-size="88" letter-spacing="3">WAIT WHAT?!</text>
</svg>`);

writeSvg("warning-hazard-tape.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 220">
  <defs><pattern id="haz" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="80" fill="#FACC15"/><rect x="40" width="40" height="80" fill="#09090B"/></pattern></defs>
  <rect x="0" y="20" width="1200" height="180" fill="url(#haz)"/>
  <rect x="240" y="60" width="720" height="100" rx="8" fill="#09090B"/>
  <text x="600" y="128" text-anchor="middle" fill="#FACC15" font-family="monospace" font-size="52" font-weight="900" letter-spacing="6">CAUTION · HEAVY EDIT</text>
</svg>`);

writeSvg("rewind-vhs-icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 280">
  <rect x="30" y="40" width="840" height="200" rx="20" fill="#090D16" fill-opacity="0.88" stroke="#38BDF8" stroke-width="6"/>
  <polygon points="180,140 290,78 290,202" fill="#38BDF8"/>
  <polygon points="300,140 410,78 410,202" fill="#38BDF8"/>
  <text x="450" y="168" fill="#F8FAFC" font-family="monospace" font-size="84" font-weight="800" letter-spacing="8">REWIND</text>
</svg>`);

writeSvg("live-chat-alert-box.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 280">
  <rect x="35" y="40" width="890" height="200" rx="22" fill="#111827" fill-opacity="0.94" stroke="#A855F7" stroke-width="6"/>
  <rect x="70" y="75" width="170" height="44" rx="10" fill="#A855F7"/>
  <text x="155" y="106" text-anchor="middle" fill="#FFFFFF" font-family="monospace" font-size="24" font-weight="800">CLIP ALERT</text>
  <text x="70" y="182" fill="#F8FAFC" font-family="sans-serif" font-size="52" font-weight="800">NEW HIGHLIGHT STASHED!</text>
</svg>`);

// Reference frame for Live 3D LUT Grader
writeSvg("lut-reference-frame.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1E3A5F"/><stop offset="48%" stop-color="#4A6B8A"/>
      <stop offset="82%" stop-color="#E89A63"/><stop offset="100%" stop-color="#F7C98A"/>
    </linearGradient>
    <radialGradient id="sun" cx="68%" cy="56%" r="28%">
      <stop offset="0%" stop-color="#FFF7E0"/><stop offset="45%" stop-color="#F6A654" stop-opacity="0.75"/><stop offset="100%" stop-color="#F6A654" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="water" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#304A63"/><stop offset="100%" stop-color="#0E1722"/>
    </linearGradient>
    <linearGradient id="skin" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F1C3A4"/><stop offset="60%" stop-color="#D49573"/><stop offset="100%" stop-color="#8C523B"/>
    </linearGradient>
  </defs>
  <rect width="800" height="295" fill="url(#sky)"/>
  <rect width="800" height="295" fill="url(#sun)"/>
  <path d="M0 295 L130 190 L270 250 L430 165 L610 245 L720 195 L800 240 L800 295 Z" fill="#2A4744"/>
  <path d="M0 295 L90 235 L210 270 L360 225 L520 280 L680 230 L800 265 L800 295 Z" fill="#1F3B2E"/>
  <rect y="295" width="800" height="155" fill="url(#water)"/>
  <ellipse cx="544" cy="330" rx="140" ry="18" fill="#F8C27A" opacity="0.45"/>
  <ellipse cx="544" cy="370" rx="90" ry="10" fill="#F6A654" opacity="0.32"/>
  <rect x="60" y="210" width="44" height="85" fill="#1B2432"/><rect x="112" y="185" width="54" height="110" fill="#151E2B"/>
  <rect x="72" y="224" width="18" height="8" fill="#38BDF8"/><rect x="126" y="205" width="26" height="10" fill="#F43F5E"/><rect x="126" y="228" width="18" height="10" fill="#FACC15"/>
  <circle cx="285" cy="310" r="46" fill="url(#skin)"/>
  <path d="M225 450 C225 375 345 375 345 450 Z" fill="#334155"/>
  <g transform="translate(560, 398)">
    <rect x="0" y="0" width="32" height="26" rx="3" fill="#EF4444"/><rect x="36" y="0" width="32" height="26" rx="3" fill="#F59E0B"/>
    <rect x="72" y="0" width="32" height="26" rx="3" fill="#22C55E"/><rect x="108" y="0" width="32" height="26" rx="3" fill="#06B6D4"/>
    <rect x="144" y="0" width="32" height="26" rx="3" fill="#6366F1"/><rect x="180" y="0" width="32" height="26" rx="3" fill="#F8FAFC"/>
  </g>
</svg>`);

const files = fs.readdirSync(outDir);
const totalBytes = files.reduce(
  (sum, f) => sum + fs.statSync(path.join(outDir, f)).size,
  0
);
console.log(
  `Generated ${files.length} real studio assets (${(totalBytes / 1024).toFixed(1)} KB total) in ${outDir}`
);
