import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useCurrentUser } from '../auth/AuthContext';
import BirthdayForm from '../components/calendar/BirthdayForm';
import BirthdayTable from '../components/calendar/BirthdayTable';
import { buttonClasses } from '../components/ui/buttonClasses';
import FormError from '../components/ui/FormError';
import Panel from '../components/ui/Panel';
import { useBirthdays } from '../hooks/useBirthdays';
import { useServerNow } from '../hooks/useServerNow';
import {
  addBirthday,
  deleteBirthday,
  updateBirthday,
} from '../services/birthdays';
import type { Birthday, BirthdayInput } from '../types/birthday';
import { canChangeBirthday } from '../utils/birthday';
import { getDayRange, parseDateKey } from '../utils/date';
import { formatClockTime } from '../utils/time';

export default function CalendarDayPage() {
  const { date = '' } = useParams();
  const day = parseDateKey(date);

  if (!day) {
    return (
      <Panel className="mx-auto max-w-xl text-center">
        <p className="mb-6 text-muted">"{date}" is not a valid date.</p>
        <Link to="/calendar" className={buttonClasses('primary')}>
          Back to calendar
        </Link>
      </Panel>
    );
  }

  const title = day.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Panel className="mx-auto max-w-5xl">
      <Link
        to={`/calendar?month=${date.slice(0, 7)}`}
        className={`${buttonClasses('ghost', 'sm')} mb-4`}
      >
        <ArrowLeft size={14} /> Back to Calendar
      </Link>

      <h2 className="mb-4 text-2xl font-semibold">Bookings for {title}</h2>

      <DayBookings dateKey={date} />
    </Panel>
  );
}

type DayBookingsProps = {
  dateKey: string;
};

function DayBookings({ dateKey }: DayBookingsProps) {
  const user = useCurrentUser();
  const now = useServerNow(60_000);
  const [editing, setEditing] = useState<Birthday | null>(null);
  const [actionError, setActionError] = useState('');

  const range = getDayRange(dateKey);
  const birthdays = useBirthdays(range.start, range.end);

  const isAdmin = user.role === 'admin';

  async function handleSave(input: BirthdayInput) {
    if (editing) {
      await updateBirthday(editing.id, input);
      setEditing(null);
    } else {
      await addBirthday(input, user.uid);
    }
  }

  async function handleDelete(birthday: Birthday) {
    const time = formatClockTime(birthday.startsAt);
    if (!window.confirm(`Delete ${birthday.childName}'s birthday at ${time}?`))
      return;

    setActionError('');

    try {
      await deleteBirthday(birthday.id);
      if (editing?.id === birthday.id) setEditing(null);
    } catch (err) {
      console.error(err);
      setActionError(`Could not delete ${birthday.childName}'s birthday.`);
    }
  }

  return (
    <>
      <BirthdayForm
        key={editing?.id ?? 'new'}
        dateKey={dateKey}
        birthday={editing}
        isAdmin={isAdmin}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />

      <div className="mb-4">
        <FormError message={birthdays.error ?? actionError} />
      </div>

      <BirthdayTable
        birthdays={birthdays.data}
        isLoading={birthdays.isLoading}
        canChange={(birthday) =>
          canChangeBirthday(birthday.startsAt, now, isAdmin)
        }
        onEdit={setEditing}
        onDelete={handleDelete}
      />
    </>
  );
}
