import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { FinancialGoal } from '../../interfaces/goal.interface';
import { goals } from '../../mock/dashboard.mock';

@Component({
  selector: 'app-financial-goals',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './financial-goals.html',
  styleUrl: './financial-goals.scss'
})
export class FinancialGoals {

  goals: FinancialGoal[] = goals;

  formatCurrency(value: number): string {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

}