import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FinanceStore, Wallet } from '../../core/services/finance-store';
import { SettingsStore } from '../../core/services/settings-store';

@Component({
  selector: 'app-wallets-home', standalone: true, imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './wallets-home.html', styleUrl: './wallets-home.scss'
})
export class WalletsHome {
  readonly store = inject(FinanceStore);
  private readonly settings = inject(SettingsStore);
  private readonly fb = inject(FormBuilder);
  readonly editingId = signal<string | null>(null);
  readonly showForm = signal(false);
  readonly message = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    initialBalance: [0, Validators.required]
  });
  open(item?: Wallet): void {
    this.editingId.set(item?.id ?? null);
    this.form.reset(item ? { name: item.name, initialBalance: item.initialBalance } : { name: '', initialBalance: 0 });
    this.showForm.set(true); this.message.set('');
  }
  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.store.saveWallet(this.form.getRawValue(), this.editingId() ?? undefined);
    this.showForm.set(false);
  }
  remove(id: string): void {
    if (!this.settings.confirmDeletion('Excluir esta carteira?')) return;
    if (!this.store.deleteWallet(id)) this.message.set('Esta carteira não pode ser excluída porque possui transações.');
    else this.message.set('Carteira excluída.');
  }
}
