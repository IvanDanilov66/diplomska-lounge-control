import { Pause, Play, Plus, Square, Zap } from 'lucide-react';
import { useState } from 'react';
import type { Station, TimerView } from '../../types/station';
import type { Tab } from '../../types/tab';
import { formatAmount } from '../../utils/money';
import { calculateTimePrice } from '../../utils/pricing';
import { getStationStatus } from '../../utils/stationStatus';
import { formatTimer } from '../../utils/time';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Panel from '../ui/Panel';
import Select from '../ui/Select';
import StatusBadge from './StatusBadge';

export type StationActions = {
  addMinutes: (minutes: number, tabId: string | null, paid?: boolean) => void;
  startStopwatch: (tabId: string | null) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setStartTime: (time: string) => void;
  selectTab: (tabId: string | null) => void;
  setPaid: (paid: boolean) => void;
};

type StationCardProps = {
  station: Station;
  timer: TimerView;
  tabs: Tab[];
  actions: StationActions;
};

const quickAddMinutes = [5, 10, 15, 30];

export default function StationCard({
  station,
  timer,
  tabs,
  actions,
}: StationCardProps) {
  const [customMinutes, setCustomMinutes] = useState('');
  const [startTime, setStartTime] = useState('');
  const [idleTabId, setIdleTabId] = useState('');

  const status = getStationStatus(timer);
  const hasSession = timer.mode !== null;
  const sessionPaid = station.session?.paid ?? false;
  const showPaidToggle = timer.mode === 'countdown' && hasSession;
  const selectedTabId = hasSession ? (timer.tabId ?? '') : idleTabId;
  const tabForNewSession = idleTabId || null;
  const totalPrice = calculateTimePrice(
    timer.billedMinutes,
    station.pricePerMinute,
  );

  function handleCustomAdd() {
    const minutes = Number(customMinutes);
    if (!Number.isInteger(minutes) || minutes === 0) return;

    actions.addMinutes(minutes, tabForNewSession, tabForNewSession ? false : true);
    setCustomMinutes('');
  }

  function handleSetStart() {
    if (!startTime) return;

    actions.setStartTime(startTime);
    setStartTime('');
  }

  function handleTabChange(tabId: string) {
    if (hasSession) {
      actions.selectTab(tabId || null);
    } else {
      setIdleTabId(tabId);
    }
  }

  return (
    <Panel
      id={`station-${station.id}`}
      className="flex flex-col gap-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
    >
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-2xl font-semibold">{station.name}</h2>
          <span className="text-xs text-muted">
            {station.type} - {formatAmount(station.pricePerMinute)} MKD/min
          </span>
        </div>
        <StatusBadge status={status} />
      </div>

      <div
        className={`text-center text-[3.5rem] font-bold tracking-tight tabular-nums ${status === 'danger' ? 'text-danger' : ''}`}
      >
        {formatTimer(timer.seconds)}
      </div>

      <div className="grid grid-cols-4 gap-2 max-md:grid-cols-2">
        {quickAddMinutes.map((minutes) => (
          <Button
            key={minutes}
            variant="ghost"
            size="sm"
            onClick={() =>
              actions.addMinutes(minutes, tabForNewSession, tabForNewSession ? false : true)
            }
          >
            +{minutes}m
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          type="number"
          step={1}
          placeholder="Custom (min)"
          aria-label="Custom minutes"
          value={customMinutes}
          onChange={(e) => setCustomMinutes(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCustomAdd()}
        />
        <Button
          className="shrink-0"
          title="Add time"
          aria-label="Add time"
          onClick={handleCustomAdd}
        >
          <Plus size={18} />
        </Button>
      </div>

      {hasSession && (
        <div className="flex gap-2">
          <Input
            type="time"
            aria-label="Exact start time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            disabled={!timer.isRunning}
          />
          <Button
            className="shrink-0"
            onClick={handleSetStart}
            disabled={!startTime || !timer.isRunning}
          >
            Set start
          </Button>
        </div>
      )}

      <Select
        value={selectedTabId}
        onChange={(e) => handleTabChange(e.target.value)}
        aria-label="Customer tab"
      >
        <option value="">-- No Tab (Direct Pay) --</option>
        {tabs.map((tab) => (
          <option key={tab.id} value={tab.id}>
            {tab.customerName}
          </option>
        ))}
      </Select>

      <div className="flex justify-between rounded-lg bg-black/20 p-3 text-sm text-muted">
        <span>Time: {timer.billedMinutes} min</span>
        <span className="font-semibold text-success">
          Total: {formatAmount(totalPrice)} MKD
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {showPaidToggle && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => actions.setPaid(!sessionPaid)}
            aria-pressed={sessionPaid}
          >
            {sessionPaid ? (
              <span className="flex items-center gap-1 text-success">
                <Zap size={14} /> Paid
              </span>
            ) : (
              <span className="flex items-center gap-1 text-danger">
                <Zap size={14} /> Unpaid
              </span>
            )}
          </Button>
        )}
        {!hasSession && (
          <Button
            variant="success"
            className="border-dashed"
            onClick={() => actions.startStopwatch(tabForNewSession)}
          >
            <Play size={18} /> Start Free Time (Stopwatch)
          </Button>
        )}
        <div className="flex gap-2">
          {timer.isRunning ? (
            <Button variant="ghost" className="flex-1" onClick={actions.pause}>
              <Pause size={18} /> Pause
            </Button>
          ) : (
            <Button
              className="flex-1"
              disabled={!hasSession}
              onClick={actions.resume}
            >
              <Play size={18} /> Resume
            </Button>
          )}
          <Button
            variant="danger"
            className="flex-1"
            disabled={!hasSession}
            onClick={actions.stop}
          >
            <Square size={18} /> Stop
          </Button>
        </div>
      </div>
    </Panel>
  );
}
