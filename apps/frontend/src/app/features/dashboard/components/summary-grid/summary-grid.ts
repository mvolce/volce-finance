import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { SummaryCard } from '../summary-card/summary-card';

@Component({
  selector: 'app-summary-grid',
  standalone: true,
  imports: [
    CommonModule,
    SummaryCard
  ],
  templateUrl: './summary-grid.html',
  styleUrl: './summary-grid.scss'
})
export class SummaryGrid {}