import { TestBed } from '@angular/core/testing';
import { BillsHome } from './bills-home';

describe('BillsHome filters', () => {
  beforeEach(() => {
    const values = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value)
      }
    });
  });

  it('filters by text, type, status and period', async () => {
    await TestBed.configureTestingModule({ imports: [BillsHome] }).compileComponents();
    const component = TestBed.createComponent(BillsHome).componentInstance;
    const walletId = component.store.wallets()[0].id;
    const expense = component.store.categories().find(item => item.type === 'expense')!.id;
    const income = component.store.categories().find(item => item.type === 'income')!.id;
    component.store.saveBill({ description: 'Energia', type: 'expense', amount: 100, dueDate: '2027-01-10', categoryId: expense, walletId, recurring: false });
    const salary = component.store.saveBill({ description: 'Pagamento cliente', type: 'income', amount: 500, dueDate: '2027-02-10', categoryId: income, walletId, recurring: false }).bill!;
    component.store.payBill(salary.id);

    component.textFilter.set('cliente');
    component.typeFilter.set('income');
    component.statusFilter.set('paid');
    component.startDate.set('2027-02-01');
    component.endDate.set('2027-02-28');
    expect(component.filteredBills().map(item => item.description)).toEqual(['Pagamento cliente']);
  });
});
