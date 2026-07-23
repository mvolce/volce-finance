import { Transaction } from '../interfaces/transaction';

export const TRANSACTIONS_MOCK: Transaction[] = [
  {
    id: 1,
    description: 'Salário',
    category: 'Trabalho',
    value: 4200,
    type: 'income',
    date: new Date('2026-07-22')
  },
  {
    id: 2,
    description: 'Mercado',
    category: 'Alimentação',
    value: 187.9,
    type: 'expense',
    date: new Date('2026-07-21')
  },
  {
    id: 3,
    description: 'Gasolina',
    category: 'Transporte',
    value: 120,
    type: 'expense',
    date: new Date('2026-07-20')
  },
  {
    id: 4,
    description: 'Freelance',
    category: 'Renda extra',
    value: 950,
    type: 'income',
    date: new Date('2026-07-18')
  }
];