import { computed, Injectable, signal } from '@angular/core';

export type TransactionType = 'income' | 'expense';
export interface Wallet { id: string; name: string; initialBalance: number; }
export interface Category { id: string; name: string; type: TransactionType; }
export interface FinanceTransaction {
  id: string; description: string; amount: number; type: TransactionType;
  date: string; walletId: string; categoryId: string;
}
export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  createdAt: string;
}
export type GoalStatus = 'Em andamento' | 'Concluída' | 'Atrasada';
export type GoalInput = Pick<FinancialGoal, 'name' | 'targetAmount' | 'currentAmount' | 'deadline'>;
export interface GoalSaveResult { ok: boolean; error?: string; goal?: FinancialGoal; }
interface FinanceData { wallets: Wallet[]; categories: Category[]; transactions: FinanceTransaction[]; }

const STORAGE_KEY = 'volce-finance-data-v1';
export const GOALS_STORAGE_KEY = 'volce-finance-goals-v1';
const INITIAL_DATA: FinanceData = {
  wallets: [
    { id: 'wallet-main', name: 'Conta principal', initialBalance: 2500 },
    { id: 'wallet-cash', name: 'Dinheiro', initialBalance: 300 }
  ],
  categories: [
    { id: 'cat-salary', name: 'Salário', type: 'income' },
    { id: 'cat-food', name: 'Alimentação', type: 'expense' },
    { id: 'cat-home', name: 'Moradia', type: 'expense' }
  ],
  transactions: [
    { id: 'tx-1', description: 'Salário', amount: 5200, type: 'income', date: '2026-07-05', walletId: 'wallet-main', categoryId: 'cat-salary' },
    { id: 'tx-2', description: 'Supermercado', amount: 430.5, type: 'expense', date: '2026-07-12', walletId: 'wallet-main', categoryId: 'cat-food' }
  ]
};

@Injectable({ providedIn: 'root' })
export class FinanceStore {
  private readonly state = signal<FinanceData>(this.load());
  private readonly goalsState = signal<FinancialGoal[]>(this.loadGoals());
  readonly wallets = computed(() => this.state().wallets);
  readonly categories = computed(() => this.state().categories);
  readonly transactions = computed(() => [...this.state().transactions].sort((a, b) => b.date.localeCompare(a.date)));
  readonly income = computed(() => this.state().transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0));
  readonly expenses = computed(() => this.state().transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0));
  readonly balance = computed(() => this.state().wallets.reduce((sum, item) => sum + item.initialBalance, 0) + this.income() - this.expenses());
  readonly movements = computed(() => this.state().transactions.length);
  readonly goals = computed(() => [...this.goalsState()].sort((a, b) => a.deadline.localeCompare(b.deadline)));

  walletBalance(id: string): number {
    return (this.state().wallets.find(item => item.id === id)?.initialBalance ?? 0)
      + this.state().transactions.filter(item => item.walletId === id)
        .reduce((sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount), 0);
  }
  walletName(id: string): string { return this.state().wallets.find(item => item.id === id)?.name ?? 'Carteira removida'; }
  categoryName(id: string): string { return this.state().categories.find(item => item.id === id)?.name ?? 'Categoria removida'; }

  saveTransaction(value: Omit<FinanceTransaction, 'id'>, id?: string): void {
    const item = { ...value, amount: Number(value.amount), id: id ?? crypto.randomUUID() };
    this.update(data => ({ ...data, transactions: id ? data.transactions.map(current => current.id === id ? item : current) : [...data.transactions, item] }));
  }
  deleteTransaction(id: string): void {
    this.update(data => ({ ...data, transactions: data.transactions.filter(item => item.id !== id) }));
  }
  saveWallet(value: Omit<Wallet, 'id'>, id?: string): void {
    const item = { ...value, initialBalance: Number(value.initialBalance), id: id ?? crypto.randomUUID() };
    this.update(data => ({ ...data, wallets: id ? data.wallets.map(current => current.id === id ? item : current) : [...data.wallets, item] }));
  }
  deleteWallet(id: string): boolean {
    if (this.state().transactions.some(item => item.walletId === id)) return false;
    this.update(data => ({ ...data, wallets: data.wallets.filter(item => item.id !== id) }));
    return true;
  }
  saveCategory(value: Omit<Category, 'id'>, id?: string): void {
    const item = { ...value, id: id ?? crypto.randomUUID() };
    this.update(data => ({ ...data, categories: id ? data.categories.map(current => current.id === id ? item : current) : [...data.categories, item] }));
  }
  deleteCategory(id: string): boolean {
    if (this.state().transactions.some(item => item.categoryId === id)) return false;
    this.update(data => ({ ...data, categories: data.categories.filter(item => item.id !== id) }));
    return true;
  }
  saveGoal(value: GoalInput, id?: string): GoalSaveResult {
    const normalized: GoalInput = {
      name: value.name.trim(),
      targetAmount: Number(value.targetAmount),
      currentAmount: Number(value.currentAmount),
      deadline: value.deadline
    };
    const error = this.validateGoal(normalized, id);
    if (error) return { ok: false, error };
    const existing = id ? this.goalsState().find(item => item.id === id) : undefined;
    const goal: FinancialGoal = {
      ...normalized,
      id: existing?.id ?? this.createGoalId(),
      createdAt: existing?.createdAt ?? new Date().toISOString()
    };
    this.goalsState.update(goals =>
      existing ? goals.map(item => item.id === id ? goal : item) : [...goals, goal]
    );
    this.persistGoals();
    return { ok: true, goal };
  }
  deleteGoal(id: string): void {
    this.goalsState.update(goals => goals.filter(item => item.id !== id));
    this.persistGoals();
  }
  goalProgress(goal: FinancialGoal): number {
    return Math.min(100, goal.currentAmount / goal.targetAmount * 100);
  }
  goalRemaining(goal: FinancialGoal): number {
    return Math.max(0, goal.targetAmount - goal.currentAmount);
  }
  goalStatus(goal: FinancialGoal, today = new Date().toISOString().slice(0, 10)): GoalStatus {
    if (goal.currentAmount >= goal.targetAmount) return 'Concluída';
    return goal.deadline < today ? 'Atrasada' : 'Em andamento';
  }
  validateGoal(value: GoalInput, id?: string): string | null {
    const name = value.name.trim();
    if (!name) return 'O nome é obrigatório.';
    if (!Number.isFinite(value.targetAmount) || value.targetAmount <= 0) return 'O valor alvo deve ser maior que zero.';
    if (!Number.isFinite(value.currentAmount) || value.currentAmount < 0) return 'O valor atual deve ser maior ou igual a zero.';
    if (value.currentAmount > value.targetAmount) return 'O valor atual não pode superar o valor alvo.';
    if (!this.isValidDate(value.deadline)) return 'Informe um prazo válido.';
    if (this.goalsState().some(goal => goal.id !== id && goal.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
      return 'Já existe uma meta com este nome.';
    }
    return null;
  }
  private update(change: (data: FinanceData) => FinanceData): void {
    this.state.update(change);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
  }
  private load(): FinanceData {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as FinanceData : INITIAL_DATA;
    } catch { return INITIAL_DATA; }
  }
  private persistGoals(): void {
    localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(this.goalsState()));
  }
  private loadGoals(): FinancialGoal[] {
    try {
      const saved = localStorage.getItem(GOALS_STORAGE_KEY);
      return saved ? JSON.parse(saved) as FinancialGoal[] : [];
    } catch { return []; }
  }
  private createGoalId(): string {
    let id: string;
    let attempt = 0;
    do {
      id = `goal-${Date.now().toString(36)}-${crypto.randomUUID()}-${attempt++}`;
    } while (this.goalsState().some(goal => goal.id === id));
    return id;
  }
  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return year > 0 && date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }
}
