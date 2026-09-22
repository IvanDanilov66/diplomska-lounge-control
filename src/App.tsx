import { BarChart3, Gamepad2, Settings, Users } from 'lucide-react';
import Button from './components/ui/Button';
import Input from './components/ui/Input';
import Panel from './components/ui/Panel';

function App() {
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h1 className="flex items-center gap-3 bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-4xl font-extrabold text-transparent">
          <Gamepad2 size={36} className="text-blue-400" />
          Lounge Control
        </h1>
        <nav className="flex gap-4">
          <Button variant="ghost">
            <Users size={20} /> Customer Tabs
          </Button>
          <Button variant="ghost">
            <BarChart3 size={20} /> Daily Revenue
          </Button>
          <Button variant="ghost">
            <Settings size={20} /> Settings
          </Button>
        </nav>
      </header>

      <Panel className="flex max-w-md flex-col gap-4">
        <h2 className="text-2xl font-semibold">Style guide</h2>
        <Input placeholder="Custom (min)" />
        <div className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Panel>
    </>
  );
}

export default App;
