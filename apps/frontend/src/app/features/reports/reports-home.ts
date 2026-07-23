import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FinanceStore, FinanceTransaction, TransactionType } from '../../core/services/finance-store';

export type QuickPeriod = 'current-month' | 'previous-month' | 'last-3' | 'last-6' | 'current-year' | 'all';
interface GroupTotal { id: string; name: string; income: number; expense: number; total: number; }
interface MonthlyTotal { key: string; label: string; income: number; expense: number; }
interface BalancePoint { date: string; value: number; }

@Component({
  selector: 'app-reports-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports-home.html',
  styleUrl: './reports-home.scss'
})
export class ReportsHome {
  readonly store = inject(FinanceStore);
  readonly startDate = signal('');
  readonly endDate = signal('');
  readonly type = signal<TransactionType | ''>('');
  readonly walletId = signal('');
  readonly categoryId = signal('');
  readonly text = signal('');
  readonly invalidRange = computed(() => !!this.startDate() && !!this.endDate() && this.startDate() > this.endDate());
  readonly compatibleCategories = computed(() => this.store.categories().filter(category => !this.type() || category.type === this.type()));
  readonly filteredTransactions = computed(() => {
    if (this.invalidRange()) return [];
    const search = this.text().trim().toLocaleLowerCase();
    return this.store.transactions().filter(transaction =>
      (!this.startDate() || transaction.date >= this.startDate())
      && (!this.endDate() || transaction.date <= this.endDate())
      && (!this.type() || transaction.type === this.type())
      && (!this.walletId() || transaction.walletId === this.walletId())
      && (!this.categoryId() || transaction.categoryId === this.categoryId())
      && (!search || transaction.description.toLocaleLowerCase().includes(search))
    ).sort((a, b) => b.date.localeCompare(a.date));
  });
  readonly totalIncome = computed(() => this.sumByType('income'));
  readonly totalExpense = computed(() => this.sumByType('expense'));
  readonly periodBalance = computed(() => this.totalIncome() - this.totalExpense());
  readonly savingsRate = computed(() => this.totalIncome() ? (this.periodBalance() / this.totalIncome()) * 100 : 0);
  readonly incomeAverage = computed(() => this.averageByType('income'));
  readonly expenseAverage = computed(() => this.averageByType('expense'));
  readonly largestIncome = computed(() => this.largestByType('income'));
  readonly largestExpense = computed(() => this.largestByType('expense'));
  readonly monthlyTotals = computed<MonthlyTotal[]>(() => {
    const groups = new Map<string, MonthlyTotal>();
    for (const item of this.filteredTransactions()) {
      const key = item.date.slice(0, 7);
      const current = groups.get(key) ?? { key, label: this.monthLabel(key), income: 0, expense: 0 };
      current[item.type] += item.amount;
      groups.set(key, current);
    }
    return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
  });
  readonly categoryTotals = computed(() => this.groupBy(
    item => item.categoryId, id => this.store.categoryName(id)
  ));
  readonly expenseCategories = computed(() => this.categoryTotals().filter(item => item.expense > 0).sort((a, b) => b.expense - a.expense));
  readonly incomeCategories = computed(() => this.categoryTotals().filter(item => item.income > 0).sort((a, b) => b.income - a.income));
  readonly walletTotals = computed(() => this.groupBy(
    item => item.walletId, id => this.store.walletName(id)
  ).sort((a, b) => b.total - a.total));
  readonly balanceEvolution = computed<BalancePoint[]>(() => {
    let balance = 0;
    return [...this.filteredTransactions()].sort((a, b) => a.date.localeCompare(b.date)).map(item => {
      balance += item.type === 'income' ? item.amount : -item.amount;
      return { date: item.date, value: balance };
    });
  });
  readonly maxMonthly = computed(() => this.max(this.monthlyTotals().flatMap(item => [item.income, item.expense])));
  readonly maxExpenseCategory = computed(() => this.max(this.expenseCategories().map(item => item.expense)));
  readonly maxIncomeCategory = computed(() => this.max(this.incomeCategories().map(item => item.income)));
  readonly maxWalletMovement = computed(() => this.max(this.walletTotals().map(item => item.total)));
  readonly maxBalanceMagnitude = computed(() => this.max(this.balanceEvolution().map(item => Math.abs(item.value))));

  clearFilters(): void {
    this.startDate.set(''); this.endDate.set(''); this.type.set('');
    this.walletId.set(''); this.categoryId.set(''); this.text.set('');
  }
  applyQuickPeriod(period: QuickPeriod, today = this.localDate()): void {
    if (period === 'all') { this.startDate.set(''); this.endDate.set(''); return; }
    const [year, month] = today.split('-').map(Number);
    let start: Date;
    if (period === 'current-month') start = new Date(Date.UTC(year, month - 1, 1));
    else if (period === 'previous-month') start = new Date(Date.UTC(year, month - 2, 1));
    else if (period === 'last-3') start = new Date(Date.UTC(year, month - 3, 1));
    else if (period === 'last-6') start = new Date(Date.UTC(year, month - 6, 1));
    else start = new Date(Date.UTC(year, 0, 1));
    this.startDate.set(start.toISOString().slice(0, 10));
    if (period === 'previous-month') {
      this.endDate.set(new Date(Date.UTC(year, month - 1, 0)).toISOString().slice(0, 10));
    } else {
      this.endDate.set(today);
    }
  }
  setType(value: string): void {
    this.type.set(value as TransactionType | '');
    if (this.categoryId() && !this.compatibleCategories().some(item => item.id === this.categoryId())) this.categoryId.set('');
  }
  setTypeFromEvent(event: Event): void {
    this.setType((event.target as HTMLSelectElement).value);
  }
  buildCsv(): string {
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const lines = ['ID;Descrição;Tipo;Categoria;Carteira;Valor;Data'];
    for (const item of this.filteredTransactions()) {
      lines.push([
        escape(item.id), escape(item.description), item.type === 'income' ? 'Receita' : 'Despesa',
        escape(this.store.categoryName(item.categoryId)), escape(this.store.walletName(item.walletId)),
        item.amount.toFixed(2).replace('.', ','), this.formatDate(item.date)
      ].join(';'));
    }
    return `\uFEFF${lines.join('\r\n')}`;
  }
  exportCsv(): void {
    if (!this.filteredTransactions().length) return;
    const url = URL.createObjectURL(new Blob([this.buildCsv()], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = `volce-finance-${this.localDate()}.csv`; link.click();
    URL.revokeObjectURL(url);
  }
  barWidth(value: number, max: number): number { return max > 0 ? Math.max(2, value / max * 100) : 0; }
  max(values: number[]): number { return Math.max(0, ...values); }
  setSignal(target: 'start' | 'end' | 'wallet' | 'category' | 'text', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    ({ start: this.startDate, end: this.endDate, wallet: this.walletId, category: this.categoryId, text: this.text })[target].set(value);
  }

  private sumByType(type: TransactionType): number {
    return this.filteredTransactions().filter(item => item.type === type).reduce((sum, item) => sum + item.amount, 0);
  }
  private averageByType(type: TransactionType): number {
    const items = this.filteredTransactions().filter(item => item.type === type);
    return items.length ? items.reduce((sum, item) => sum + item.amount, 0) / items.length : 0;
  }
  private largestByType(type: TransactionType): number {
    return Math.max(0, ...this.filteredTransactions().filter(item => item.type === type).map(item => item.amount));
  }
  private groupBy(idOf: (item: FinanceTransaction) => string, nameOf: (id: string) => string): GroupTotal[] {
    const groups = new Map<string, GroupTotal>();
    for (const item of this.filteredTransactions()) {
      const id = idOf(item);
      const current = groups.get(id) ?? { id, name: nameOf(id), income: 0, expense: 0, total: 0 };
      current[item.type] += item.amount;
      current.total += item.amount;
      groups.set(id, current);
    }
    return [...groups.values()];
  }
  private monthLabel(key: string): string {
    const [year, month] = key.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)));
  }
  private formatDate(value: string): string {
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }
  private localDate(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
