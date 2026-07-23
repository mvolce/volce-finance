export interface Transaction {
  id: number;
  description: string;
  category: string;
  value: number;
  type: 'income' | 'expense';
  date: Date;
}