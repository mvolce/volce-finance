import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { UpcomingBill } from '../../interfaces/bill.interface';
import { upcomingBills } from '../../mock/dashboard.mock';

@Component({
  selector: 'app-upcoming-bills',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './upcoming-bills.html',
  styleUrl: './upcoming-bills.scss'
})
export class UpcomingBills {

  bills: UpcomingBill[] = upcomingBills;

  formatCurrency(value: number): string {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

}