import { Edit2, Trash2 } from 'lucide-react';
import type { Birthday } from '../../types/birthday';
import { getBirthdayPrice } from '../../utils/birthday';
import { formatClockTime } from '../../utils/time';
import Button from '../ui/Button';
import { Table, Td, Th } from '../ui/Table';
import BirthdayDrinksCell from './BirthdayDrinksCell';

type BirthdayTableProps = {
  birthdays: Birthday[];
  isLoading: boolean;
  canChange: (birthday: Birthday) => boolean;
  onEdit: (birthday: Birthday) => void;
  onDelete: (birthday: Birthday) => void;
};

export default function BirthdayTable({
  birthdays,
  isLoading,
  canChange,
  onEdit,
  onDelete,
}: BirthdayTableProps) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Time</Th>
          <Th>Child (Age)</Th>
          <Th>Guests</Th>
          <Th>Parent (Phone)</Th>
          <Th>3D Present</Th>
          <Th>Description</Th>
          <Th>Price</Th>
          <Th>Drinks</Th>
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {birthdays.map((birthday) => {
          const locked = !canChange(birthday);
          const lockedTitle = locked
            ? 'The party has started. Only an admin can change it.'
            : undefined;

          return (
            <tr key={birthday.id}>
              <Td>{formatClockTime(birthday.startsAt)}</Td>
              <Td>
                {birthday.childName} ({birthday.childAge})
              </Td>
              <Td>{birthday.childCount} kids</Td>
              <Td>
                {birthday.parentName} {birthday.phone && `(${birthday.phone})`}
              </Td>
              <Td>{birthday.present3d || '-'}</Td>
              <Td>{birthday.description || '-'}</Td>
              <Td className="whitespace-nowrap">
                {getBirthdayPrice(birthday)} MKD
                {birthday.priceOverride !== null && (
                  <span className="block text-xs text-warning">
                    set by admin
                  </span>
                )}
              </Td>
              <Td>
                <BirthdayDrinksCell birthdayId={birthday.id} />
              </Td>
              <Td>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    aria-label={`Edit ${birthday.childName}'s birthday`}
                    title={lockedTitle}
                    disabled={locked}
                    onClick={() => onEdit(birthday)}
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    aria-label={`Delete ${birthday.childName}'s birthday`}
                    title={lockedTitle}
                    disabled={locked}
                    onClick={() => onDelete(birthday)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </Td>
            </tr>
          );
        })}
        {birthdays.length === 0 && (
          <tr>
            <Td colSpan={9} className="text-center text-muted">
              {isLoading ? 'Loading…' : 'No birthdays on this date.'}
            </Td>
          </tr>
        )}
      </tbody>
    </Table>
  );
}
