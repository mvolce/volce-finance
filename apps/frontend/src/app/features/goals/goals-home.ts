import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { FinanceStore, FinancialGoal } from '../../core/services/finance-store';
import { SettingsStore } from '../../core/services/settings-store';

function nonBlank(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && control.value.trim() ? null : { blank: true };
}

@Component({
  selector: 'app-goals-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './goals-home.html',
  styleUrl: './goals-home.scss'
})
export class GoalsHome {
  readonly store = inject(FinanceStore);
  private readonly settings = inject(SettingsStore);
  private readonly fb = inject(FormBuilder);
  readonly showForm = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly formError = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, nonBlank]],
    targetAmount: [0, [Validators.required, Validators.min(0.01)]],
    currentAmount: [0, [Validators.required, Validators.min(0)]],
    deadline: ['', Validators.required]
  });

  open(goal?: FinancialGoal): void {
    this.editingId.set(goal?.id ?? null);
    this.formError.set('');
    this.form.reset(goal ? {
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      deadline: goal.deadline
    } : { name: '', targetAmount: 0, currentAmount: 0, deadline: '' });
    this.showForm.set(true);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const result = this.store.saveGoal(this.form.getRawValue(), this.editingId() ?? undefined);
    if (!result.ok) {
      this.formError.set(result.error ?? 'Não foi possível salvar a meta.');
      return;
    }
    this.showForm.set(false);
  }

  remove(goal: FinancialGoal): void {
    if (this.settings.confirmDeletion(`Excluir a meta "${goal.name}"?`)) this.store.deleteGoal(goal.id);
  }
}
