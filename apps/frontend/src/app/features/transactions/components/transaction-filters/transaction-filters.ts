import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-transaction-filters',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ],
  templateUrl: './transaction-filters.html',
  styleUrl: './transaction-filters.scss'
})
export class TransactionFilters {}