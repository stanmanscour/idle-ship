let context: AudioContext | undefined;
let muted = false;

export function setMuted(value: boolean): void {
  muted = value;
}

/** À appeler depuis un geste du joueur : les navigateurs bloquent le son avant. */
export function unlockAudio(): void {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
}

function tone(type: OscillatorType, frequencies: number[], duration: number, volume: number): void {
  if (muted || context?.state !== 'running') return;
  const start = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  frequencies.forEach((frequency, i) => {
    const at = start + (duration * i) / Math.max(1, frequencies.length - 1);
    if (i === 0) oscillator.frequency.setValueAtTime(frequency, at);
    else oscillator.frequency.linearRampToValueAtTime(frequency, at);
  });
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export const sounds = {
  jump: () => tone('square', [180, 420], 0.12, 0.04),
  sprint: () => tone('sawtooth', [140, 520, 760], 0.35, 0.05),
  bell: () => tone('sine', [2100, 2090, 2100], 0.5, 0.06),
  scooter: () => tone('triangle', [180, 640, 720, 700], 0.9, 0.07),
  trophy: () => tone('square', [392, 523, 659, 784, 1047], 0.7, 0.05),
  coin: () => tone('square', [980, 1480], 0.09, 0.03),
  kill: () => tone('sawtooth', [260, 60], 0.16, 0.07),
  travel: () => tone('sine', [220, 440, 330, 880, 1320], 0.9, 0.12),
  hit: () => tone('triangle', [320, 90], 0.1, 0.12),
  poison: () => tone('sawtooth', [330, 290, 210, 140, 70], 0.8, 0.08),
  fell: () => tone('sawtooth', [130, 90, 28], 1.1, 0.12),
  buy: () => tone('square', [300, 600, 900], 0.2, 0.05),
  meow: () => tone('triangle', [620, 980, 520], 0.45, 0.09),
  moo: () => tone('sawtooth', [110, 165, 150, 90], 0.55, 0.08),
};
