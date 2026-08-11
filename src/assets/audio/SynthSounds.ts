import Phaser from 'phaser';

type SynthFn = (ctx: AudioContext, dest: AudioNode) => void;

let bgmNode: AudioBufferSourceNode | null = null;
let bgmGain: GainNode | null = null;

export function resumeAudioContext(scene: Phaser.Scene): void {
  const ctx = (scene.sound as Phaser.Sound.WebAudioSoundManager)?.context;
  if (ctx && ctx.state === 'suspended') {
    ctx.resume();
  }
}

function makeBuffer(
  ctx: AudioContext,
  duration: number,
  render: (t: number, i: number) => number,
): AudioBuffer {
  const bufSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    d[i] = render(i / ctx.sampleRate, i);
  }
  return buf;
}

function playBuffer(
  ctx: AudioContext,
  dest: AudioNode,
  buf: AudioBuffer,
  volume: number,
): void {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const gain = ctx.createGain();
  gain.gain.value = Math.min(1, volume);
  src.connect(gain);
  gain.connect(dest);
  src.start();
}

export function playSynth(scene: Phaser.Scene, key: string, volume: number): void {
  const ctx = (scene.sound as Phaser.Sound.WebAudioSoundManager)?.context;
  if (!ctx || ctx.state === 'closed') return;
  if (ctx.state === 'suspended') ctx.resume();

  const SOUNDS: Record<string, SynthFn> = {
    pop: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.15, (t) => {
        const freq = 600 - t * 3000;
        return Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - t * 7) * 0.3;
      }), volume);
    },

    ding: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.4, (t) => {
        return (
          Math.sin(2 * Math.PI * 880 * t) * 0.4 +
          Math.sin(2 * Math.PI * 1320 * t) * 0.2 +
          Math.sin(2 * Math.PI * 1760 * t) * 0.1
        ) * Math.max(0, 1 - t * 3) * 0.3;
      }), volume);
    },

    sprinkle: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.3, (t) => {
        return (Math.random() * 2 - 1) * Math.max(0, 1 - t * 4) * 0.15;
      }), volume);
    },

    chime: (c, dest) => {
      const notes = [1047, 1319, 1568];
      playBuffer(c, dest, makeBuffer(c, 0.8, (t) => {
        let v = 0;
        notes.forEach((freq, n) => {
          const localT = t - n * 0.18;
          if (localT < 0 || localT >= 0.2) return;
          v += Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - localT / 0.2) * 0.16;
        });
        return v;
      }), volume);
    },

    giggle: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.7, (t) => {
        const localT = t % 0.28;
        const burst = Math.exp(-localT * 14);
        const freq = 900 + Math.sin(t * 20) * 200;
        return Math.sin(2 * Math.PI * freq * t) * burst * 0.16 * Math.max(0, 1 - t * 1.2);
      }), volume);
    },

    sparkle: (c, dest) => {
      const notes = [1319, 1568, 1976, 2637];
      playBuffer(c, dest, makeBuffer(c, 0.7, (t) => {
        let v = 0;
        notes.forEach((freq, n) => {
          const localT = t - n * 0.15;
          if (localT < 0 || localT >= 0.16) return;
          v += Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - localT / 0.16) * 0.14;
        });
        return v;
      }), volume);
    },

    magic: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 1.0, (t) => {
        const glide = 400 + t * 900;
        const trem = 0.5 + 0.5 * Math.sin(t * 40);
        return Math.sin(2 * Math.PI * glide * t) * trem * 0.14 * Math.max(0, 1 - t * 1.1);
      }), volume);
    },

    curse: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 1.4, (t) => {
        const freq = 180 + t * 300;
        const wob = 1 + 0.2 * Math.sin(t * 12);
        const env = Math.min(1, t * 8) * Math.max(0, 1 - (t - 1.0) * 3);
        return (Math.sin(2 * Math.PI * freq * wob * t) * 0.2 + (Math.random() - 0.5) * 0.06) * env;
      }), volume);
    },

    whoosh: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.5, (t) => {
        return (Math.random() * 2 - 1) * Math.min(1, t * 12) * Math.max(0, 1 - t * 3) * 0.18;
      }), volume);
    },

    snore: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 1.2, (t) => {
        const localT = t % 0.9;
        const env = Math.min(1, localT * 30) * Math.max(0, 1 - (localT - 0.5) * 2.2);
        const freq = 110 + Math.sin(t * 3) * 12;
        return Math.sin(2 * Math.PI * freq * t) * env * 0.16;
      }), volume);
    },

    fire: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.8, (t) => {
        const noise = (Math.random() * 2 - 1) * 0.2;
        const rumble = Math.sin(2 * Math.PI * (60 + t * 40) * t) * 0.16;
        return (noise + rumble) * Math.max(0, 1 - t * 1.2);
      }), volume);
    },

    thunder: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 1.0, (t) => {
        const noise = (Math.random() * 2 - 1) * 0.24;
        const low = Math.sin(2 * Math.PI * 55 * t) * 0.2;
        const env = Math.min(1, t * 20) * Math.max(0, 1 - t * 2.5);
        return (noise + low) * env;
      }), volume);
    },

    kiss: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.5, (t) => {
        const freq = 700 - t * 400;
        return Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - t * 6) * 0.2;
      }), volume);
    },

    heart: (c, dest) => {
      const notes = [880, 1319, 1760];
      playBuffer(c, dest, makeBuffer(c, 0.9, (t) => {
        let v = 0;
        notes.forEach((freq, n) => {
          const localT = t - n * 0.25;
          if (localT < 0 || localT >= 0.26) return;
          v += Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - localT / 0.26) * 0.15;
        });
        return v;
      }), volume);
    },

    sword: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.4, (t) => {
        const freq = 500 + t * 2500;
        return Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - t * 3.2) * 0.22;
      }), volume);
    },

    cheer: (c, dest) => {
      const notes = [659, 784, 988, 1319, 1568, 1976];
      playBuffer(c, dest, makeBuffer(c, 1.1, (t) => {
        let v = 0;
        notes.forEach((freq, n) => {
          const localT = t - n * 0.16;
          if (localT < 0 || localT >= 0.17) return;
          v += Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - localT / 0.17) * 0.13;
        });
        return v;
      }), volume);
    },

    yawn: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.9, (t) => {
        const freq = 500 - t * 300;
        return Math.sin(2 * Math.PI * freq * t) * Math.min(1, t * 6) * Math.max(0, 1 - t * 1.6) * 0.16;
      }), volume);
    },

    meow: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.6, (t) => {
        const glide = 700 + t * 800;
        return Math.sin(2 * Math.PI * glide * t) * Math.max(0, 1 - t * 2.2) * 0.2;
      }), volume);
    },

    button: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.08, (t) => {
        return Math.sin(2 * Math.PI * 800 * t) * Math.max(0, 1 - t * 15) * 0.25;
      }), volume);
    },

    fanfare: (c, dest) => {
      const notes = [523, 659, 784, 1047];
      playBuffer(c, dest, makeBuffer(c, 1.0, (t) => {
        let v = 0;
        notes.forEach((freq, n) => {
          const localT = t - n * 0.22;
          if (localT < 0 || localT >= 0.22) return;
          v += Math.sin(2 * Math.PI * freq * t) * Math.max(0, 1 - localT / 0.22) * 0.22;
        });
        return v;
      }), volume * 0.7);
    },

    coin: (c, dest) => {
      playBuffer(c, dest, makeBuffer(c, 0.15, (t) => {
        return (Math.sin(2 * Math.PI * 1200 * t) + Math.sin(2 * Math.PI * 1800 * t) * 0.3)
          * Math.max(0, 1 - t * 8) * 0.2;
      }), volume);
    },
  };

  const fn = SOUNDS[key];
  if (fn) {
    fn(ctx, ctx.destination);
  }
}

export function isWebAudio(scene: Phaser.Scene): boolean {
  try {
    return (scene.sound as Phaser.Sound.WebAudioSoundManager).context !== undefined;
  } catch {
    return false;
  }
}

function generateBgmMagical(ctx: AudioContext): Float32Array {
  const bpm = 90;
  const beatSec = 60 / bpm;
  const beats = 8;
  const sampleRate = ctx.sampleRate;
  const bufSize = Math.floor(sampleRate * beats * beatSec);
  const d = new Float32Array(bufSize);

  const melody = [
    { note: 523, beat: 0, dur: 1.5 },
    { note: 659, beat: 1, dur: 1 },
    { note: 784, beat: 2, dur: 1.5 },
    { note: 1047, beat: 3, dur: 1.5 },
    { note: 784, beat: 4, dur: 1.5 },
    { note: 659, beat: 5, dur: 1 },
    { note: 523, beat: 6, dur: 2 },
  ];
  for (const m of melody) {
    const start = Math.floor(m.beat * beatSec * sampleRate);
    const end = Math.floor((m.beat * beatSec + m.dur) * sampleRate);
    for (let i = start; i < Math.min(end, bufSize); i++) {
      const t = (i - start) / sampleRate;
      const env = Math.max(0, 1 - t / m.dur) * Math.min(1, t * 20);
      d[i] += Math.sin(2 * Math.PI * m.note * t) * env * 0.13;
    }
  }
  const pad = [262, 330, 392];
  for (const note of pad) {
    for (let i = 0; i < bufSize; i++) {
      const t = i / sampleRate;
      d[i] += Math.sin(2 * Math.PI * note * t) * 0.025;
    }
  }
  return d;
}

function generateBgmDanger(ctx: AudioContext): Float32Array {
  const bpm = 160;
  const beatSec = 60 / bpm;
  const beats = 8;
  const sampleRate = ctx.sampleRate;
  const bufSize = Math.floor(sampleRate * beats * beatSec);
  const d = new Float32Array(bufSize);

  const melody = [
    { note: 330, beat: 0, dur: 0.3 },
    { note: 311, beat: 0.3, dur: 0.3 },
    { note: 294, beat: 0.6, dur: 0.3 },
    { note: 330, beat: 1, dur: 0.5 },
    { note: 294, beat: 1.5, dur: 0.5 },
    { note: 262, beat: 2, dur: 0.3 },
    { note: 247, beat: 2.3, dur: 0.3 },
    { note: 262, beat: 2.6, dur: 0.4 },
    { note: 294, beat: 3, dur: 0.5 },
    { note: 330, beat: 3.5, dur: 0.5 },
    { note: 294, beat: 4, dur: 0.3 },
    { note: 262, beat: 4.3, dur: 0.3 },
    { note: 247, beat: 4.6, dur: 0.4 },
    { note: 220, beat: 5, dur: 1 },
    { note: 247, beat: 6, dur: 0.5 },
    { note: 262, beat: 6.5, dur: 1.5 },
  ];
  for (const m of melody) {
    const start = Math.floor(m.beat * beatSec * sampleRate);
    const end = Math.floor((m.beat * beatSec + m.dur) * sampleRate);
    for (let i = start; i < Math.min(end, bufSize); i++) {
      const t = (i - start) / sampleRate;
      const env = Math.max(0, 1 - t / m.dur) * Math.min(1, t * 30);
      d[i] += Math.sin(2 * Math.PI * m.note * t) * env * 0.12;
    }
  }
  const bass = [
    { note: 110, beat: 0, dur: 2 },
    { note: 123, beat: 2, dur: 2 },
    { note: 110, beat: 4, dur: 2 },
    { note: 98, beat: 6, dur: 2 },
  ];
  for (const b of bass) {
    const start = Math.floor(b.beat * beatSec * sampleRate);
    const end = Math.floor((b.beat * beatSec + b.dur) * sampleRate);
    for (let i = start; i < Math.min(end, bufSize); i++) {
      const t = (i - start) / sampleRate;
      d[i] += Math.sin(2 * Math.PI * b.note * t * 0.5) * 0.1;
    }
  }
  return d;
}

function generateBgmCalm(ctx: AudioContext): Float32Array {
  const bpm = 70;
  const beatSec = 60 / bpm;
  const beats = 8;
  const sampleRate = ctx.sampleRate;
  const bufSize = Math.floor(sampleRate * beats * beatSec);
  const d = new Float32Array(bufSize);

  const melody = [
    { note: 392, beat: 0, dur: 2 },
    { note: 440, beat: 2, dur: 1 },
    { note: 392, beat: 3, dur: 1.5 },
    { note: 330, beat: 4.5, dur: 1.5 },
    { note: 349, beat: 6, dur: 1 },
    { note: 392, beat: 7, dur: 1 },
  ];
  for (const m of melody) {
    const start = Math.floor(m.beat * beatSec * sampleRate);
    const end = Math.floor((m.beat * beatSec + m.dur) * sampleRate);
    for (let i = start; i < Math.min(end, bufSize); i++) {
      const t = (i - start) / sampleRate;
      const env = Math.max(0, 1 - t / m.dur) * Math.min(1, t * 5);
      d[i] += Math.sin(2 * Math.PI * m.note * t) * env * 0.12;
    }
  }
  const pad = [196, 262, 330];
  for (const note of pad) {
    for (let i = 0; i < bufSize; i++) {
      d[i] += Math.sin(2 * Math.PI * note * (i / sampleRate)) * 0.022;
    }
  }
  return d;
}

export function playBgmSynth(scene: Phaser.Scene, key: string, volume: number): void {
  const ctx = (scene.sound as Phaser.Sound.WebAudioSoundManager)?.context;
  if (!ctx || ctx.state === 'closed') return;
  if (ctx.state === 'suspended') ctx.resume();

  if (bgmNode) stopBgmSynth();

  let data: Float32Array | null = null;
  if (key === 'bgm-title') data = generateBgmMagical(ctx);
  else if (key === 'bgm-happy') data = generateBgmMagical(ctx);
  else if (key === 'bgm-danger') data = generateBgmDanger(ctx);
  else if (key === 'bgm-calm') data = generateBgmCalm(ctx);

  if (!data) return;

  const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
  buf.getChannelData(0).set(data);

  bgmGain = ctx.createGain();
  bgmGain.gain.value = volume * 0.8;

  bgmNode = ctx.createBufferSource();
  bgmNode.buffer = buf;
  bgmNode.loop = true;
  bgmNode.connect(bgmGain);
  bgmGain.connect(ctx.destination);
  bgmNode.start();
}

export function stopBgmSynth(): void {
  try {
    bgmNode?.stop();
    bgmNode?.disconnect();
    bgmGain?.disconnect();
  } catch { /* ignore */ }
  bgmNode = null;
  bgmGain = null;
}
