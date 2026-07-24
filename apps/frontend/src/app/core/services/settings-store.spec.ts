import { FinanceStore } from './finance-store';
import { AppPreferences, DEFAULT_PREFERENCES, SETTINGS_STORAGE_KEY, SettingsStore } from './settings-store';

describe('SettingsStore', () => {
  const values = new Map<string, string>();
  let finance: FinanceStore;
  let settings: SettingsStore;

  beforeEach(() => {
    values.clear();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value)
      }
    });
    finance = new FinanceStore();
    settings = new SettingsStore(finance);
  });

  const preferences = (changes: Partial<AppPreferences> = {}): AppPreferences => ({
    ...DEFAULT_PREFERENCES,
    userName: 'Matheus',
    ...changes
  });

  it('persists preferences and restores them after reinitialization', () => {
    settings.save(preferences({ recentTransactionsLimit: 8 }));
    const restored = new SettingsStore(new FinanceStore());
    expect(restored.preferences().userName).toBe('Matheus');
    expect(restored.preferences().recentTransactionsLimit).toBe(8);
    expect(localStorage.getItem(SETTINGS_STORAGE_KEY)).toBeTruthy();
  });

  it('applies light and dark themes immediately', () => {
    settings.save(preferences({ theme: 'dark' }));
    expect(document.documentElement.dataset['theme']).toBe('dark');
    settings.save(preferences({ theme: 'light' }));
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('rejects a name containing only spaces', () => {
    expect(settings.save(preferences({ userName: '   ' })).ok).toBe(false);
  });

  it('enforces the recent transactions limit from 3 to 10', () => {
    expect(settings.save(preferences({ recentTransactionsLimit: 2 })).ok).toBe(false);
    expect(settings.save(preferences({ recentTransactionsLimit: 11 })).ok).toBe(false);
    expect(settings.save(preferences({ recentTransactionsLimit: 3 })).ok).toBe(true);
    expect(settings.save(preferences({ recentTransactionsLimit: 10 })).ok).toBe(true);
  });

  it('exports transactions, wallets, categories, goals, bills and settings', () => {
    const walletId = finance.wallets()[0].id;
    const categoryId = finance.categories().find(item => item.type === 'expense')!.id;
    finance.saveGoal({ name: 'Viagem', targetAmount: 1000, currentAmount: 100, deadline: '2099-01-01' });
    finance.saveBill({ description: 'Internet', type: 'expense', amount: 100, dueDate: '2099-01-01', walletId, categoryId, recurring: false });
    settings.save(preferences());
    const backup = settings.createBackup();
    expect(backup.version).toBe(1);
    expect(backup.exportedAt).toBeTruthy();
    expect(backup.data.transactions.length).toBeGreaterThan(0);
    expect(backup.data.wallets.length).toBeGreaterThan(0);
    expect(backup.data.categories.length).toBeGreaterThan(0);
    expect(backup.data.goals).toHaveLength(1);
    expect(backup.data.bills).toHaveLength(1);
    expect(backup.settings.userName).toBe('Matheus');
  });

  it('rejects an invalid backup without changing current state', () => {
    const before = finance.snapshot();
    expect(settings.importBackup({ version: 99, data: {} }).ok).toBe(false);
    expect(finance.snapshot()).toEqual(before);
  });

  it('imports a valid backup and updates state immediately', () => {
    settings.save(preferences({ userName: 'Backup' }));
    const backup = settings.createBackup();
    backup.data.transactions = [];
    backup.settings.userName = 'Importado';
    expect(settings.importBackup(backup).ok).toBe(true);
    expect(finance.transactions()).toHaveLength(0);
    expect(settings.displayName()).toBe('Importado');
  });

  it('restores the expected initial data', () => {
    finance.deleteTransaction(finance.transactions()[0].id);
    finance.saveGoal({ name: 'Extra', targetAmount: 100, currentAmount: 0, deadline: '2099-01-01' });
    settings.restoreInitial();
    expect(finance.transactions()).toHaveLength(2);
    expect(finance.wallets()).toHaveLength(2);
    expect(finance.categories()).toHaveLength(3);
    expect(finance.goals()).toHaveLength(0);
    expect(finance.bills()).toHaveLength(0);
  });

  it('clears user data while preserving the minimum usable structure', () => {
    finance.saveGoal({ name: 'Extra', targetAmount: 100, currentAmount: 0, deadline: '2099-01-01' });
    settings.clearAll();
    expect(finance.transactions()).toHaveLength(0);
    expect(finance.goals()).toHaveLength(0);
    expect(finance.bills()).toHaveLength(0);
    expect(finance.wallets().length).toBeGreaterThan(0);
    expect(finance.categories().length).toBeGreaterThan(0);
  });
});
