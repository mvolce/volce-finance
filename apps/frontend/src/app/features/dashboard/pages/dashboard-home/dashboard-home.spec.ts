import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { DashboardHome } from './dashboard-home';

registerLocaleData(localePt);

describe('DashboardHome goals integration', () => {
  let component: DashboardHome;
  let fixture: ComponentFixture<DashboardHome>;
  const values = new Map<string, string>();

  beforeEach(async () => {
    values.clear();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        clear: () => values.clear(),
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key)
      }
    });
    await TestBed.configureTestingModule({
      imports: [DashboardHome],
      providers: [provideRouter([]), { provide: LOCALE_ID, useValue: 'pt-BR' }]
    }).compileComponents();
    fixture = TestBed.createComponent(DashboardHome);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const goal = (name: string, targetAmount = 1000, currentAmount = 250) => ({
    name, targetAmount, currentAmount, deadline: '2099-12-31'
  });

  it('updates reactively after creating a goal', () => {
    component.store.saveGoal(goal('Viagem'));
    fixture.detectChanges();
    expect(component.goalsTotal()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Viagem');
  });

  it('updates values and progress after editing a goal', () => {
    const created = component.store.saveGoal(goal('Casa')).goal!;
    component.store.saveGoal(goal('Casa', 2000, 1000), created.id);
    fixture.detectChanges();
    expect(component.goalsCurrentAmount()).toBe(1000);
    expect(component.overallGoalsProgress()).toBe(50);
    expect(fixture.nativeElement.textContent).toContain('1.000,00');
  });

  it('removes a deleted goal from the dashboard', () => {
    const created = component.store.saveGoal(goal('Notebook')).goal!;
    component.store.deleteGoal(created.id);
    fixture.detectChanges();
    expect(component.goalsTotal()).toBe(0);
    expect(fixture.nativeElement.textContent).not.toContain('Notebook');
  });

  it('calculates overall progress from all target and current amounts', () => {
    component.store.saveGoal(goal('Meta A', 1000, 500));
    component.store.saveGoal(goal('Meta B', 3000, 1500));
    expect(component.overallGoalsProgress()).toBe(50);
    expect(component.goalsTargetAmount()).toBe(4000);
    expect(component.goalsCurrentAmount()).toBe(2000);
  });

  it('counts completed goals', () => {
    component.store.saveGoal(goal('Concluída', 1000, 1000));
    component.store.saveGoal(goal('Aberta', 1000, 200));
    expect(component.completedGoals()).toBe(1);
  });

  it('displays at most three ongoing goals', () => {
    ['A', 'B', 'C', 'D'].forEach(name => component.store.saveGoal(goal(`Meta ${name}`)));
    fixture.detectChanges();
    expect(component.ongoingGoals()).toHaveLength(3);
    expect(fixture.nativeElement.querySelectorAll('[data-testid="dashboard-goal"]')).toHaveLength(3);
  });

  it('links to the complete goals page', () => {
    const link = fixture.nativeElement.querySelector('[data-testid="all-goals-link"]') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/goals');
  });

  it('updates bills reactively after create, pay, reopen, edit and delete', () => {
    const walletId = component.store.wallets()[0].id;
    const categoryId = component.store.categories().find(item => item.type === 'expense')!.id;
    const input = { description: 'Energia', type: 'expense' as const, amount: 100, dueDate: '2099-01-10', categoryId, walletId, recurring: false };
    const created = component.store.saveBill(input).bill!;
    expect(component.upcomingBills()).toHaveLength(1);
    component.store.saveBill({ ...input, description: 'Energia elétrica' }, created.id);
    expect(component.upcomingBills()[0].description).toBe('Energia elétrica');
    component.store.payBill(created.id);
    expect(component.upcomingBills()).toHaveLength(0);
    component.store.reopenBill(created.id);
    expect(component.upcomingBills()).toHaveLength(1);
    component.store.deleteBill(created.id);
    expect(component.upcomingBills()).toHaveLength(0);
  });

  it('limits upcoming bills to five and orders by nearest due date', () => {
    const walletId = component.store.wallets()[0].id;
    const categoryId = component.store.categories().find(item => item.type === 'expense')!.id;
    [6, 2, 5, 1, 4, 3].forEach(day => component.store.saveBill({
      description: `Conta ${day}`, type: 'expense', amount: day, dueDate: `2099-01-0${day}`,
      categoryId, walletId, recurring: false
    }));
    fixture.detectChanges();
    expect(component.upcomingBills()).toHaveLength(5);
    expect(component.upcomingBills().map(item => item.description)).toEqual(['Conta 1', 'Conta 2', 'Conta 3', 'Conta 4', 'Conta 5']);
    expect(fixture.nativeElement.querySelectorAll('[data-testid="dashboard-bill"]')).toHaveLength(5);
    expect((fixture.nativeElement.querySelector('[data-testid="all-bills-link"]') as HTMLAnchorElement).getAttribute('href')).toBe('/bills');
  });
});
