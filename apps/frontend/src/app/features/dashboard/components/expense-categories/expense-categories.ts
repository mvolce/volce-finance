import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { CategoryExpense } from '../../interfaces/category.interface';
import { categoryExpenses } from '../../mock/dashboard.mock';

@Component({
  selector: 'app-expense-categories',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './expense-categories.html',
  styleUrl: './expense-categories.scss'
})
export class ExpenseCategories {

  categories: CategoryExpense[] = categoryExpenses;

  formatCurrency(value: number): string {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

}