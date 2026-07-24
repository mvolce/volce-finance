import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppPreferences, SettingsStore, ThemePreference } from '../../core/services/settings-store';

@Component({
  selector: 'app-settings-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './settings-home.html',
  styleUrl: './settings-home.scss'
})
export class SettingsHome {
  readonly settings = inject(SettingsStore);
  private readonly fb = inject(FormBuilder);
  readonly message = signal('');
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    userName: [this.settings.preferences().userName],
    theme: [this.settings.preferences().theme as ThemePreference, Validators.required],
    showFinancialValues: [this.settings.preferences().showFinancialValues],
    confirmDeletions: [this.settings.preferences().confirmDeletions],
    recentTransactionsLimit: [this.settings.preferences().recentTransactionsLimit, [Validators.required, Validators.min(3), Validators.max(10)]]
  });

  save(): void {
    this.clearMessages();
    if (this.form.invalid) { this.form.markAllAsTouched(); this.error.set('Revise os campos informados.'); return; }
    const result = this.settings.save(this.form.getRawValue() as AppPreferences);
    if (result.ok) this.message.set('Preferências salvas.');
    else this.error.set(result.error!);
  }

  async importFile(event: Event): Promise<void> {
    this.clearMessages();
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const payload: unknown = JSON.parse(await file.text());
      const validation = this.settings.validateBackup(payload);
      if (!validation.ok) { this.error.set(validation.error!); return; }
      if (!confirm('Importar este backup substituirá todos os dados atuais. Deseja continuar?')) return;
      const result = this.settings.importBackup(payload);
      if (!result.ok) { this.error.set(result.error!); return; }
      this.form.reset(this.settings.preferences());
      this.message.set('Backup importado com sucesso.');
    } catch {
      this.error.set('O arquivo selecionado não contém um JSON válido.');
    } finally {
      input.value = '';
    }
  }

  restoreInitial(): void {
    if (!confirm('Restaurar os dados iniciais? Todos os dados cadastrados serão substituídos.')) return;
    this.settings.restoreInitial();
    this.form.reset(this.settings.preferences());
    this.message.set('Dados iniciais restaurados.');
  }

  clearAll(): void {
    if (!confirm('Esta ação apagará todos os seus dados locais. Deseja continuar?')) return;
    if (prompt('Digite APAGAR para confirmar a exclusão definitiva:') !== 'APAGAR') {
      this.error.set('Confirmação inválida. Nenhum dado foi apagado.');
      return;
    }
    this.settings.clearAll();
    this.form.reset(this.settings.preferences());
    this.message.set('Dados locais apagados.');
  }

  private clearMessages(): void { this.message.set(''); this.error.set(''); }
}
