import { TestBed } from '@angular/core/testing';
import { FinanceStore } from './finance-store';

describe('FinanceStore', () => {
  let store: FinanceStore;
  const values = new Map<string, string>();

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
    localStorage.clear();
    TestBed.resetTestingModule();
    store = TestBed.inject(FinanceStore);
  });

  it('updates totals and wallet balance when a transaction is added and removed', () => {
    const wallet = store.wallets()[0];
    const category = store.categories().find(item => item.type === 'income')!;
    const initialIncome = store.income();
    const initialBalance = store.walletBalance(wallet.id);

    store.saveTransaction({
      description: 'Projeto', amount: 1000, type: 'income', date: '2026-07-20',
      walletId: wallet.id, categoryId: category.id
    });

    const created = store.transactions().find(item => item.description === 'Projeto')!;
    expect(store.income()).toBe(initialIncome + 1000);
    expect(store.walletBalance(wallet.id)).toBe(initialBalance + 1000);
    store.deleteTransaction(created.id);
    expect(store.income()).toBe(initialIncome);
  });

  it('persists changes in localStorage', () => {
    store.saveWallet({ name: 'Reserva', initialBalance: 700 });
    const saved = JSON.parse(localStorage.getItem('volce-finance-data-v1')!);
    expect(saved.wallets.some((item: { name: string }) => item.name === 'Reserva')).toBe(true);
  });

  it('blocks deletion of wallets and categories in use', () => {
    const transaction = store.transactions()[0];
    expect(store.deleteWallet(transaction.walletId)).toBe(false);
    expect(store.deleteCategory(transaction.categoryId)).toBe(false);
  });

  it('supports create, update and delete for wallets and categories', () => {
    store.saveWallet({ name: 'Temporária', initialBalance: 10 });
    const wallet = store.wallets().find(item => item.name === 'Temporária')!;
    store.saveWallet({ name: 'Atualizada', initialBalance: 20 }, wallet.id);
    expect(store.wallets().find(item => item.id === wallet.id)?.name).toBe('Atualizada');
    expect(store.deleteWallet(wallet.id)).toBe(true);

    store.saveCategory({ name: 'Lazer', type: 'expense' });
    const category = store.categories().find(item => item.name === 'Lazer')!;
    store.saveCategory({ name: 'Diversão', type: 'expense' }, category.id);
    expect(store.categories().find(item => item.id === category.id)?.name).toBe('Diversão');
    expect(store.deleteCategory(category.id)).toBe(true);
  });
});
