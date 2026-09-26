import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import BirthdayForm from '../components/calendar/BirthdayForm';
import BirthdayTable from '../components/calendar/BirthdayTable';
import { buttonClasses } from '../components/ui/buttonClasses';
import Panel from '../components/ui/Panel';
import { mockBirthdays } from '../data/mockBirthdays';
import { getBirthdaysForDate } from '../utils/birthday';
import { parseDateKey } from '../utils/date';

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

      <BirthdayForm />

      <BirthdayTable birthdays={getBirthdaysForDate(mockBirthdays, date)} />
    </Panel>
  );
}
