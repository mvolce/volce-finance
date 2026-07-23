import { Component, computed, inject, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SettingsStore } from '../../services/settings-store';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  readonly menuToggle = output<void>();
  readonly settings = inject(SettingsStore);
  readonly initials = computed(() => this.settings.displayName().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase());
  readonly pageTitle = signal('Dashboard');
  private readonly router = inject(Router);

  constructor() {
    this.updateTitle(this.router.url);
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe(event => this.updateTitle(event.urlAfterRedirects));
  }

  private updateTitle(url: string): void {
    const section = url.split('?')[0].split('/')[1] || 'dashboard';
    const titles: Record<string, string> = {
      dashboard: 'Dashboard',
      transactions: 'Transações',
      wallets: 'Carteiras',
      categories: 'Categorias',
      goals: 'Metas financeiras',
      bills: 'Contas',
      reports: 'Relatórios',
      settings: 'Configurações'
    };
    this.pageTitle.set(titles[section] ?? 'Volce Finance');
  }
}
