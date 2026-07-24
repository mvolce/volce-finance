import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FinanceStore, FinanceTransaction, TransactionType } from '../../../../core/services/finance-store';
import { SettingsStore } from '../../../../core/services/settings-store';

@Component({
  selector: 'app-transactions-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './transactions-home.html',
  styleUrl: './transactions-home.scss'
})
export class TransactionsHome {
  readonly store = inject(FinanceStore);
  private readonly settings = inject(SettingsStore);
  private readonly fb = inject(FormBuilder);
  readonly editingId = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly formError = signal('');
  readonly search = signal('');
  readonly filtered = computed(() => {
    const term = this.search().trim().toLocaleLowerCase();
    return this.store.transactions().filter(item =>
      !term || item.description.toLocaleLowerCase().includes(term)
      || this.store.categoryName(item.categoryId).toLocaleLowerCase().includes(term)
    );
  });
  readonly form = this.fb.nonNullable.group({
    description: ['', [Validators.required, Validators.minLength(2)]],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    type: ['expense' as TransactionType, Validators.required],
    date: ['', Validators.required],
    walletId: ['', Validators.required],
    categoryId: ['', Validators.required]
  });

  open(item?: FinanceTransaction): void {
    this.editingId.set(item?.id ?? null);
    this.form.reset(item ? {
      description: item.description, amount: item.amount, type: item.type, date: item.date,
      walletId: item.walletId, categoryId: item.categoryId
    } : { description: '', amount: 0, type: 'expense', date: new Date().toISOString().slice(0, 10), walletId: '', categoryId: '' });
    this.showForm.set(true);
    this.formError.set('');
  }
  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const category = this.store.categories().find(item => item.id === this.form.controls.categoryId.value);
    if (!category || category.type !== this.form.controls.type.value) {
      this.formError.set('Selecione uma categoria compatível com o tipo da transação.');
      return;
    }
    this.store.saveTransaction(this.form.getRawValue(), this.editingId() ?? undefined);
    this.showForm.set(false);
  }
  remove(id: string): void { if (this.settings.confirmDeletion('Excluir esta transação?')) this.store.deleteTransaction(id); }
  setSearch(event: Event): void { this.search.set((event.target as HTMLInputElement).value); }
}
