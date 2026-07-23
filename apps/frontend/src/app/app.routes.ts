import { Routes } from '@angular/router';

import { MainLayout } from './core/layout/main-layout/main-layout';

import { DashboardHome } from './features/dashboard/pages/dashboard-home/dashboard-home';
import { TransactionsHome } from './features/transactions/pages/transactions-home/transactions-home';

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