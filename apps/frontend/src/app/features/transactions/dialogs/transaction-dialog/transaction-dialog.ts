import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';


@Component({
  selector: 'app-transaction-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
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

    const data = this.form.getRawValue();

    this.dialogRef.close(data);

  }


  cancel(): void {

    this.dialogRef.close();

  }

}
