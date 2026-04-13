// Retro 8-bit sound effects using Web Audio API
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

/** Sword slash — sharp descending noise burst */
export function playSwordSlash() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  // White noise burst for the slash
  const bufferSize = ctx.sampleRate * 0.15;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  // Bandpass filter for metallic tone
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(3000, now);
  filter.frequency.exponentialRampToValueAtTime(800, now + 0.12);
  filter.Q.value = 2;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.4, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

  noise.connect(filter).connect(noiseGain).connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.15);

  // High-pitched descending tone for the "swing"
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(1200, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.2, now);
  oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

  osc.connect(oscGain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

/** Impact hit — punchy thud when sword connects */
export function playHitImpact() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  // Low frequency thump
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

  // Distortion for crunch
  const distortion = ctx.createWaveShaper();
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 256 - 1;
    curve[i] = (Math.PI + 4) * x / (Math.PI + 4 * Math.abs(x));
  }
  distortion.curve = curve;

  osc.connect(distortion).connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);

  // Noise crack
  const bufLen = ctx.sampleRate * 0.05;
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    d[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
  }
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = buf;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.3, now);
  nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
  noiseSrc.connect(nGain).connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.06);
}

/** Parallax whoosh — rising sweep for the transition */
export function playParallaxTransition() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  // Rising sweep
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(80, now);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.4);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.7);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.15);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.8);

  // Wind noise layer
  const bufLen = ctx.sampleRate * 0.7;
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const env = Math.sin((i / bufLen) * Math.PI);
    d[i] = (Math.random() * 2 - 1) * env;
  }
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(2000, now + 0.4);
  filter.frequency.exponentialRampToValueAtTime(600, now + 0.7);
  filter.Q.value = 1;

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0, now);
  nGain.gain.linearRampToValueAtTime(0.15, now + 0.2);
  nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

  noiseSrc.connect(filter).connect(nGain).connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.7);
}

/** Menu select confirmation chime */
export function playSelectChime() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  const notes = [523, 659, 784]; // C5, E5, G5 arpeggio
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.06 + 0.2);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now + i * 0.06);
    osc.stop(now + i * 0.06 + 0.2);
  });
}

/** Chest opening — creaky wood + magical sparkle */
export function playChestOpen() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  // Creaky hinge — low frequency sweep
  const creak = ctx.createOscillator();
  creak.type = "sawtooth";
  creak.frequency.setValueAtTime(60, now);
  creak.frequency.exponentialRampToValueAtTime(180, now + 0.2);
  creak.frequency.exponentialRampToValueAtTime(90, now + 0.35);

  const creakGain = ctx.createGain();
  creakGain.gain.setValueAtTime(0.15, now);
  creakGain.gain.linearRampToValueAtTime(0.25, now + 0.15);
  creakGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

  creak.connect(creakGain).connect(ctx.destination);
  creak.start(now);
  creak.stop(now + 0.4);

  // Magic sparkle — ascending arpeggio
  const sparkleNotes = [440, 554, 659, 880];
  sparkleNotes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    const t = now + 0.15 + i * 0.08;
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);

    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  });

  // Shimmer noise
  const bufLen = ctx.sampleRate * 0.3;
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI) * 0.5;
  }
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = buf;

  const hpf = ctx.createBiquadFilter();
  hpf.type = "highpass";
  hpf.frequency.value = 4000;

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.1, now + 0.1);
  nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

  noiseSrc.connect(hpf).connect(nGain).connect(ctx.destination);
  noiseSrc.start(now + 0.1);
  noiseSrc.stop(now + 0.45);

  // Footstep dash sound
}

/** Quick footstep dash — rapid taps */
export function playDashSteps() {
  const ctx = getCtx();
  const now = ctx.currentTime;

  for (let i = 0; i < 4; i++) {
    const t = now + i * 0.06;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = 100 + Math.random() * 40;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.04);

    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.04);
  }
}
