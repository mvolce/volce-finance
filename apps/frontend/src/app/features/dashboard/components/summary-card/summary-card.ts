import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type SummaryCardType =
  | 'balance'
  | 'income'
  | 'expense'
  | 'savings';

@Component({
  selector: 'app-summary-card',
  standalone: true,
  imports: [MatIconModule],
  templateUrl: './summary-card.html',
  styleUrl: './summary-card.scss'
})
export class SummaryCard {

  title = input.required<string>();

  value = input.required<string>();

  icon = input.required<string>();

  variation = input('');

  type = input<SummaryCardType>('balance');

}