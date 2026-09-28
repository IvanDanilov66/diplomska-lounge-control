export type Birthday = {
  id: string;
  startsAt: number;
  parentName: string;
  phone: string;
  childName: string;
  childAge: number;
  childCount: number;
  present3d: string;
  description: string;
  createdBy: string;
};

export type BirthdayInput = Omit<Birthday, 'id' | 'createdBy'>;
