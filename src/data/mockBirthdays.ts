import type { Birthday } from '../types/birthday';
import { toDateKey } from '../utils/date';

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export const mockBirthdays: Birthday[] = [
  {
    id: 'b1',
    date: daysFromToday(0),
    time: '11:00',
    parentName: 'Elena',
    phone: '070 123 456',
    childName: 'Mila',
    childAge: 7,
    childCount: 18,
    present3d: 'Unicorn',
    description: 'Pink decorations',
  },
  {
    id: 'b2',
    date: daysFromToday(3),
    time: '12:00',
    parentName: 'Sara',
    phone: '071 222 333',
    childName: 'Luka',
    childAge: 6,
    childCount: 28,
    present3d: 'Spider-Man',
    description: '',
  },
  {
    id: 'b3',
    date: daysFromToday(3),
    time: '16:00',
    parentName: 'Ivana',
    phone: '',
    childName: 'Petar',
    childAge: 9,
    childCount: 22,
    present3d: '',
    description: 'Allergic to nuts',
  },
  {
    id: 'b4',
    date: daysFromToday(-5),
    time: '13:00',
    parentName: 'Goran',
    phone: '075 444 555',
    childName: 'Nina',
    childAge: 8,
    childCount: 25,
    present3d: 'Minecraft sword',
    description: '',
  },
];
