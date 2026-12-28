const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeOptionalText,
  runMutationSafely,
  runCalculationWithHistory,
  mergeObligationEdit,
} = require('../src/utils/phase6b-utils');

test('null descriptions are normalized for savings goal editing', () => {
  assert.equal(normalizeOptionalText(null), '');
  assert.equal(normalizeOptionalText(undefined), '');
  assert.equal(normalizeOptionalText('Existing description'), 'Existing description');
});

test('obligation edit preserves paid status and advanced next date', () => {
  const existing = {
    id: 'obligation-1',
    dueDate: '2026-01-31',
    frequency: 'monthly',
    status: 'paid',
    nextDueDate: '2027-01-31',
  };
  const fields = {
    dueDate: '2026-01-31',
    frequency: 'monthly',
    name: 'Rent',
  };
  const result = mergeObligationEdit(
    existing,
    fields,
    () => {
      throw new Error('Date calculation should not be called');
    }
  );

  assert.equal(result.status, 'paid');
  assert.equal(result.nextDueDate, '2027-01-31');
});

test('obligation edit recalculates next date after due date change', () => {
  const existing = {
    id: 'obligation-1',
    dueDate: '2026-01-31',
    frequency: 'monthly',
    status: 'paid',
    nextDueDate: '2027-01-31',
  };
  const fields = {
    dueDate: '2026-02-28',
    frequency: 'monthly',
    name: 'Rent',
  };
  const result = mergeObligationEdit(
    existing,
    fields,
    (dueDate, frequency) => {
      assert.equal(dueDate, '2026-02-28');
      assert.equal(frequency, 'monthly');
      return '2027-02-28';
    }
  );

  assert.equal(result.status, 'paid');
  assert.equal(result.nextDueDate, '2027-02-28');
});

test('valid calculation result remains when history persistence fails', async () => {
  let historyError = null;
  const result = await runCalculationWithHistory({
    calculate: () => ({ total: 12000 }),
    saveHistory: async () => {
      throw new Error('database unavailable');
    },
    onHistoryError: (error) => {
      historyError = error;
    },
  });

  assert.deepEqual(result, { total: 12000 });
  assert.equal(historyError.message, 'database unavailable');
});

test('database mutation failure is caught without changing state', async () => {
  let state = { count: 1 };
  const outcome = await runMutationSafely(
    async () => {
      throw new Error('write failed');
    },
    () => {}
  );

  assert.equal(outcome.ok, false);
  assert.equal(outcome.error.message, 'write failed');
  assert.deepEqual(state, { count: 1 });
});
