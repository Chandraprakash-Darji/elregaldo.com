// Tiny synthesized mechanical sounds (no audio files): a filtered noise burst, optionally with a low thump or a ring.
let ctx: AudioContext | undefined;
let noise: AudioBuffer | undefined;

function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

interface Click {
  /** Band-pass centre of the noise burst, Hz. */
  freq?: number;
  /** Seconds until the burst has faded. */
  decay?: number;
  gain?: number;
  /** Low sine thump under the click, Hz (0 = none). */
  thump?: number;
  /** Metallic ring after the click, Hz (0 = none). */
  ring?: number;
  /** Start this many seconds from now. */
  at?: number;
}

export function click({
  freq = 3000,
  decay = 0.03,
  gain = 0.25,
  thump = 0,
  ring = 0,
  at = 0,
}: Click = {}) {
  try {
    const ac = audio();
    const t = ac.currentTime + at;
    const out = ac.createGain();
    out.connect(ac.destination);

    const src = ac.createBufferSource();
    src.buffer = noise!;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 1.2;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    src.connect(bp).connect(g).connect(out);
    src.start(t);
    src.stop(t + decay + 0.02);

    for (const [hz, len, level, type] of [
      [thump, 0.09, gain * 1.6, 'sine'],
      [ring, 0.35, gain * 0.18, 'triangle'],
    ] as const) {
      if (!hz) continue;
      const o = ac.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(hz, t);
      if (type === 'sine')
        o.frequency.exponentialRampToValueAtTime(hz * 0.55, t + len);
      const og = ac.createGain();
      og.gain.setValueAtTime(level, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(og).connect(out);
      o.start(t);
      o.stop(t + len + 0.02);
    }
  } catch {
    // no audio (blocked or unsupported): stay silent
  }
}
