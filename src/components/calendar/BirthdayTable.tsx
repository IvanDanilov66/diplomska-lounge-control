import { Edit2, Trash2 } from 'lucide-react';
import type { Birthday } from '../../types/birthday';
import { calculateBirthdayPrice } from '../../utils/birthday';
import Button from '../ui/Button';
import { Table, Td, Th } from '../ui/Table';

type BirthdayTableProps = {
  birthdays: Birthday[];
};

export default function BirthdayTable({ birthdays }: BirthdayTableProps) {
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
          <Th>
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {birthdays.map((birthday) => (
          <tr key={birthday.id}>
            <Td>{birthday.time}</Td>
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
              {calculateBirthdayPrice(birthday.childCount)} MKD
            </Td>
            <Td>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  aria-label={`Edit ${birthday.childName}'s birthday`}
                >
                  <Edit2 size={16} />
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  aria-label={`Delete ${birthday.childName}'s birthday`}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </Td>
          </tr>
        ))}
        {birthdays.length === 0 && (
          <tr>
            <Td colSpan={8} className="text-center text-muted">
              No birthdays on this date.
            </Td>
          </tr>
        )}
      </tbody>
    </Table>
  );
}
