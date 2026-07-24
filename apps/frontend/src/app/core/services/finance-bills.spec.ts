import { BillInput, BILLS_STORAGE_KEY, FinanceStore } from './finance-store';

describe('FinanceStore bills', () => {
  const values = new Map<string, string>();
  let store: FinanceStore;

  beforeEach(() => {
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
    store = new FinanceStore();
  });

  function bill(overrides: Partial<BillInput> = {}): BillInput {
    return {
      description: 'Aluguel',
      type: 'expense',
      amount: 1200,
      dueDate: '2027-01-31',
      categoryId: store.categories().find(item => item.type === 'expense')!.id,
      walletId: store.wallets()[0].id,
      recurring: false,
      frequency: undefined,
      ...overrides
    };
  }

  it('creates a bill', () => {
    expect(store.saveBill(bill()).ok).toBe(true);
    expect(store.bills()).toHaveLength(1);
  });

  it('edits a bill preserving identity and creation date', () => {
    const created = store.saveBill(bill()).bill!;
    const edited = store.saveBill(bill({ description: 'Aluguel reajustado', amount: 1300 }), created.id).bill!;
    expect(edited.id).toBe(created.id);
    expect(edited.createdAt).toBe(created.createdAt);
    expect(edited.amount).toBe(1300);
  });

  it('deletes a bill', () => {
    const created = store.saveBill(bill()).bill!;
    store.deleteBill(created.id);
    expect(store.bills()).toHaveLength(0);
  });

  it('validates required fields, values, dates, relations and recurrence', () => {
    expect(store.saveBill(bill({ description: '  ' })).ok).toBe(false);
    expect(store.saveBill(bill({ amount: 0 })).ok).toBe(false);
    expect(store.saveBill(bill({ dueDate: '2027-02-30' })).ok).toBe(false);
    expect(store.saveBill(bill({ walletId: '' })).ok).toBe(false);
    expect(store.saveBill(bill({ categoryId: '' })).ok).toBe(false);
    const incomeCategory = store.categories().find(item => item.type === 'income')!.id;
    expect(store.saveBill(bill({ categoryId: incomeCategory })).ok).toBe(false);
    expect(store.saveBill(bill({ recurring: true, frequency: undefined })).ok).toBe(false);
  });

  it('identifies overdue and due-soon bills', () => {
    const overdue = store.saveBill(bill({ dueDate: '2026-01-01' })).bill!;
    const soon = store.saveBill(bill({ description: 'Internet', dueDate: '2026-07-28' })).bill!;
    expect(store.isBillOverdue(overdue, '2026-07-23')).toBe(true);
    expect(store.isBillDueSoon(soon, '2026-07-23')).toBe(true);
  });

  it('pays a bill by generating and linking a transaction', () => {
    const created = store.saveBill(bill()).bill!;
    const result = store.payBill(created.id, '2026-07-23');
    expect(result.bill?.status).toBe('paid');
    expect(result.bill?.transactionId).toBeTruthy();
    expect(store.transactions().find(item => item.id === result.bill?.transactionId)?.date).toBe('2026-07-23');
  });

  it('prevents duplicate payment', () => {
    const created = store.saveBill(bill()).bill!;
    store.payBill(created.id);
    const count = store.transactions().length;
    expect(store.payBill(created.id).ok).toBe(false);
    expect(store.transactions()).toHaveLength(count);
  });

  it('reopens by removing only the generated transaction', () => {
    const unrelated = store.saveTransaction({
      description: 'Manual', type: 'expense', amount: 10, date: '2026-07-01',
      categoryId: bill().categoryId, walletId: bill().walletId
    });
    const created = store.saveBill(bill()).bill!;
    const generatedId = store.payBill(created.id).bill!.transactionId!;
    expect(store.reopenBill(created.id).ok).toBe(true);
    expect(store.transactions().some(item => item.id === generatedId)).toBe(false);
    expect(store.transactions().some(item => item.id === unrelated.id)).toBe(true);
  });

  it('updates wallet balances on payment and reopening', () => {
    const input = bill();
    const initial = store.walletBalance(input.walletId);
    const created = store.saveBill(input).bill!;
    store.payBill(created.id);
    expect(store.walletBalance(input.walletId)).toBe(initial - input.amount);
    store.reopenBill(created.id);
    expect(store.walletBalance(input.walletId)).toBe(initial);
  });

  it('creates the next monthly bill adjusting the last day', () => {
    const created = store.saveBill(bill({ recurring: true, frequency: 'monthly', dueDate: '2027-01-31' })).bill!;
    store.payBill(created.id);
    expect(store.bills().some(item => item.status === 'pending' && item.dueDate === '2027-02-28')).toBe(true);
  });

  it('creates the next weekly bill', () => {
    const created = store.saveBill(bill({ recurring: true, frequency: 'weekly', dueDate: '2027-01-31' })).bill!;
    store.payBill(created.id);
    expect(store.bills().some(item => item.status === 'pending' && item.dueDate === '2027-02-07')).toBe(true);
  });

  it('creates the next yearly bill adjusting leap dates', () => {
    const created = store.saveBill(bill({ recurring: true, frequency: 'yearly', dueDate: '2028-02-29' })).bill!;
    store.payBill(created.id);
    expect(store.bills().some(item => item.status === 'pending' && item.dueDate === '2029-02-28')).toBe(true);
  });

  it('does not duplicate a recurring successor after reopening and paying again', () => {
    const created = store.saveBill(bill({ recurring: true, frequency: 'monthly' })).bill!;
    store.payBill(created.id);
    store.reopenBill(created.id);
    store.payBill(created.id);
    expect(store.bills().filter(item => item.dueDate === '2027-02-28')).toHaveLength(1);
  });

  it('restores serialized bills after store reinitialization', () => {
    store.saveBill(bill());
    const restored = new FinanceStore();
    expect(restored.bills()).toHaveLength(1);
    expect(restored.bills()[0].dueDate).toBe('2027-01-31');
    expect(restored.bills()[0].createdAt).toMatch(/T/);
  });

  it('generates monotonic ids from the largest persisted id', () => {
    const base = {
      ...bill(), status: 'pending', createdAt: '2026-01-01T00:00:00.000Z'
    };
    localStorage.setItem(BILLS_STORAGE_KEY, JSON.stringify([
      { ...base, id: 'bill-2' }, { ...base, id: 'bill-10', description: 'Energia' }
    ]));
    const restored = new FinanceStore();
    expect(restored.saveBill(bill({ description: 'Água' })).bill?.id).toBe('bill-11');
  });
});
