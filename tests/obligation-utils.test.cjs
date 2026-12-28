const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculateNextDueDate,
  getObligationSections,
} = require('../src/utils/obligation-utils');

test('recurring obligation next due dates handle month-end cases', () => {
  assert.equal(
    calculateNextDueDate('2026-01-31', 'monthly', '2026-02-01'),
    '2026-02-28'
  );
  assert.equal(
    calculateNextDueDate('2026-01-31', 'quarterly', '2026-05-01'),
    '2026-07-30'
  );
  assert.equal(
    calculateNextDueDate('2026-01-31', 'weekly', '2026-02-10'),
    '2026-02-14'
  );
});

test('one-time obligations keep their original due date', () => {
  assert.equal(
    calculateNextDueDate('2026-12-31', 'one-time', '2027-01-01'),
    '2026-12-31'
  );
});

test('marking a recurring obligation paid advances beyond today', () => {
  assert.equal(
    calculateNextDueDate(
      '2026-12-31',
      'monthly',
      '2026-12-31',
      false
    ),
    '2027-01-31'
  );
});

test('obligation sections identify upcoming and overdue records', () => {
  const sections = getObligationSections(
    [
      {
        id: 'upcoming',
        status: 'pending',
        frequency: 'monthly',
        nextDueDate: '2026-12-31',
      },
      {
        id: 'overdue',
        status: 'pending',
        frequency: 'monthly',
        nextDueDate: '2026-12-01',
      },
      {
        id: 'next-recurring',
        status: 'paid',
        frequency: 'monthly',
        nextDueDate: '2027-01-31',
      },
      {
        id: 'paid-onetime',
        status: 'paid',
        frequency: 'one-time',
        nextDueDate: '2026-12-31',
      },
    ],
    '2026-12-28'
  );

  assert.deepEqual(
    sections.upcoming.map((item) => item.id),
    ['upcoming', 'next-recurring']
  );
  assert.deepEqual(
    sections.overdue.map((item) => item.id),
    ['overdue']
  );
});
