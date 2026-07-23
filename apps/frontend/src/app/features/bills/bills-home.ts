import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Bill, BillFrequency, BillStatus, FinanceStore, TransactionType } from '../../core/services/finance-store';
import { SettingsStore } from '../../core/services/settings-store';

@Component({
  selector: 'app-bills-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bills-home.html',
  styleUrl: './bills-home.scss'
})
export class BillsHome {
  readonly store = inject(FinanceStore);
  private readonly settings = inject(SettingsStore);
  private readonly fb = inject(FormBuilder);
  readonly showForm = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly message = signal('');
  readonly textFilter = signal('');
  readonly typeFilter = signal<TransactionType | ''>('');
  readonly statusFilter = signal<BillStatus | ''>('');
  readonly startDate = signal('');
  readonly endDate = signal('');
  readonly pendingExpense = computed(() => this.store.bills()
    .filter(bill => bill.status === 'pending' && bill.type === 'expense')
    .reduce((sum, bill) => sum + bill.amount, 0));
  readonly pendingIncome = computed(() => this.store.bills()
    .filter(bill => bill.status === 'pending' && bill.type === 'income')
    .reduce((sum, bill) => sum + bill.amount, 0));
  readonly overdueCount = computed(() => this.store.bills().filter(bill => this.store.isBillOverdue(bill)).length);
  readonly paidCount = computed(() => this.store.bills().filter(bill => bill.status === 'paid').length);
  readonly filteredBills = computed(() => {
    const text = this.textFilter().trim().toLocaleLowerCase();
    return this.store.bills().filter(bill =>
      (!text || bill.description.toLocaleLowerCase().includes(text))
      && (!this.typeFilter() || bill.type === this.typeFilter())
      && (!this.statusFilter() || bill.status === this.statusFilter())
      && (!this.startDate() || bill.dueDate >= this.startDate())
      && (!this.endDate() || bill.dueDate <= this.endDate())
    );
  });
  readonly form = this.fb.nonNullable.group({
    description: ['', Validators.required],
    type: ['expense' as TransactionType, Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    dueDate: ['', Validators.required],
    categoryId: ['', Validators.required],
    walletId: ['', Validators.required],
    recurring: [false],
    frequency: [undefined as BillFrequency | undefined]
  });

  open(bill?: Bill): void {
    this.editingId.set(bill?.id ?? null);
    this.message.set('');
    this.form.reset(bill ? {
      description: bill.description, type: bill.type, amount: bill.amount, dueDate: bill.dueDate,
      categoryId: bill.categoryId, walletId: bill.walletId, recurring: bill.recurring, frequency: bill.frequency
    } : {
      description: '', type: 'expense', amount: 0, dueDate: '', categoryId: '',
      walletId: '', recurring: false, frequency: undefined
    });
    this.showForm.set(true);
  }
  save(): void {
    if (this.form.invalid || !this.form.controls.description.value.trim()) {
      this.form.markAllAsTouched();
      this.message.set('Revise os campos obrigatórios.');
      return;
    }
    const result = this.store.saveBill(this.form.getRawValue(), this.editingId() ?? undefined);
    if (!result.ok) { this.message.set(result.error!); return; }
    this.showForm.set(false);
  }
  pay(bill: Bill): void {
    if (!confirm(`Confirmar pagamento de "${bill.description}"?`)) return;
    const result = this.store.payBill(bill.id);
    this.message.set(result.ok ? 'Conta paga e transação criada.' : result.error!);
  }
  reopen(bill: Bill): void {
    if (!confirm(`Reabrir a conta "${bill.description}"?`)) return;
    const result = this.store.reopenBill(bill.id);
    this.message.set(result.ok ? 'Conta reaberta e transação automática removida.' : result.error!);
  }
  remove(bill: Bill): void {
    if (this.settings.confirmDeletion(`Excluir a conta "${bill.description}"?`)) {
      this.store.deleteBill(bill.id);
      this.message.set('Conta excluída.');
    }
  }
  setText(event: Event): void { this.textFilter.set((event.target as HTMLInputElement).value); }
  setType(event: Event): void { this.typeFilter.set((event.target as HTMLSelectElement).value as TransactionType | ''); }
  setStatus(event: Event): void { this.statusFilter.set((event.target as HTMLSelectElement).value as BillStatus | ''); }
  setStart(event: Event): void { this.startDate.set((event.target as HTMLInputElement).value); }
  setEnd(event: Event): void { this.endDate.set((event.target as HTMLInputElement).value); }
}
