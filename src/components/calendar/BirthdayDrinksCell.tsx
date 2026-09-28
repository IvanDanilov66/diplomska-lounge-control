import { Link } from 'react-router';
import { useBirthdayDrinks } from '../../hooks/useBirthdayDrinks';
import { summarizeDrinks } from '../../utils/birthday';
import { formatAmount } from '../../utils/money';

type BirthdayDrinksCellProps = {
  birthdayId: string;
};

export default function BirthdayDrinksCell({
  birthdayId,
}: BirthdayDrinksCellProps) {
  const drinks = useBirthdayDrinks(birthdayId);
  const summary = summarizeDrinks(drinks.data);

  return (
    <Link
      to={`/tabs/birthday/${birthdayId}`}
      className="whitespace-nowrap underline-offset-2 hover:underline"
    >
      {summary.count} drinks
      {summary.count > 0 && (
        <span className="block text-xs text-muted">
          {formatAmount(summary.value)} MKD value
        </span>
      )}
    </Link>
  );
}
