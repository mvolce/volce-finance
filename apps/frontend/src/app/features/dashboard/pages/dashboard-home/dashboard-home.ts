import { Component } from '@angular/core';

import { SummaryGrid } from '../../components/summary-grid/summary-grid';
import { FinancialChart } from '../../components/financial-chart/financial-chart';
import { ExpenseCategories } from '../../components/expense-categories/expense-categories';
import { RecentTransactions } from '../../components/recent-transactions/recent-transactions';
import { FinancialGoals } from '../../components/financial-goals/financial-goals';
import { UpcomingBills } from '../../components/upcoming-bills/upcoming-bills';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [
    SummaryGrid,
    FinancialChart,
    ExpenseCategories,
    RecentTransactions,
    FinancialGoals,
    UpcomingBills
  ],
  templateUrl: './dashboard-home.html',
  styleUrl: './dashboard-home.scss'
})
export class DashboardHome {}