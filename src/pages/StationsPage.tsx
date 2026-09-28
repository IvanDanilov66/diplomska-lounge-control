import { useEffect, useRef, useState } from 'react';
import { useCurrentUser } from '../auth/AuthContext';
import StationCard, {
  type StationActions,
} from '../components/stations/StationCard';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import { useServerNow } from '../hooks/useServerNow';
import { useStations } from '../hooks/useStations';
import { useTabs } from '../hooks/useTabs';
import { serverNow } from '../services/serverClock';
import { changeSession, endSession } from '../services/stations';
import type { Station, StationSession } from '../types/station';
import {
  addMinutes,
  getTimerView,
  isFinished,
  pause,
  resolveStartTime,
  resume,
  setSessionTab,
  setStartTime,
  startStopwatch,
} from '../utils/timer';

function scrollToStation(stationId: string) {
  document
    .getElementById(`station-${stationId}`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

type SessionChange = (
  session: StationSession | null,
  now: number,
) => StationSession | null;

export default function StationsPage() {
  const user = useCurrentUser();
  const stations = useStations();
  const tabs = useTabs();
  const now = useServerNow();
  const [error, setError] = useState('');
  const endingSessions = useRef(new Set<string>());

  useEffect(() => {
    for (const station of stations.data) {
      const session = station.session;
      if (!session || !isFinished(session, now)) continue;

      const key = `${station.id}_${session.startedAt}`;
      if (endingSessions.current.has(key)) continue;

      endingSessions.current.add(key);
      endSession(station.id, session.startedAt, now, user.uid).catch((err) => {
        console.error(err);
        endingSessions.current.delete(key);
      });
    }
  }, [now, stations.data, user.uid]);

  function change(station: Station, makeNext: SessionChange) {
    setError('');

    changeSession(station.id, (session) =>
      makeNext(session, serverNow()),
    ).catch((err) => {
      console.error(err);
      setError(`Could not update ${station.name}.`);
    });
  }

  function actionsFor(station: Station): StationActions {
    return {
      addMinutes: (minutes, tabId) =>
        change(station, (s, n) => addMinutes(s, minutes, n, tabId)),
      startStopwatch: (tabId) =>
        change(station, (s, n) => s ?? startStopwatch(n, tabId)),
      pause: () => change(station, (s, n) => s && pause(s, n)),
      resume: () => change(station, (s, n) => s && resume(s, n)),
      selectTab: (tabId) =>
        change(station, (s) => s && setSessionTab(s, tabId)),
      setStartTime: (time) => {
        const startedAt = resolveStartTime(time, serverNow());
        if (startedAt !== null)
          change(station, (s, n) => s && setStartTime(s, startedAt, n));
      },
      stop: () => {
        const session = station.session;
        if (!session || !window.confirm(`Stop ${station.name}?`)) return;

        setError('');
        endSession(station.id, session.startedAt, serverNow(), user.uid).catch(
          (err) => {
            console.error(err);
            setError(`Could not stop ${station.name}.`);
          },
        );
      },
    };
  }

  const activeStations = stations.data.filter(
    (station) => station.session?.runningSince != null,
  );

  return (
    <>
      <div className="mb-4">
        <FormError message={error || (stations.error ?? '')} />
      </div>

      {activeStations.length > 0 && (
        <div className="mb-8 flex items-center gap-2 overflow-x-auto rounded-xl border border-border bg-card p-4 backdrop-blur-md">
          <span className="mr-4 shrink-0 font-semibold text-muted">
            Active Stations:
          </span>
          {activeStations.map((station) => (
            <Button
              key={station.id}
              variant="success"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              onClick={() => scrollToStation(station.id)}
            >
              <span className="size-2 animate-pulse rounded-full bg-success" />
              {station.name}
            </Button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6">
        {stations.data.map((station) => (
          <StationCard
            key={station.id}
            station={station}
            timer={getTimerView(station.session, now)}
            tabs={tabs.data}
            actions={actionsFor(station)}
          />
        ))}
        {stations.isLoading && (
          <p className="col-span-full p-8 text-center text-muted">Loading…</p>
        )}
        {!stations.isLoading && stations.data.length === 0 && (
          <p className="col-span-full p-8 text-center text-muted">
            No stations configured. Open Settings to add one.
          </p>
        )}
      </div>
    </>
  );
}
