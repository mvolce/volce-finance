import { UpcomingBill } from '../interfaces/bill.interface';
import { CategoryExpense } from '../interfaces/category.interface';
import { FinancialGoal } from '../interfaces/goal.interface';
import { Transaction } from '../interfaces/transaction.interface';

export const transactions: Transaction[] = [
  {
    description: 'Salário',
    category: 'Receitas',
    date: '22 de julho',
    value: 4200,
    type: 'income',
    icon: 'payments'
  },
  {
    description: 'Supermercado',
    category: 'Alimentação',
    date: '21 de julho',
    value: 287.9,
    type: 'expense',
    icon: 'shopping_cart'
  },
  {
    description: 'Combustível',
    category: 'Transporte',
    date: '20 de julho',
    value: 100,
    type: 'expense',
    icon: 'local_gas_station'
  },
  {
    description: 'Projeto Freelancer',
    category: 'Renda Extra',
    date: '18 de julho',
    value: 850,
    type: 'income',
    icon: 'computer'
  }
];

export const categoryExpenses: CategoryExpense[] = [
  {
    name: 'Alimentação',
    percentage: 32,
    value: 1113.6,
    icon: 'restaurant'
  },
  {
    name: 'Transporte',
    percentage: 24,
    value: 835.2,
    icon: 'directions_car'
  },
  {
    name: 'Moradia',
    percentage: 18,
    value: 626.4,
    icon: 'home'
  },
  {
    name: 'Lazer',
    percentage: 14,
    value: 487.2,
    icon: 'sports_esports'
  },
  {
    name: 'Outros',
    percentage: 12,
    value: 417.6,
    icon: 'more_horiz'
  }
];

export const goals: FinancialGoal[] = [
  {
    title: 'Reserva de Emergência',
    currentValue: 7200,
    targetValue: 10000,
    percentage: 72,
    icon: 'shield'
  },
  {
    title: 'Viagem',
    currentValue: 2700,
    targetValue: 6000,
    percentage: 45,
    icon: 'flight'
  }
];

export const upcomingBills: UpcomingBill[] = [
  {
    title: 'Internet',
    dueDate: '25 de julho',
    value: 129.9,
    icon: 'wifi'
  },
  {
    title: 'Energia Elétrica',
    dueDate: '27 de julho',
    value: 186.4,
    icon: 'bolt'
  },
  {
    title: 'Academia',
    dueDate: '30 de julho',
    value: 130,
    icon: 'fitness_center'
  },
  {
    title: 'Streaming',
    dueDate: '02 de agosto',
    value: 55.9,
    icon: 'movie'
  }
];