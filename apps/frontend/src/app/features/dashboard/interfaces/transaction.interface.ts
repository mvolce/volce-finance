export interface Transaction {
  description: string;
  category: string;
  date: string;
  value: number;
  type: 'income' | 'expense';
  icon: string;
}