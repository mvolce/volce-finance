import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';

import { Button } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-transaction-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    Button
  ],
  templateUrl: './transaction-dialog.html',
  styleUrl: './transaction-dialog.scss'
})
export class TransactionDialog {

  private readonly fb = inject(FormBuilder);

  private readonly dialogRef = inject(
    MatDialogRef<TransactionDialog>
  );


  readonly form = this.fb.group({

    type: [
      'expense',
      Validators.required
    ],

    description: [
      '',
      Validators.required
    ],

    category: [
      '',
      Validators.required
    ],

    value: [
      0,
      Validators.required
    ],

    date: [
      '',
      Validators.required
    ],

    observation: [
      ''
    ]

  });


  save(): void {

    console.log('ENTROU NO SAVE');

    const data = this.form.getRawValue();

    console.log('DADOS:', data);


    this.dialogRef.close(data);

    console.log('FECHOU');

  }


  cancel(): void {

    this.dialogRef.close();

  }

}