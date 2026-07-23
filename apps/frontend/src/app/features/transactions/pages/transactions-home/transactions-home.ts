import { Component, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { Button } from '../../../../shared/components/button/button';
import { TransactionFilters } from '../../components/transaction-filters/transaction-filters';
import { TransactionTable } from '../../components/transaction-table/transaction-table';
import { TransactionDialog } from '../../dialogs/transaction-dialog/transaction-dialog';

@Component({
  selector: 'app-transactions-home',
  standalone: true,
  imports: [
    Button,
    TransactionFilters,
    TransactionTable,
    MatDialogModule
  ],
  templateUrl: './transactions-home.html',
  styleUrl: './transactions-home.scss'
})
export class TransactionsHome {

  private readonly dialog = inject(MatDialog);

  openDialog(): void {

    this.dialog.open(TransactionDialog, {
      width: '600px',
      disableClose: true
    });

  }

}