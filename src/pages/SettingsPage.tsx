import ProductSettings from '../components/settings/ProductSettings';
import StationSettings from '../components/settings/StationSettings';
import FormError from '../components/ui/FormError';
import { useProducts } from '../hooks/useProducts';
import { useStations } from '../hooks/useStations';

export default function SettingsPage() {
  const stations = useStations();
  const products = useProducts();
  const loadError = stations.error ?? products.error ?? '';

  return (
    <div className="flex flex-col gap-6">
      <FormError message={loadError} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <StationSettings
          stations={stations.data}
          isLoading={stations.isLoading}
        />
        <ProductSettings
          products={products.data}
          isLoading={products.isLoading}
        />
      </div>
    </div>
  );
}
