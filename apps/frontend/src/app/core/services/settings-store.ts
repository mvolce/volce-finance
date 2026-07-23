import { computed, Injectable, signal } from '@angular/core';
import { FinanceSnapshot, FinanceStore } from './finance-store';

export type ThemePreference = 'light' | 'dark' | 'system';
export interface AppPreferences {
  userName: string;
  theme: ThemePreference;
  showFinancialValues: boolean;
  confirmDeletions: boolean;
  recentTransactionsLimit: number;
}
export interface VolceBackup {
  version: 1;
  exportedAt: string;
  data: FinanceSnapshot;
  settings: AppPreferences;
}
export interface SettingsResult { ok: boolean; error?: string; }

export const SETTINGS_STORAGE_KEY = 'volce-finance-settings-v1';
export const BACKUP_VERSION = 1;
export const DEFAULT_PREFERENCES: AppPreferences = {
  userName: '',
  theme: 'system',
  showFinancialValues: true,
  confirmDeletions: true,
  recentTransactionsLimit: 6
};

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly state = signal<AppPreferences>(this.load());
  readonly preferences = this.state.asReadonly();
  readonly displayName = computed(() => this.state().userName.trim() || 'Matheus Volce');

  constructor(private readonly finance: FinanceStore) {
    this.applyAppearance();
    window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
      if (this.state().theme === 'system') this.applyAppearance();
    });
  }

  save(value: AppPreferences): SettingsResult {
    if (value.userName.length > 0 && !value.userName.trim()) {
      return { ok: false, error: 'O nome não pode conter somente espaços.' };
    }
    const normalized = { ...value, userName: value.userName.trim(), recentTransactionsLimit: Number(value.recentTransactionsLimit) };
    const error = this.validate(normalized);
    if (error) return { ok: false, error };
    this.state.set(normalized);
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    this.applyAppearance();
    return { ok: true };
  }

  validate(value: AppPreferences): string | null {
    if (value.userName.length > 0 && !value.userName.trim()) return 'O nome não pode conter somente espaços.';
    if (!['light', 'dark', 'system'].includes(value.theme)) return 'Tema inválido.';
    if (typeof value.showFinancialValues !== 'boolean' || typeof value.confirmDeletions !== 'boolean') return 'Preferências inválidas.';
    if (!Number.isInteger(value.recentTransactionsLimit)
      || value.recentTransactionsLimit < 3 || value.recentTransactionsLimit > 10) {
      return 'A quantidade de transações recentes deve ficar entre 3 e 10.';
    }
    return null;
  }

  confirmDeletion(message: string): boolean {
    return !this.state().confirmDeletions || confirm(message);
  }

  createBackup(): VolceBackup {
    return {
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      data: this.finance.snapshot(),
      settings: structuredClone(this.state())
    };
  }

  buildBackupJson(): string {
    return JSON.stringify(this.createBackup(), null, 2);
  }

  downloadBackup(): void {
    const url = URL.createObjectURL(new Blob([this.buildBackupJson()], { type: 'application/json;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `volce-finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  importBackup(payload: unknown): SettingsResult {
    const validation = this.validateBackup(payload);
    if (!validation.ok) return validation;
    const backup = payload as VolceBackup;
    this.finance.replaceSnapshot(backup.data);
    return this.save(backup.settings);
  }

  validateBackup(payload: unknown): SettingsResult {
    return this.isValidBackup(payload)
      ? { ok: true }
      : { ok: false, error: 'Arquivo de backup inválido ou incompatível.' };
  }

  restoreInitial(): void {
    this.finance.restoreInitialData();
    this.resetPreferences();
  }

  clearAll(): void {
    this.finance.clearAllData();
    this.resetPreferences();
  }

  private resetPreferences(): void {
    this.state.set(structuredClone(DEFAULT_PREFERENCES));
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.state()));
    this.applyAppearance();
  }

  private isValidBackup(value: unknown): value is VolceBackup {
    if (!value || typeof value !== 'object') return false;
    const backup = value as Partial<VolceBackup>;
    const data = backup.data as Partial<FinanceSnapshot> | undefined;
    return backup.version === BACKUP_VERSION && !Number.isNaN(Date.parse(backup.exportedAt ?? ''))
      && !!data && Array.isArray(data.wallets) && Array.isArray(data.categories)
      && Array.isArray(data.transactions) && Array.isArray(data.goals) && Array.isArray(data.bills)
      && data.wallets.every(item => !!item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.initialBalance === 'number')
      && data.categories.every(item => !!item && typeof item.id === 'string' && typeof item.name === 'string' && ['income', 'expense'].includes(item.type))
      && data.transactions.every(item => !!item && typeof item.id === 'string' && typeof item.description === 'string' && typeof item.amount === 'number' && typeof item.date === 'string')
      && data.goals.every(item => !!item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.targetAmount === 'number')
      && data.bills.every(item => !!item && typeof item.id === 'string' && typeof item.description === 'string' && typeof item.amount === 'number')
      && !!backup.settings && this.validate(backup.settings) === null;
  }

  private load(): AppPreferences {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!saved) return structuredClone(DEFAULT_PREFERENCES);
      const parsed = { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) } as AppPreferences;
      return this.validate(parsed) ? structuredClone(DEFAULT_PREFERENCES) : parsed;
    } catch {
      return structuredClone(DEFAULT_PREFERENCES);
    }
  }

  private applyAppearance(): void {
    const root = document.documentElement;
    const selected = this.state().theme;
    const dark = selected === 'dark' || (selected === 'system' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    root.dataset['theme'] = dark ? 'dark' : 'light';
    root.dataset['showValues'] = String(this.state().showFinancialValues);
  }
}
