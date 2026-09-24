import { Pause, Play, Plus, Square } from 'lucide-react';
import type { Station, TimerView } from '../../types/station';
import type { Tab } from '../../types/tab';
import { formatAmount } from '../../utils/money';
import { getStationStatus } from '../../utils/stationStatus';
import { formatTimer } from '../../utils/time';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Panel from '../ui/Panel';
import Select from '../ui/Select';
import StatusBadge from './StatusBadge';

type StationCardProps = {
  station: Station;
  timer: TimerView;
  tabs: Tab[];
};

const quickAddMinutes = [5, 10, 15, 30];

export default function StationCard({
  station,
  timer,
  tabs,
}: StationCardProps) {
  const status = getStationStatus(timer);
  const hasSession = timer.mode !== null;
  const totalPrice = timer.billedMinutes * station.pricePerMinute;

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
          <Button key={minutes} variant="ghost" size="sm">
            +{minutes}m
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input type="number" placeholder="Custom (min)" />
        <Button className="shrink-0" title="Add time" aria-label="Add time">
          <Plus size={18} />
        </Button>
      </div>

      {timer.isRunning && (
        <div className="flex gap-2">
          <Input type="time" aria-label="Exact start time" />
          <Button className="shrink-0">Set start</Button>
        </div>
      )}

      <Select defaultValue={timer.tabId ?? ''} aria-label="Customer tab">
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
        {!hasSession && (
          <Button variant="success" className="border-dashed">
            <Play size={18} /> Start Free Time (Stopwatch)
          </Button>
        )}
        <div className="flex gap-2">
          {timer.isRunning ? (
            <Button variant="ghost" className="flex-1">
              <Pause size={18} /> Pause
            </Button>
          ) : (
            <Button className="flex-1" disabled={!hasSession}>
              <Play size={18} /> Resume
            </Button>
          )}
          <Button
            variant="danger"
            className="flex-1"
            disabled={timer.billedMinutes === 0}
          >
            <Square size={18} /> Stop
          </Button>
        </div>
      </div>
    </Panel>
  );
}
