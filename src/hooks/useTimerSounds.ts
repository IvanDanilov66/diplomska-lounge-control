import { useEffect, useRef, useState } from 'react';
import { playAlert, unlockSound } from '../lib/sound';
import type { Station, TimerView } from '../types/station';
import { getTimerView } from '../utils/timer';
import { getTimerAlert } from '../utils/timerAlert';

const STORAGE_KEY = 'lounge-sound-on';

function readSoundSetting(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function useTimerSounds(stations: Station[], now: number) {
  const [soundOn, setSoundOn] = useState(readSoundSetting);
  const lastViews = useRef(new Map<string, TimerView>());

  useEffect(() => {
    document.addEventListener('pointerdown', unlockSound);
    return () => document.removeEventListener('pointerdown', unlockSound);
  }, []);

  useEffect(() => {
    for (const station of stations) {
      const view = getTimerView(station.session, now);
      const alert = getTimerAlert(
        lastViews.current.get(station.id) ?? null,
        view,
      );

      if (alert && soundOn) playAlert(alert);
      lastViews.current.set(station.id, view);
    }
  }, [stations, now, soundOn]);

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    unlockSound();

    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // Private mode: the choice just isn't remembered.
    }
  }

  return { soundOn, toggleSound };
}
