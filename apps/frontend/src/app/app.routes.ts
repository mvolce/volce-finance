import { Routes } from '@angular/router';

import { MainLayout } from './core/layout/main-layout/main-layout';

import { DashboardHome } from './features/dashboard/pages/dashboard-home/dashboard-home';
import { TransactionsHome } from './features/transactions/pages/transactions-home/transactions-home';
import { WalletsHome } from './features/wallets/wallets-home';
import { CategoriesHome } from './features/categories/categories-home';
import { GoalsHome } from './features/goals/goals-home';
import { BillsHome } from './features/bills/bills-home';
import { ReportsHome } from './features/reports/reports-home';
import { SettingsHome } from './features/settings/settings-home';

export const routes: Routes = [

  {
    path: '',
    component: MainLayout,
    children: [

      {
        path: 'dashboard',
        component: DashboardHome
      },

      {
        path: 'transactions',
        component: TransactionsHome
      },
      { path: 'wallets', component: WalletsHome },
      { path: 'categories', component: CategoriesHome },
      { path: 'goals', component: GoalsHome },
      { path: 'bills', component: BillsHome },
      { path: 'reports', component: ReportsHome },
      { path: 'settings', component: SettingsHome },

      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      }

    ]
  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];
