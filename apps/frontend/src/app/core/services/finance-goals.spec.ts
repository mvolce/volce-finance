import { FinanceStore, GOALS_STORAGE_KEY } from './finance-store';

describe('FinanceStore goals', () => {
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

  const validGoal = () => ({
    name: 'Reserva de emergência',
    targetAmount: 10000,
    currentAmount: 2500,
    deadline: '2099-12-31'
  });

  it('creates a goal', () => {
    const result = store.saveGoal(validGoal());
    expect(result.ok).toBe(true);
    expect(store.goals()).toHaveLength(1);
    expect(store.goals()[0].createdAt).toBeTruthy();
  });

  it('edits a goal without changing its id or creation date', () => {
    const created = store.saveGoal(validGoal()).goal!;
    store.saveGoal({ ...validGoal(), name: 'Reserva atualizada', currentAmount: 4000 }, created.id);
    const edited = store.goals()[0];
    expect(edited.name).toBe('Reserva atualizada');
    expect(edited.id).toBe(created.id);
    expect(edited.createdAt).toBe(created.createdAt);
  });

  it('deletes a goal', () => {
    const created = store.saveGoal(validGoal()).goal!;
    store.deleteGoal(created.id);
    expect(store.goals()).toHaveLength(0);
  });

  it('validates blank name, amounts and deadline', () => {
    expect(store.saveGoal({ ...validGoal(), name: '   ' }).ok).toBe(false);
    expect(store.saveGoal({ ...validGoal(), targetAmount: 0 }).ok).toBe(false);
    expect(store.saveGoal({ ...validGoal(), currentAmount: -1 }).ok).toBe(false);
    expect(store.saveGoal({ ...validGoal(), currentAmount: 10001 }).ok).toBe(false);
    expect(store.saveGoal({ ...validGoal(), deadline: '' }).ok).toBe(false);
    expect(store.saveGoal({ ...validGoal(), deadline: '2026-02-31' }).ok).toBe(false);
    expect(store.goals()).toHaveLength(0);
  });

  it('rejects duplicate names ignoring case and surrounding spaces', () => {
    store.saveGoal(validGoal());
    const duplicate = store.saveGoal({ ...validGoal(), name: '  RESERVA DE EMERGÊNCIA  ' });
    expect(duplicate.ok).toBe(false);
    expect(duplicate.error).toContain('Já existe');
  });

  it('calculates progress percentage', () => {
    const goal = store.saveGoal(validGoal()).goal!;
    expect(store.goalProgress(goal)).toBe(25);
  });

  it('calculates the remaining amount', () => {
    const goal = store.saveGoal(validGoal()).goal!;
    expect(store.goalRemaining(goal)).toBe(7500);
  });

  it('returns completed status when the target is reached', () => {
    const goal = store.saveGoal({ ...validGoal(), currentAmount: 10000 }).goal!;
    expect(store.goalStatus(goal, '2026-01-01')).toBe('Concluída');
  });

  it('returns overdue status when an unfinished deadline has passed', () => {
    const goal = store.saveGoal({ ...validGoal(), deadline: '2025-01-01' }).goal!;
    expect(store.goalStatus(goal, '2026-01-01')).toBe('Atrasada');
  });

  it('restores persisted goals after store reinitialization', () => {
    store.saveGoal(validGoal());
    const restored = new FinanceStore();
    expect(restored.goals()).toHaveLength(1);
    expect(restored.goals()[0].name).toBe(validGoal().name);
    const persisted = JSON.parse(localStorage.getItem(GOALS_STORAGE_KEY)!);
    expect(persisted[0].progress).toBeUndefined();
    expect(persisted[0].status).toBeUndefined();
  });

  it('generates a unique id even after reloading with a colliding id', () => {
    const timestamp = 1700000000000;
    const uuid = '00000000-0000-4000-8000-000000000000';
    vi.spyOn(Date, 'now').mockReturnValue(timestamp);
    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(uuid);
    const collidingId = `goal-${timestamp.toString(36)}-${uuid}-0`;
    localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify([{
      id: collidingId, ...validGoal(), createdAt: '2026-01-01T00:00:00.000Z'
    }]));
    const restored = new FinanceStore();
    const created = restored.saveGoal({ ...validGoal(), name: 'Viagem' }).goal!;
    expect(created.id).not.toBe(collidingId);
    expect(new Set(restored.goals().map(goal => goal.id)).size).toBe(2);
  });
});
