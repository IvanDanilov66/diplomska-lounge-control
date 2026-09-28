import StationCard from '../components/stations/StationCard';
import Button from '../components/ui/Button';
import { idleTimer, mockStations, mockTimers } from '../data/mockStations';
import { useTabs } from '../hooks/useTabs';
import { sortByOrder } from '../utils/station';

function scrollToStation(stationId: string) {
  document
    .getElementById(`station-${stationId}`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

export default function StationsPage() {
  const tabs = useTabs();
  const stations = sortByOrder(mockStations);
  const activeStations = stations.filter(
    (station) => mockTimers[station.id]?.isRunning,
  );

  return (
    <>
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
        {stations.map((station) => (
          <StationCard
            key={station.id}
            station={station}
            timer={mockTimers[station.id] ?? idleTimer}
            tabs={tabs.data}
          />
        ))}
        {stations.length === 0 && (
          <p className="col-span-full p-8 text-center text-muted">
            No stations configured. Open Settings to add one.
          </p>
        )}
      </div>
    </>
  );
}
