import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FinanceStore } from '../../../../core/services/finance-store';
import { SettingsStore } from '../../../../core/services/settings-store';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-dashboard-home', standalone: true, imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './dashboard-home.html'
})
export class DashboardHome {
  readonly store = inject(FinanceStore);
  readonly settings = inject(SettingsStore);
  readonly savingsRate = computed(() => this.store.income()
    ? Math.max(0, (this.store.income() - this.store.expenses()) / this.store.income() * 100) : 0);
  readonly expenseCategories = computed(() => this.store.categories()
    .filter(category => category.type === 'expense')
    .map(category => ({
      name: category.name,
      total: this.store.transactions().filter(item => item.categoryId === category.id && item.type === 'expense')
        .reduce((sum, item) => sum + item.amount, 0)
    })).filter(item => item.total > 0).sort((a, b) => b.total - a.total).slice(0, 5));
  readonly goalsTotal = computed(() => this.store.goals().length);
  readonly completedGoals = computed(() =>
    this.store.goals().filter(goal => this.store.goalStatus(goal) === 'Concluída').length
  );
  readonly goalsTargetAmount = computed(() =>
    this.store.goals().reduce((sum, goal) => sum + goal.targetAmount, 0)
  );
  readonly goalsCurrentAmount = computed(() =>
    this.store.goals().reduce((sum, goal) => sum + goal.currentAmount, 0)
  );
  readonly overallGoalsProgress = computed(() => this.goalsTargetAmount()
    ? Math.min(100, this.goalsCurrentAmount() / this.goalsTargetAmount() * 100)
    : 0
  );
  readonly ongoingGoals = computed(() => this.store.goals()
    .filter(goal => this.store.goalStatus(goal) === 'Em andamento')
    .slice(0, 3)
  );
  readonly upcomingBills = computed(() => this.store.bills()
    .filter(bill => bill.status === 'pending')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5)
  );
  readonly recentTransactions = computed(() =>
    this.store.transactions().slice(0, this.settings.preferences().recentTransactionsLimit)
  );
}
