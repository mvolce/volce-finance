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
export type BillStatus = 'pending' | 'paid';
export type BillFrequency = 'monthly' | 'weekly' | 'yearly';
export interface Bill {
  id: string;
  description: string;
  type: TransactionType;
  amount: number;
  dueDate: string;
  categoryId: string;
  walletId: string;
  status: BillStatus;
  recurring: boolean;
  frequency?: BillFrequency;
  createdAt: string;
  transactionId?: string;
}
export type BillInput = Pick<Bill, 'description' | 'type' | 'amount' | 'dueDate' | 'categoryId' | 'walletId' | 'recurring' | 'frequency'>;
export interface BillResult { ok: boolean; error?: string; bill?: Bill; }
interface FinanceData { wallets: Wallet[]; categories: Category[]; transactions: FinanceTransaction[]; }
export interface FinanceSnapshot extends FinanceData { goals: FinancialGoal[]; bills: Bill[]; }

const STORAGE_KEY = 'volce-finance-data-v1';
export const GOALS_STORAGE_KEY = 'volce-finance-goals-v1';
export const BILLS_STORAGE_KEY = 'volce-finance-bills-v1';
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
  private readonly billsState = signal<Bill[]>(this.loadBills());
  readonly wallets = computed(() => this.state().wallets);
  readonly categories = computed(() => this.state().categories);
  readonly transactions = computed(() => [...this.state().transactions].sort((a, b) => b.date.localeCompare(a.date)));
  readonly income = computed(() => this.state().transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0));
  readonly expenses = computed(() => this.state().transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0));
  readonly balance = computed(() => this.state().wallets.reduce((sum, item) => sum + item.initialBalance, 0) + this.income() - this.expenses());
  readonly movements = computed(() => this.state().transactions.length);
  readonly goals = computed(() => [...this.goalsState()].sort((a, b) => a.deadline.localeCompare(b.deadline)));
  readonly bills = computed(() => [...this.billsState()].sort((a, b) => a.dueDate.localeCompare(b.dueDate)));

  walletBalance(id: string): number {
    return (this.state().wallets.find(item => item.id === id)?.initialBalance ?? 0)
      + this.state().transactions.filter(item => item.walletId === id)
        .reduce((sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount), 0);
  }
  walletName(id: string): string { return this.state().wallets.find(item => item.id === id)?.name ?? 'Carteira removida'; }
  categoryName(id: string): string { return this.state().categories.find(item => item.id === id)?.name ?? 'Categoria removida'; }

  saveTransaction(value: Omit<FinanceTransaction, 'id'>, id?: string): FinanceTransaction {
    const item = { ...value, amount: Number(value.amount), id: id ?? crypto.randomUUID() };
    this.update(data => ({ ...data, transactions: id ? data.transactions.map(current => current.id === id ? item : current) : [...data.transactions, item] }));
    return item;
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
  saveBill(value: BillInput, id?: string): BillResult {
    const normalized: BillInput = {
      ...value,
      description: value.description.trim(),
      amount: Number(value.amount),
      frequency: value.recurring ? value.frequency : undefined
    };
    const error = this.validateBill(normalized);
    if (error) return { ok: false, error };
    const existing = id ? this.billsState().find(item => item.id === id) : undefined;
    const bill: Bill = {
      ...normalized,
      id: existing?.id ?? this.createBillId(),
      status: existing?.status ?? 'pending',
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      transactionId: existing?.transactionId
    };
    this.billsState.update(bills =>
      existing ? bills.map(item => item.id === id ? bill : item) : [...bills, bill]
    );
    if (existing?.status === 'paid' && existing.transactionId) {
      const transaction = this.transactions().find(item => item.id === existing.transactionId);
      if (transaction) {
        this.saveTransaction({
          description: bill.description,
          type: bill.type,
          amount: bill.amount,
          date: transaction.date,
          categoryId: bill.categoryId,
          walletId: bill.walletId
        }, transaction.id);
      }
    }
    this.persistBills();
    return { ok: true, bill };
  }
  deleteBill(id: string): void {
    this.billsState.update(bills => bills.filter(item => item.id !== id));
    this.persistBills();
  }
  payBill(id: string, today?: string): BillResult {
    const bill = this.billsState().find(item => item.id === id);
    if (!bill) return { ok: false, error: 'Conta não encontrada.' };
    if (bill.status === 'paid') return { ok: false, error: 'Esta conta já foi paga.' };
    const transaction = this.saveTransaction({
      description: bill.description,
      type: bill.type,
      amount: bill.amount,
      date: today ?? this.today(),
      categoryId: bill.categoryId,
      walletId: bill.walletId
    });
    const paid = { ...bill, status: 'paid' as const, transactionId: transaction.id };
    this.billsState.update(bills => bills.map(item => item.id === id ? paid : item));
    if (bill.recurring && bill.frequency) this.createNextRecurringBill(bill);
    this.persistBills();
    return { ok: true, bill: paid };
  }
  reopenBill(id: string): BillResult {
    const bill = this.billsState().find(item => item.id === id);
    if (!bill) return { ok: false, error: 'Conta não encontrada.' };
    if (bill.status !== 'paid' || !bill.transactionId) {
      return { ok: false, error: 'Somente contas pagas com transação vinculada podem ser reabertas.' };
    }
    this.deleteTransaction(bill.transactionId);
    const pending: Bill = { ...bill, status: 'pending', transactionId: undefined };
    this.billsState.update(bills => bills.map(item => item.id === id ? pending : item));
    this.persistBills();
    return { ok: true, bill: pending };
  }
  validateBill(value: BillInput): string | null {
    if (!value.description.trim()) return 'A descrição é obrigatória.';
    if (!Number.isFinite(value.amount) || value.amount <= 0) return 'O valor deve ser maior que zero.';
    if (!this.isValidDate(value.dueDate)) return 'Informe um vencimento válido.';
    if (!this.wallets().some(wallet => wallet.id === value.walletId)) return 'Selecione uma carteira válida.';
    const category = this.categories().find(item => item.id === value.categoryId);
    if (!category) return 'Selecione uma categoria válida.';
    if (category.type !== value.type) return 'A categoria deve ser compatível com o tipo da conta.';
    if (value.recurring && !value.frequency) return 'Selecione a frequência da recorrência.';
    return null;
  }
  isBillOverdue(bill: Bill, today?: string): boolean {
    return bill.status === 'pending' && bill.dueDate < (today ?? this.today());
  }
  isBillDueSoon(bill: Bill, today?: string, days = 7): boolean {
    const reference = today ?? this.today();
    if (bill.status !== 'pending' || bill.dueDate < reference) return false;
    const limit = new Date(`${reference}T00:00:00Z`);
    limit.setUTCDate(limit.getUTCDate() + days);
    return bill.dueDate <= limit.toISOString().slice(0, 10);
  }
  snapshot(): FinanceSnapshot {
    return structuredClone({
      wallets: this.wallets(),
      categories: this.categories(),
      transactions: this.transactions(),
      goals: this.goals(),
      bills: this.bills()
    });
  }
  replaceSnapshot(snapshot: FinanceSnapshot): void {
    this.state.set(structuredClone({
      wallets: snapshot.wallets,
      categories: snapshot.categories,
      transactions: snapshot.transactions
    }));
    this.goalsState.set(structuredClone(snapshot.goals));
    this.billsState.set(structuredClone(snapshot.bills));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state()));
    this.persistGoals();
    this.persistBills();
  }
  restoreInitialData(): void {
    this.replaceSnapshot({ ...structuredClone(INITIAL_DATA), goals: [], bills: [] });
  }
  clearAllData(): void {
    this.replaceSnapshot({
      wallets: structuredClone(INITIAL_DATA.wallets),
      categories: structuredClone(INITIAL_DATA.categories),
      transactions: [],
      goals: [],
      bills: []
    });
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
  private persistBills(): void {
    localStorage.setItem(BILLS_STORAGE_KEY, JSON.stringify(this.billsState()));
  }
  private loadBills(): Bill[] {
    try {
      const saved = localStorage.getItem(BILLS_STORAGE_KEY);
      if (!saved) return [];
      return (JSON.parse(saved) as Bill[]).map(bill => ({
        ...bill,
        dueDate: bill.dueDate.slice(0, 10),
        createdAt: new Date(bill.createdAt).toISOString()
      }));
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
  private createBillId(): string {
    const largest = this.billsState().reduce((max, bill) => {
      const match = /^bill-(\d+)$/.exec(bill.id);
      return Math.max(max, match ? Number(match[1]) : 0);
    }, 0);
    return `bill-${largest + 1}`;
  }
  private createNextRecurringBill(source: Bill): void {
    const dueDate = this.nextDueDate(source.dueDate, source.frequency!);
    const duplicate = this.billsState().some(item =>
      item.id !== source.id && item.type === source.type && item.dueDate === dueDate
      && item.categoryId === source.categoryId && item.walletId === source.walletId
      && item.recurring && item.frequency === source.frequency
    );
    if (duplicate) return;
    const next: Bill = {
      ...source,
      id: this.createBillId(),
      dueDate,
      status: 'pending',
      createdAt: new Date().toISOString(),
      transactionId: undefined
    };
    this.billsState.update(bills => [...bills, next]);
  }
  private nextDueDate(value: string, frequency: BillFrequency): string {
    const [year, month, day] = value.split('-').map(Number);
    if (frequency === 'weekly') {
      const date = new Date(Date.UTC(year, month - 1, day + 7));
      return date.toISOString().slice(0, 10);
    }
    const targetYear = frequency === 'yearly' ? year + 1 : year;
    const targetMonth = frequency === 'monthly' ? month : month - 1;
    const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
    return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay))).toISOString().slice(0, 10);
  }
  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return year > 0 && date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }
  private today(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
