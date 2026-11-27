let context = null;
let muted = false;
let unlocked = false;

function ensure() {
  if (!unlocked) return null;
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, duration, type = 'sine', volume = 0.045, delay = 0, endFrequency = frequency) {
  const ctx = ensure();
  if (!ctx || muted) return;
  const now = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now); oscillator.stop(now + duration + 0.03);
}

function noise(duration = 0.18, volume = 0.06, filterFrequency = 1400) {
  const ctx = ensure();
  if (!ctx || muted) return;
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
  filter.type = 'lowpass'; filter.frequency.value = filterFrequency; gain.gain.value = volume;
  source.buffer = buffer; source.connect(filter).connect(gain).connect(ctx.destination); source.start();
}

export function createAudio() {
  return {
    prime() { unlocked = true; return ensure(); },
    toggleMute() { muted = !muted; unlocked = true; ensure(); return muted; },
    jump() { tone(310, 0.09, 'square', 0.035, 0, 180); tone(250, 0.12, 'square', 0.03, 0.1, 130); },
    pickup() { tone(640, 0.11, 'sine', 0.045); tone(900, 0.15, 'sine', 0.045, 0.1); },
    hit() { tone(95, 0.25, 'triangle', 0.08, 0, 45); noise(0.14, 0.035, 550); },
    knife() { noise(0.22, 0.035, 2200); tone(220, 0.12, 'sawtooth', 0.025, 0.05, 110); },
    oven() { noise(0.32, 0.07, 750); tone(75, 0.34, 'sawtooth', 0.05, 0, 42); },
    surge() { tone(180, 0.12, 'sawtooth', 0.045, 0, 90); },
    clear() { tone(520, 0.15, 'sine', 0.05); tone(660, 0.15, 'sine', 0.05, 0.13); tone(820, 0.2, 'sine', 0.05, 0.26); },
    escaped() { [523, 659, 784, 1047, 1318].forEach((f, i) => tone(f, 0.23, 'sine', 0.055, i * 0.11)); },
    caught() { [330, 245, 165].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.14)); },
  };
}
