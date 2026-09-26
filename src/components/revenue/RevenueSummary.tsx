import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import type { SaleCategory } from '../../types/sale';
import { formatAmount } from '../../utils/money';
import Button from '../ui/Button';

const categoryRows: {
  category: SaleCategory;
  label: string;
  className: string;
}[] = [
  { category: 'PS5', label: 'PS5', className: 'text-blue-400' },
  { category: 'VR', label: 'VR', className: 'text-warning' },
  { category: 'PC', label: 'PC', className: 'text-purple-400' },
  { category: 'products', label: 'Drinks & snacks', className: 'text-fg' },
  { category: 'birthday', label: 'Birthdays', className: 'text-pink-400' },
  { category: 'other', label: 'Other', className: 'text-muted' },
];

type RevenueSummaryProps = {
  total: number;
  totals: Record<SaleCategory, number>;
};

export default function RevenueSummary({ total, totals }: RevenueSummaryProps) {
  const [isVisible, setIsVisible] = useState(false);

  function display(amount: number) {
    return isVisible ? formatAmount(amount) : '****';
  }

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-6">
      <div>
        <div className="text-lg text-muted">Daily Total:</div>
        <div className="flex items-center gap-4 text-5xl font-bold text-success max-md:text-4xl">
          {display(total)} MKD
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsVisible(!isVisible)}
            aria-label={isVisible ? 'Hide amounts' : 'Show amounts'}
          >
            {isVisible ? <EyeOff size={24} /> : <Eye size={24} />}
          </Button>
        </div>
      </div>

      <dl className="flex min-w-56 flex-col gap-1 rounded-xl bg-black/20 p-4 max-md:w-full">
        {categoryRows.map(({ category, label, className }) => (
          <div key={category} className="flex justify-between gap-6">
            <dt className="text-muted">{label}</dt>
            <dd className={`font-semibold ${className}`}>
              {display(totals[category])} MKD
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
