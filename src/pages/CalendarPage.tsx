import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router';
import CalendarDay from '../components/calendar/CalendarDay';
import Button from '../components/ui/Button';
import FormError from '../components/ui/FormError';
import Panel from '../components/ui/Panel';
import { useBirthdays } from '../hooks/useBirthdays';
import { getBirthdaysForDate } from '../utils/birthday';
import {
  getCalendarDays,
  getMonthRange,
  parseMonthKey,
  toMonthKey,
} from '../utils/calendar';
import { toDateKey } from '../utils/date';

const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const legend = [
  { label: 'Free', className: 'bg-warning/25' },
  { label: '1 booking', className: 'bg-success/25' },
  { label: '2+ bookings', className: 'bg-danger/25' },
];

export default function CalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const today = new Date();
  const month =
    parseMonthKey(searchParams.get('month')) ??
    new Date(today.getFullYear(), today.getMonth(), 1);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const todayKey = toDateKey(today);

  const range = getMonthRange(year, monthIndex);
  const birthdays = useBirthdays(range.start, range.end);

  function changeMonth(offset: number) {
    setSearchParams({
      month: toMonthKey(new Date(year, monthIndex + offset, 1)),
    });
  }

  return (
    <Panel>
      <h2 className="mb-4 text-2xl font-semibold">Birthday Calendar</h2>

      <div className="mb-4 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
        >
          <ChevronLeft size={18} />
          <span className="max-sm:hidden">Prev</span>
        </Button>
        <h3 className="text-center text-xl font-semibold">
          {month.toLocaleDateString('en-GB', {
            month: 'long',
            year: 'numeric',
          })}
        </h3>
        <Button
          variant="ghost"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
        >
          <span className="max-sm:hidden">Next</span>
          <ChevronRight size={18} />
        </Button>
      </div>

      <div className="mb-4">
        <FormError message={birthdays.error ?? ''} />
      </div>

      <div className="mb-4 flex flex-wrap gap-4 text-sm text-muted">
        {legend.map(({ label, className }) => (
          <span key={label} className="flex items-center gap-2">
            <span className={`size-3 rounded-sm ${className}`} />
            {label}
          </span>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <div className="grid grid-cols-7 border-b border-border bg-black/20 py-2.5 text-center font-bold text-muted max-md:text-xs">
          {weekdays.map((weekday) => (
            <div key={weekday}>{weekday}</div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {getCalendarDays(year, monthIndex).map((day, index) => {
            if (day === null) {
              return (
                <div
                  key={`blank-${index}`}
                  className="min-h-24 border-r border-b border-border bg-black/10 max-md:min-h-14"
                />
              );
            }

            const dateKey = toDateKey(new Date(year, monthIndex, day));

            return (
              <CalendarDay
                key={dateKey}
                dateKey={dateKey}
                day={day}
                birthdays={getBirthdaysForDate(birthdays.data, dateKey)}
                isToday={dateKey === todayKey}
              />
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
