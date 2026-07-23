import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SettingsStore } from '../../services/settings-store';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    MatIconModule
  ],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})
export class Topbar {
  readonly settings = inject(SettingsStore);
  readonly initials = computed(() => this.settings.displayName().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase());
}
