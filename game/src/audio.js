// Gobble Run — all sound is synthesized with WebAudio: no audio files, no
// network. The context is created on the first user gesture, so the page stays
// silent until the player starts.
export function createAudio() {
  let context = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return context;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.35;
    master.connect(context.destination);
    return context;
  }

  function tone({ type = 'sine', from = 440, to = null, at = 0, dur = 0.15, vol = 0.5 }) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function noise({ at = 0, dur = 0.12, vol = 0.4, low = 400 }) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + at;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  return {
    unlock() { ensure(); },
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    click() { tone({ type: 'triangle', from: 660, to: 880, dur: 0.07, vol: 0.35 }); },
    jump() { tone({ type: 'square', from: 280, to: 640, dur: 0.16, vol: 0.22 }); },
    whoosh() {
      // A quick duck under the cleaver: a short band of filtered noise.
      if (muted) return;
      const ctx = ensure();
      if (!ctx) return;
      const start = ctx.currentTime;
      const length = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, start);
      filter.frequency.exponentialRampToValueAtTime(500, start + 0.14);
      const gain = ctx.createGain();
      gain.gain.value = 0.25;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(start);
    },
    pickup() {
      tone({ type: 'sine', from: 880, dur: 0.09, vol: 0.4 });
      tone({ type: 'sine', from: 1318, at: 0.07, dur: 0.12, vol: 0.4 });
    },
    hit() {
      noise({ dur: 0.18, vol: 0.6, low: 900 });
      tone({ type: 'sawtooth', from: 160, to: 60, dur: 0.25, vol: 0.4 });
    },
    gobble() {
      // A turkey's gobble: four fast pitch wobbles on a low sawtooth.
      for (let i = 0; i < 4; i += 1) {
        tone({ type: 'sawtooth', from: 300 - i * 30, to: 180 - i * 20, at: i * 0.09, dur: 0.1, vol: 0.28 });
      }
    },
    stageUp() {
      tone({ type: 'triangle', from: 523, dur: 0.1, vol: 0.35 });
      tone({ type: 'triangle', from: 659, at: 0.09, dur: 0.1, vol: 0.35 });
      tone({ type: 'triangle', from: 784, at: 0.18, dur: 0.16, vol: 0.35 });
    },
    caught() {
      tone({ type: 'sawtooth', from: 392, to: 370, dur: 0.22, vol: 0.4 });
      tone({ type: 'sawtooth', from: 311, to: 294, at: 0.2, dur: 0.22, vol: 0.4 });
      tone({ type: 'sawtooth', from: 233, to: 110, at: 0.4, dur: 0.5, vol: 0.45 });
      noise({ at: 0.05, dur: 0.3, vol: 0.3, low: 500 });
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((note, i) => {
        tone({ type: 'triangle', from: note, at: i * 0.11, dur: 0.16, vol: 0.4 });
      });
    },
  };
}
