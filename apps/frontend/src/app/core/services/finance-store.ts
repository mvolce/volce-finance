import { computed, Injectable, signal } from '@angular/core';

export type TransactionType = 'income' | 'expense';
export interface Wallet { id: string; name: string; initialBalance: number; }
export interface Category { id: string; name: string; type: TransactionType; }
export interface FinanceTransaction {
  id: string; description: string; amount: number; type: TransactionType;
  date: string; walletId: string; categoryId: string;
}
interface FinanceData { wallets: Wallet[]; categories: Category[]; transactions: FinanceTransaction[]; }

const STORAGE_KEY = 'volce-finance-data-v1';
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
  readonly wallets = computed(() => this.state().wallets);
  readonly categories = computed(() => this.state().categories);
  readonly transactions = computed(() => [...this.state().transactions].sort((a, b) => b.date.localeCompare(a.date)));
  readonly income = computed(() => this.state().transactions.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amount, 0));
  readonly expenses = computed(() => this.state().transactions.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0));
  readonly balance = computed(() => this.state().wallets.reduce((sum, item) => sum + item.initialBalance, 0) + this.income() - this.expenses());
  readonly movements = computed(() => this.state().transactions.length);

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
}
