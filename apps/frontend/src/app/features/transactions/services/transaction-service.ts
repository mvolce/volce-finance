import { computed, Injectable, signal } from '@angular/core';

import { Transaction } from '../interfaces/transaction';
import { TRANSACTIONS_MOCK } from '../mock/transaction.mock';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private readonly transactionsState = signal<Transaction[]>(
    TRANSACTIONS_MOCK
  );

  readonly transactions = this.transactionsState.asReadonly();

  readonly totalIncome = computed(() =>
    this.transactions()
      .filter(transaction => transaction.type === 'income')
      .reduce((total, transaction) => total + transaction.value, 0)
  );

  readonly totalExpense = computed(() =>
    this.transactions()
      .filter(transaction => transaction.type === 'expense')
      .reduce((total, transaction) => total + transaction.value, 0)
  );

  readonly balance = computed(
    () => this.totalIncome() - this.totalExpense()
  );

  add(transaction: Transaction): void {
    this.transactionsState.update(transactions => [
      ...transactions,
      transaction
    ]);
  }

  remove(id: number): void {
    this.transactionsState.update(transactions =>
      transactions.filter(transaction => transaction.id !== id)
    );
  }
}