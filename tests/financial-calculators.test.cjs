const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculateSimpleInterest,
  calculateCompoundInterest,
  calculateSip,
  calculateLumpsum,
  calculateFd,
  calculateRd,
  calculateEmi,
  calculateCagr,
  calculateXirr,
  calculateInflation,
} = require('../src/utils/financial-calculators');

const closeTo = (actual, expected, tolerance = 0.01) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
};

test('simple interest reference case', () => {
  const result = calculateSimpleInterest({
    principal: 10000,
    annualRate: 10,
    timePeriod: 2,
    timeUnit: 'years',
  });

  assert.equal(result.interest, 2000);
  assert.equal(result.total, 12000);
});

test('simple interest converts months and days to years', () => {
  const months = calculateSimpleInterest({
    principal: 10000,
    annualRate: 12,
    timePeriod: 6,
    timeUnit: 'months',
  });
  const days = calculateSimpleInterest({
    principal: 10000,
    annualRate: 12,
    timePeriod: 365,
    timeUnit: 'days',
  });

  assert.equal(months.interest, 600);
  assert.equal(days.interest, 1200);
});

test('compound interest reference case', () => {
  const result = calculateCompoundInterest({
    principal: 10000,
    annualRate: 10,
    timePeriod: 2,
    timeUnit: 'years',
    compoundingFrequency: 'annually',
  });

  assert.equal(result.interest, 2100);
  assert.equal(result.total, 12100);
});

test('compound interest uses selected compounding frequency', () => {
  const result = calculateCompoundInterest({
    principal: 10000,
    annualRate: 12,
    timePeriod: 1,
    timeUnit: 'years',
    compoundingFrequency: 'monthly',
  });

  closeTo(result.interest, 1268.25, 0.01);
});

test('lumpsum reference case', () => {
  const result = calculateLumpsum({
    principal: 10000,
    annualReturn: 10,
    timePeriod: 2,
    timeUnit: 'years',
  });

  assert.equal(result.total, 12100);
});

test('SIP uses beginning-of-month contributions', () => {
  const result = calculateSip({
    monthlyInvestment: 1000,
    annualReturn: 12,
    timePeriod: 1,
    timeUnit: 'years',
  });

  assert.equal(result.invested, 12000);
  closeTo(result.total, 12809.33, 0.01);
  closeTo(result.interest, 809.33, 0.01);
});

test('SIP supports zero annual return', () => {
  const result = calculateSip({
    monthlyInvestment: 1000,
    annualReturn: 0,
    timePeriod: 12,
    timeUnit: 'months',
  });

  assert.equal(result.total, 12000);
  assert.equal(result.interest, 0);
});

test('FD uses standard compounding', () => {
  const result = calculateFd({
    deposit: 10000,
    annualRate: 10,
    timePeriod: 2,
    timeUnit: 'years',
    compoundingFrequency: 'annually',
  });

  assert.equal(result.interest, 2100);
  assert.equal(result.total, 12100);
});

test('RD uses a separate monthly annuity calculation', () => {
  const result = calculateRd({
    monthlyDeposit: 1000,
    annualRate: 12,
    timePeriod: 1,
    timeUnit: 'years',
    compoundingFrequency: 'monthly',
  });

  assert.equal(result.invested, 12000);
  closeTo(result.total, 12809.33, 0.01);
  closeTo(result.interest, 809.33, 0.01);
});

test('EMI reference case', () => {
  const result = calculateEmi({
    loanAmount: 100000,
    annualRate: 12,
    timePeriod: 12,
    timeUnit: 'months',
  });

  closeTo(result.emi, 8884.88, 0.01);
});

test('EMI handles zero interest separately', () => {
  const result = calculateEmi({
    loanAmount: 120000,
    annualRate: 0,
    timePeriod: 1,
    timeUnit: 'years',
  });

  assert.equal(result.emi, 10000);
  assert.equal(result.interest, 0);
});

test('CAGR reference case', () => {
  const result = calculateCagr({
    initialValue: 10000,
    finalValue: 12100,
    timePeriod: 2,
  });

  closeTo(result.cagr, 10, 0.00001);
  assert.equal(result.growth, 2100);
});

test('XIRR finds the annualized rate', () => {
  const result = calculateXirr([
    { date: '2025-01-01', amount: -1000 },
    { date: '2026-01-01', amount: 1100 },
  ]);

  closeTo(result, 0.1, 0.00001);
});

test('XIRR rejects invalid cash flows', () => {
  assert.throws(
    () =>
      calculateXirr([
        { date: '2025-01-01', amount: -1000 },
        { date: '2026-01-01', amount: -1100 },
      ]),
    /at least one negative and one positive/
  );

  assert.throws(
    () =>
      calculateXirr([
        { date: '2025-02-31', amount: -1000 },
        { date: '2026-01-01', amount: 1100 },
      ]),
    /valid date/
  );
});

test('inflation calculation', () => {
  const result = calculateInflation({
    currentCost: 10000,
    annualRate: 10,
    years: 2,
  });

  assert.equal(result.futureCost, 12100);
  assert.equal(result.additional, 2100);
});

test('empty and negative inputs are rejected', () => {
  assert.throws(
    () =>
      calculateSimpleInterest({
        principal: '',
        annualRate: 10,
        timePeriod: 2,
        timeUnit: 'years',
      }),
    /Enter Principal amount/
  );

  assert.throws(
    () =>
      calculateEmi({
        loanAmount: -100,
        annualRate: 12,
        timePeriod: 12,
        timeUnit: 'months',
      }),
    /greater than zero/
  );
});
