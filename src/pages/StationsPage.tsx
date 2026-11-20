import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCurrentUser } from '../auth/AuthContext';
import StationCard, {
  type StationActions,
} from '../components/stations/StationCard';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import ReasonDialog, {
  type ReasonRequest,
} from '../components/ui/ReasonDialog';
import PaidSessionDialog from '../components/stations/PaidSessionDialog';
import { useServerNow } from '../hooks/useServerNow';
import { useStations } from '../hooks/useStations';
import { useTabs } from '../hooks/useTabs';
import { useTimerSound } from '../contexts/TimerSoundContext';
import { serverNow } from '../services/serverClock';
import { calculateTimePrice } from '../utils/pricing';
import {
  changeSession,
  endSession,
  ReasonRequiredError,
} from '../services/stations';
import type { Station, StationSession } from '../types/station';
import {
  addMinutes,
  describeTimerChange,
  getRemainingMs,
  getTimerView,
  isFinished,
  isShortened,
  isStoppedEarly,
  pause,
  resolveStartTime,
  resume,
  setStartTime,
  startStopwatch,
  getBilledMinutes,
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
  const { soundOn, toggleSound } = useTimerSound();
  const [error, setError] = useState('');
  const [reasonRequest, setReasonRequest] = useState<ReasonRequest | null>(
    null,
  );
  const [paidEnd, setPaidEnd] = useState<{
    stationId: string;
    startedAt: number;
    amount: number;
    reason?: string;
  } | null>(null);
  const endingSessions = useRef(new Set<string>());
  const paidEnded = useRef(new Set<string>());

  const reasonRequired = user.role === 'employee';

  useEffect(() => {
    for (const station of stations.data) {
      const session = station.session;
      if (!session || !isFinished(session, now)) continue;

      const key = `${station.id}_${session.startedAt}`;
      if (endingSessions.current.has(key)) continue;

      if (session.paid) {
        endingSessions.current.add(key);
        endSession(station.id, session.startedAt, now, user).catch((err) => {
          console.error(err);
          endingSessions.current.delete(key);
        });
      }
      // Unpaid sessions wait for the staff to press Stop, which opens the payment dialog.
    }
  }, [now, stations.data, user]);

  function showError(err: unknown, message: string) {
    console.error(err);
    setError(
      err instanceof ReasonRequiredError
        ? `${message} It needs a reason, please try again.`
        : message,
    );
  }

  function change(station: Station, makeNext: SessionChange) {
    setError('');

    const at = serverNow();
    const before = station.session;
    const next = makeNext(before, at);
    const applyChange = (session: StationSession | null) =>
      makeNext(session, serverNow());

    if (before && next && isShortened(before, next, at)) {
      setReasonRequest({
        title: `Shorten ${station.name}`,
        message: `${describeTimerChange(before, next, at).detail}. This is saved in the history.`,
        confirmLabel: 'Save change',
        onConfirm: (reason) =>
          changeSession(station.id, applyChange, { reason, user }),
      });
      return;
    }

    changeSession(station.id, applyChange).catch((err) =>
      showError(err, `Could not update ${station.name}.`),
    );
  }

  function stop(station: Station) {
    const session = station.session;
    if (!session) return;

    setError('');
    const at = serverNow();

    if (isStoppedEarly(session, at)) {
      const minutesLeft = Math.ceil(getRemainingMs(session, at) / 60_000);

      if (!session.paid && session.tabId == null) {
        // Unpaid + stopped early: take the money after the staff confirms the reason.
        change(station, (s, n) => s && pause(s, n));
        setReasonRequest({
          title: `Stop ${station.name} early`,
          message: `${station.name} still has ${minutesLeft} min left. The planned time is still billed. This is saved in the history.`,
          confirmLabel: 'Stop',
          onConfirm: async (reason) =>
            setPaidEnd({
              stationId: station.id,
              startedAt: session.startedAt,
              amount: calculateTimePrice(getBilledMinutes(session, at), station.pricePerMinute),
              reason,
            }),
        });
        return;
      }

      setReasonRequest({
        title: `Stop ${station.name} early`,
        message: `${station.name} still has ${minutesLeft} min left. The planned time is still billed. This is saved in the history.`,
        confirmLabel: 'Stop',
        onConfirm: (reason) =>
          endSession(station.id, session.startedAt, serverNow(), user, {
            reason,
            user,
          }),
      });
      return;
    }

    // Sessions linked to a customer tab bill at checkout, so stop needs no money prompt.
    if (session.tabId != null) {
      if (!window.confirm(`Stop ${station.name}?`)) return;

      endSession(station.id, session.startedAt, at, user).catch((err) =>
        showError(err, `Could not stop the timer.`),
      );
      return;
    }

    if (!session.paid) {
      // Unpaid sessions collect the money before closing; freeze the timer while the dialog is open.
      change(station, (s, n) => s && pause(s, n));
      setPaidEnd({
        stationId: station.id,
        startedAt: session.startedAt,
        amount: calculateTimePrice(getBilledMinutes(session, at), station.pricePerMinute),
      });
      return;
    }

    if (!window.confirm(`Stop ${station.name}?`)) return;

    endSession(station.id, session.startedAt, at, user).catch((err) =>
      showError(err, `Could not stop ${station.name}.`),
    );
  }

  async function confirmPaidEnd() {
    if (!paidEnd) return;

    const stationId = paidEnd.stationId;
    const startedAt = paidEnd.startedAt;
    setPaidEnd(null);
    paidEnded.current.delete(`${stationId}_${startedAt}`);

    const station = stations.data.find((s) => s.id === stationId);
    const session = station?.session;
    const shouldLog = session != null && isStoppedEarly(session, serverNow());

    await endSession(
      stationId,
      startedAt,
      serverNow(),
      user,
      shouldLog ? { reason: paidEnd.reason ?? 'Payment collected', user } : null,
    ).catch((err) => {
      console.error(err);
      setError('Could not stop the timer.');
    });
  }

  function actionsFor(station: Station): StationActions {
    return {
      addMinutes: (minutes, tabId, paid) =>
        change(station, (s, n) => addMinutes(s, minutes, n, tabId, tabId ? false : paid)),
      startStopwatch: (tabId) =>
        change(station, (s, n) => s ?? startStopwatch(n, tabId)),
      setPaid: (paid: boolean) =>
        change(station, (s) => (s ? { ...s, paid } : s)),
      pause: () => change(station, (s, n) => s && pause(s, n)),
      resume: () => change(station, (s, n) => s && resume(s, n)),
      selectTab: (tabId) =>
        change(station, (s) => (s ? { ...s, tabId, paid: false } : s)),
      setStartTime: (time) => {
        const startedAt = resolveStartTime(time, serverNow());
        if (startedAt !== null)
          change(station, (s, n) => s && setStartTime(s, startedAt, n));
      },
      stop: () => stop(station),
    };
  }

  const activeStations = stations.data.filter(
    (station) => station.session?.runningSince != null,
  );

  return (
    <>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex-1">
          <FormError message={error || (stations.error ?? '')} />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0"
          onClick={toggleSound}
          aria-pressed={soundOn}
          title={soundOn ? 'Turn timer sounds off' : 'Turn timer sounds on'}
        >
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          Sound {soundOn ? 'on' : 'off'}
        </Button>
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

      <ReasonDialog
        request={reasonRequest}
        reasonRequired={reasonRequired}
        onClose={() => setReasonRequest(null)}
      />
      <PaidSessionDialog
        key={paidEnd ? `${paidEnd.stationId}_${paidEnd.startedAt}` : 'payment'}
        open={paidEnd !== null}
        amount={paidEnd?.amount ?? 0}
        onClose={() => setPaidEnd(null)}
        onConfirm={confirmPaidEnd}
      />
    </>
  );
}
