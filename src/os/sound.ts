// Small synthesised UI sounds (no audio files needed). Volume is 0–100.

export type SoundName = "pop" | "notify" | "trash" | "login" | "error" | "send";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function playSound(name: SoundName, volume: number) {
  if (volume <= 0) return;
  const c = audio();
  if (!c) return;
  const master = (volume / 100) * 0.22;
  const now = c.currentTime;

  const tone = (freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = master) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const t0 = now + start;
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  };

  switch (name) {
    case "pop":
      tone(740, 0, 0.09, "triangle");
      tone(1180, 0.035, 0.09, "triangle", master * 0.6);
      break;
    case "notify":
      tone(1046.5, 0, 0.22);
      tone(1568, 0.08, 0.36, "sine", master * 0.8);
      break;
    case "login":
      [261.63, 392, 523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.015, 1.8, "sine", master * 0.35));
      break;
    case "error":
      tone(233, 0, 0.14, "square", master * 0.3);
      tone(196, 0.1, 0.2, "square", master * 0.3);
      break;
    case "send":
      {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(300, now);
        o.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(master * 0.6, now + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        o.connect(g).connect(c.destination);
        o.start(now);
        o.stop(now + 0.45);
      }
      break;
    case "trash": {
      const len = Math.floor(c.sampleRate * 0.45);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 1800;
      const g = c.createGain();
      g.gain.value = master * 1.4;
      src.connect(f).connect(g).connect(c.destination);
      src.start(now);
      break;
    }
  }
}
