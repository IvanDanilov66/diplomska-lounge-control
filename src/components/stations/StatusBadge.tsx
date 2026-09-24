import type { StationStatus } from '../../utils/stationStatus';

const badgeStyles: Record<StationStatus, { label: string; className: string }> =
  {
    idle: { label: 'Idle', className: 'bg-slate-400/20 text-muted' },
    paused: { label: 'Paused', className: 'bg-slate-400/20 text-muted' },
    active: { label: 'Active', className: 'bg-success/20 text-success' },
    free: { label: 'Free time', className: 'bg-success/20 text-success' },
    warning: {
      label: '< 5 min',
      className: 'bg-warning/20 text-warning animate-pulse',
    },
    danger: {
      label: '< 1 min',
      className: 'bg-danger/20 text-danger animate-pulse-fast',
    },
  };

type StatusBadgeProps = {
  status: StationStatus;
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const { label, className } = badgeStyles[status];

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase ${className}`}
    >
      {label}
    </span>
  );
}
