import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-financial-chart',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './financial-chart.html',
  styleUrl: './financial-chart.scss'
})
export class FinancialChart {}