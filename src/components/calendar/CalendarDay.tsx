import { Link } from 'react-router';
import type { Birthday } from '../../types/birthday';
import { formatClockTime } from '../../utils/time';

const bookingColours = ['bg-warning/25', 'bg-success/25', 'bg-danger/25'];

type CalendarDayProps = {
  dateKey: string;
  day: number;
  birthdays: Birthday[];
  isToday: boolean;
};

export default function CalendarDay({
  dateKey,
  day,
  birthdays,
  isToday,
}: CalendarDayProps) {
  const colour = bookingColours[Math.min(birthdays.length, 2)];

  return (
    <Link
      to={`/calendar/${dateKey}`}
      className={`min-h-24 border-r border-b border-border p-2 transition max-md:min-h-14 max-md:p-1 hover:brightness-150 ${colour} ${isToday ? 'ring-2 ring-accent ring-inset' : ''}`}
    >
      <div className="mb-1 text-right font-bold text-muted">{day}</div>

      {birthdays.map((birthday) => {
        const time = formatClockTime(birthday.startsAt);

        return (
          <div
            key={birthday.id}
            title={`${time} - ${birthday.childName} (${birthday.childAge})`}
            className="mb-1 truncate rounded border border-border bg-black/50 px-1.5 py-1 text-xs max-md:hidden"
          >
            {time} | {birthday.childName}
          </div>
        );
      })}

      {birthdays.length > 0 && (
        <div className="text-center text-sm font-bold md:hidden">
          {birthdays.length}
        </div>
      )}
    </Link>
  );
}
