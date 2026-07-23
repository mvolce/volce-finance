import { Component } from '@angular/core';
import { Sidebar } from '../../components/sidebar/sidebar';
import { Navbar } from '../../components/navbar/navbar';
import { DashboardHome } from '../../../features/dashboard/pages/dashboard-home/dashboard-home';

@Component({
  selector: 'app-main-layout',
  imports: [
    Sidebar,
    Navbar,
    DashboardHome
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout {}