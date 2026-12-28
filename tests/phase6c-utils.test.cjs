const test = require('node:test');
const assert = require('node:assert/strict');

const { formatHistoryPayload } = require('../src/utils/history-format');
const {
  validateTaxRate,
  getSavedScheduleForm,
} = require('../src/utils/phase6c-utils');

test('history payload formatting creates readable input and result rows', () => {
  const formatted = formatHistoryPayload({
    calculatorType: 'Simple Interest',
    mode: 'Simple',
    calculatedAt: '2026-12-28T12:00:00.000Z',
    inputs: {
      principal: 10000,
      annualRate: 10,
      timePeriod: 2,
      timeUnit: 'years',
    },
    result: {
      principal: 10000,
      interest: 2000,
      total: 12000,
    },
  });

  assert.equal(formatted.calculatorType, 'Simple Interest');
  assert.equal(formatted.inputRows[0].label, 'Principal');
  assert.equal(formatted.inputRows[0].value, '₹10,000.00');
  assert.equal(formatted.resultRows[2].label, 'Total amount');
  assert.equal(formatted.resultRows[2].value, '₹12,000.00');
});

test('older history payloads use safe fallbacks', () => {
  const formatted = formatHistoryPayload({
    calculatorType: 'Older Calculator',
  });

  assert.equal(formatted.calculatorType, 'Older Calculator');
  assert.equal(formatted.hasDetails, false);
  assert.deepEqual(formatted.inputRows, []);
  assert.deepEqual(formatted.resultRows, []);
});

test('empty tax rate is rejected and explicit zero is accepted', () => {
  assert.throws(
    () => validateTaxRate('', 'Conservative'),
    /Enter a tax rate/
  );
  assert.throws(
    () => validateTaxRate('101', 'Conservative'),
    /between 0 and 100/
  );
  assert.equal(validateTaxRate('0', 'Conservative'), 0);
});

test('saved schedule selection populates form values', () => {
  const form = getSavedScheduleForm({
    portfolioId: 'portfolio-1',
    categoryId: 'largeCap',
    startDate: '2026-01-31',
    frequency: 'quarterly',
  });

  assert.deepEqual(form, {
    portfolioId: 'portfolio-1',
    categoryId: 'largeCap',
    startDate: '2026-01-31',
    frequency: 'quarterly',
  });
});
