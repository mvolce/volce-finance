import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [
    CommonModule
  ],
  templateUrl: './button.html',
  styleUrl: './button.scss'
})
export class Button {

  label = input.required<string>();

  type = input<'primary' | 'secondary'>('primary');

  clicked = output<void>();

  onClick(): void {
    this.clicked.emit();
  }

}