import type { TimerAlert } from '../utils/timerAlert';

let audio: AudioContext | null = null;

// Browsers only allow sound after the user has touched the page once.
// We call this on every tap, so the first tap switches sound on.
export function unlockSound(): void {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
  } catch (error) {
    console.warn('Sound is not available in this browser.', error);
  }
}

function playTone(
  steps: { frequency: number; at: number }[],
  volume: number,
  lengthSeconds: number,
): void {
  if (!audio || audio.state !== 'running') return;

  const start = audio.currentTime;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = 'square';
  for (const step of steps) {
    oscillator.frequency.setValueAtTime(step.frequency, start + step.at);
  }
  gain.gain.setValueAtTime(volume, start);

  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + lengthSeconds);
}

export function playAlert(alert: TimerAlert): void {
  if (alert === 'tick') {
    playTone([{ frequency: 880, at: 0 }], 0.05, 0.15);
  } else {
    playTone(
      [
        { frequency: 440, at: 0 },
        { frequency: 554.37, at: 0.2 },
      ],
      0.1,
      1,
    );
  }
}
