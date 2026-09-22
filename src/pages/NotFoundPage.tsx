import { Link } from 'react-router';
import { buttonClasses } from '../components/ui/buttonClasses';
import Panel from '../components/ui/Panel';

export default function NotFoundPage() {
  return (
    <Panel className="mx-auto mt-16 max-w-md text-center">
      <h2 className="mb-2 text-2xl font-semibold">Page not found</h2>
      <p className="mb-6 text-muted">This page does not exist.</p>
      <Link to="/" className={buttonClasses('primary')}>
        Back to stations
      </Link>
    </Panel>
  );
}
