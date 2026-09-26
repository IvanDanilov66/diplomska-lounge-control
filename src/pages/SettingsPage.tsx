import ProductSettings from '../components/settings/ProductSettings';
import StationSettings from '../components/settings/StationSettings';
import { mockProducts } from '../data/mockProducts';
import { mockStations } from '../data/mockStations';
import { sortByOrder } from '../utils/station';

export default function SettingsPage() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <StationSettings stations={sortByOrder(mockStations)} />
      <ProductSettings products={mockProducts} />
    </div>
  );
}
