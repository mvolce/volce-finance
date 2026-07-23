import { TestBed } from '@angular/core/testing';
import { ReportsHome } from './reports-home';

describe('ReportsHome', () => {
  let component: ReportsHome;
  const data = {
    wallets: [
      { id: 'w1', name: 'Principal', initialBalance: 0 },
      { id: 'w2', name: 'Reserva', initialBalance: 0 }
    ],
    categories: [
      { id: 'ci1', name: 'Salário', type: 'income' },
      { id: 'ci2', name: 'Freelance', type: 'income' },
      { id: 'ce1', name: 'Alimentação', type: 'expense' },
      { id: 'ce2', name: 'Moradia', type: 'expense' }
    ],
    transactions: [
      { id: 't1', description: 'Salário', amount: 1000, type: 'income', date: '2026-01-10', walletId: 'w1', categoryId: 'ci1' },
      { id: 't2', description: 'Freelance site', amount: 500, type: 'income', date: '2026-02-15', walletId: 'w2', categoryId: 'ci2' },
      { id: 't3', description: 'Mercado', amount: 200, type: 'expense', date: '2026-02-20', walletId: 'w1', categoryId: 'ce1' },
      { id: 't4', description: 'Aluguel', amount: 300, type: 'expense', date: '2026-03-05', walletId: 'w2', categoryId: 'ce2' }
    ]
  };

  beforeEach(async () => {
    const values = new Map<string, string>([['volce-finance-data-v1', JSON.stringify(data)]]);
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value)
      }
    });
    await TestBed.configureTestingModule({ imports: [ReportsHome] }).compileComponents();
    component = TestBed.createComponent(ReportsHome).componentInstance;
  });

  it('combines all filters', () => {
    component.startDate.set('2026-02-01'); component.endDate.set('2026-02-28');
    component.type.set('income'); component.walletId.set('w2'); component.categoryId.set('ci2'); component.text.set('SITE');
    expect(component.filteredTransactions().map(item => item.id)).toEqual(['t2']);
  });

  it('validates an inverted date range', () => {
    component.startDate.set('2026-03-01'); component.endDate.set('2026-02-01');
    expect(component.invalidRange()).toBe(true);
    expect(component.filteredTransactions()).toHaveLength(0);
  });

  it('calculates total income', () => expect(component.totalIncome()).toBe(1500));
  it('calculates total expenses', () => expect(component.totalExpense()).toBe(500));
  it('calculates period balance', () => expect(component.periodBalance()).toBe(1000));
  it('calculates savings rate', () => expect(component.savingsRate()).toBeCloseTo(66.666, 2));

  it('calculates average tickets', () => {
    expect(component.incomeAverage()).toBe(750);
    expect(component.expenseAverage()).toBe(250);
  });

  it('calculates largest income and expense', () => {
    expect(component.largestIncome()).toBe(1000);
    expect(component.largestExpense()).toBe(300);
  });

  it('groups income and expenses monthly', () => {
    expect(component.monthlyTotals()).toEqual([
      expect.objectContaining({ key: '2026-01', income: 1000, expense: 0 }),
      expect.objectContaining({ key: '2026-02', income: 500, expense: 200 }),
      expect.objectContaining({ key: '2026-03', income: 0, expense: 300 })
    ]);
  });

  it('groups movements by category', () => {
    expect(component.incomeCategories().find(item => item.id === 'ci1')?.income).toBe(1000);
    expect(component.expenseCategories().find(item => item.id === 'ce2')?.expense).toBe(300);
  });

  it('groups movements by wallet', () => {
    expect(component.walletTotals().find(item => item.id === 'w1')?.total).toBe(1200);
    expect(component.walletTotals().find(item => item.id === 'w2')?.total).toBe(800);
  });

  it('calculates accumulated balance evolution', () => {
    expect(component.balanceEvolution().map(item => item.value)).toEqual([1000, 1500, 1300, 1000]);
  });

  it('applies all quick periods', () => {
    component.applyQuickPeriod('current-month', '2026-07-23');
    expect([component.startDate(), component.endDate()]).toEqual(['2026-07-01', '2026-07-23']);
    component.applyQuickPeriod('previous-month', '2026-07-23');
    expect([component.startDate(), component.endDate()]).toEqual(['2026-06-01', '2026-06-30']);
    component.applyQuickPeriod('last-3', '2026-07-23'); expect(component.startDate()).toBe('2026-05-01');
    component.applyQuickPeriod('last-6', '2026-07-23'); expect(component.startDate()).toBe('2026-02-01');
    component.applyQuickPeriod('current-year', '2026-07-23'); expect(component.startDate()).toBe('2026-01-01');
    component.applyQuickPeriod('all', '2026-07-23'); expect([component.startDate(), component.endDate()]).toEqual(['', '']);
  });

  it('updates reactively when transactions change', () => {
    const created = component.store.saveTransaction({
      description: 'Bônus', amount: 200, type: 'income', date: '2026-04-01', walletId: 'w1', categoryId: 'ci1'
    });
    expect(component.totalIncome()).toBe(1700);
    component.store.saveTransaction({ ...created, amount: 400 }, created.id);
    expect(component.totalIncome()).toBe(1900);
    component.store.deleteTransaction(created.id);
    expect(component.totalIncome()).toBe(1500);
  });

  it('sorts filtered transactions by most recent date', () => {
    expect(component.filteredTransactions().map(item => item.id)).toEqual(['t4', 't3', 't2', 't1']);
  });

  it('creates CSV with the required content and pt-BR separators', () => {
    const csv = component.buildCsv();
    expect(csv).toContain('ID;Descrição;Tipo;Categoria;Carteira;Valor;Data');
    expect(csv).toContain('"Mercado";Despesa;"Alimentação";"Principal";200,00;20/02/2026');
  });

  it('includes the UTF-8 BOM in CSV', () => expect(component.buildCsv().charCodeAt(0)).toBe(0xFEFF));

  it('exports only filtered results', () => {
    component.type.set('expense'); component.text.set('mercado');
    const csv = component.buildCsv();
    expect(csv).toContain('"Mercado"');
    expect(csv).not.toContain('"Aluguel"');
    expect(csv).not.toContain('"Salário"');
  });

  it('provides empty states when filters return no data', () => {
    component.text.set('inexistente');
    expect(component.filteredTransactions()).toHaveLength(0);
    expect(component.monthlyTotals()).toHaveLength(0);
    expect(component.categoryTotals()).toHaveLength(0);
    expect(component.walletTotals()).toHaveLength(0);
    expect(component.balanceEvolution()).toHaveLength(0);
  });
});
