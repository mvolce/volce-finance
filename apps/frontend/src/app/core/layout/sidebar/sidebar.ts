import { Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SettingsStore } from '../../services/settings-store';

interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatIconModule
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly closed = output<void>();
  readonly settings = inject(SettingsStore);
  readonly initials = computed(() => this.settings.displayName().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase());

  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard'
    },
    {
      label: 'Transações',
      icon: 'receipt_long',
      route: '/transactions'
    },
    {
      label: 'Carteiras',
      icon: 'account_balance_wallet',
      route: '/wallets'
    },
    {
      label: 'Categorias',
      icon: 'category',
      route: '/categories'
    },
    {
      label: 'Metas',
      icon: 'flag',
      route: '/goals'
    },
    {
      label: 'Contas',
      icon: 'payments',
      route: '/bills'
    },
    {
      label: 'Relatórios',
      icon: 'bar_chart',
      route: '/reports'
    },
    {
      label: 'Configurações',
      icon: 'settings',
      route: '/settings'
    }
  ];

}
