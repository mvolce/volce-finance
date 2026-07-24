import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category, FinanceStore, TransactionType } from '../../core/services/finance-store';
import { SettingsStore } from '../../core/services/settings-store';

@Component({
  selector: 'app-categories-home', standalone: true, imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categories-home.html', styleUrl: './categories-home.scss'
})
export class CategoriesHome {
  readonly store = inject(FinanceStore);
  private readonly settings = inject(SettingsStore);
  private readonly fb = inject(FormBuilder);
  readonly editingId = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly message = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    type: ['expense' as TransactionType, Validators.required]
  });
  open(item?: Category): void {
    this.editingId.set(item?.id ?? null);
    this.form.reset(item ? { name: item.name, type: item.type } : { name: '', type: 'expense' });
    this.showForm.set(true); this.message.set('');
  }
  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.store.saveCategory(this.form.getRawValue(), this.editingId() ?? undefined);
    this.showForm.set(false);
  }
  remove(id: string): void {
    if (!this.settings.confirmDeletion('Excluir esta categoria?')) return;
    if (!this.store.deleteCategory(id)) this.message.set('Esta categoria não pode ser excluída porque possui transações.');
    else this.message.set('Categoria excluída.');
  }
}
