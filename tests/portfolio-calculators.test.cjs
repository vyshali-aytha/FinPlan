const test = require('node:test');
const assert = require('node:assert/strict');

const {
  validateAllocation,
  calculateCategoryAllocation,
  calculateTotalInvested,
  calculateCategorySipFutureValue,
  calculatePortfolioProjection,
  calculateEstimatedTax,
  calculatePortfolioTaxBreakdown,
  generateInvestmentSchedule,
} = require('../src/utils/portfolio-calculators');

const closeTo = (actual, expected, tolerance = 0.01) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
};

const categories = [
  { id: 'a', label: 'A', allocation: 50, expectedReturn: 10, taxType: 'No tax estimate', taxRate: 0 },
  { id: 'b', label: 'B', allocation: 50, expectedReturn: 20, taxType: 'No tax estimate', taxRate: 0 },
];

test('portfolio allocation validates exact 100 percent', () => {
  assert.equal(validateAllocation(categories), 100);
  assert.throws(
    () => validateAllocation([{ label: 'A', allocation: 99 }]),
    /must equal exactly 100/
  );
  assert.throws(
    () => validateAllocation([{ label: 'A', allocation: 101 }]),
    /must equal exactly 100/
  );
  assert.throws(
    () => validateAllocation([{ label: 'A', allocation: -1 }]),
    /cannot be negative/
  );
  assert.throws(
    () => validateAllocation([{ label: 'A', allocation: 0 }]),
    /must equal exactly 100/
  );
  assert.throws(
    () => validateAllocation([{ label: 'A', allocation: '' }]),
    /Enter Allocation percentage/
  );
});

test('category allocation and total invested are calculated', () => {
  assert.equal(
    calculateCategoryAllocation({ monthlySip: 10000, allocation: 25 }),
    2500
  );
  assert.equal(
    calculateTotalInvested({
      monthlySip: 10000,
      timePeriod: 2,
      timeUnit: 'years',
    }),
    240000
  );
});

test('category SIP supports zero return and positive return', () => {
  const zero = calculateCategorySipFutureValue({
    monthlyInvestment: 1000,
    annualReturn: 0,
    timePeriod: 1,
    timeUnit: 'years',
    method: 'cagr',
  });
  const positive = calculateCategorySipFutureValue({
    monthlyInvestment: 1000,
    annualReturn: 12,
    timePeriod: 1,
    timeUnit: 'years',
    method: 'cagr',
  });

  assert.equal(zero, 12000);
  closeTo(positive, 12809.33, 0.01);
});

test('portfolio projection supports both methods and category totals', () => {
  const cagr = calculatePortfolioProjection({
    monthlySip: 10000,
    timePeriod: 2,
    timeUnit: 'years',
    method: 'cagr',
    categories,
  });
  const annual = calculatePortfolioProjection({
    monthlySip: 10000,
    timePeriod: 2,
    timeUnit: 'years',
    method: 'annual',
    categories,
  });

  assert.equal(cagr.totalInvested, 240000);
  assert.equal(annual.totalInvested, 240000);
  closeTo(
    cagr.categories.reduce((total, category) => total + category.futureValue, 0),
    cagr.totalFutureValue,
    0.01
  );
  closeTo(
    annual.categories.reduce((total, category) => total + category.futureValue, 0),
    annual.totalFutureValue,
    0.01
  );
});

test('tax estimation applies only to positive gains', () => {
  assert.equal(calculateEstimatedTax({ gain: 1000, taxRate: 10 }), 100);
  assert.equal(calculateEstimatedTax({ gain: 0, taxRate: 10 }), 0);
  assert.equal(calculateEstimatedTax({ gain: -1000, taxRate: 10 }), 0);
  assert.equal(calculateEstimatedTax({ gain: 1000, taxRate: 0 }), 0);
});

test('portfolio tax breakdown applies selected types and rates', () => {
  const result = calculatePortfolioTaxBreakdown({
    totalInvested: 100,
    totalFutureValue: 150,
    totalGain: 50,
    categories: [
      {
        id: 'a',
        gain: 50,
        futureValue: 150,
        taxType: 'LTCG',
        taxRate: 10,
      },
      {
        id: 'b',
        gain: -10,
        futureValue: 90,
        taxType: 'STCG',
        taxRate: 20,
      },
      {
        id: 'c',
        gain: 20,
        futureValue: 120,
        taxType: 'No tax estimate',
        taxRate: 20,
      },
    ],
  });

  assert.equal(result.categories[0].tax, 5);
  assert.equal(result.categories[1].tax, 0);
  assert.equal(result.categories[2].tax, 0);
  assert.equal(result.totalTax, 5);
  assert.equal(result.postTaxValue, 355);
});

test('investment schedule supports frequencies and month-end dates', () => {
  const monthly = generateInvestmentSchedule({
    monthlySip: 1000,
    timePeriod: 1,
    timeUnit: 'years',
    startDate: '2026-01-31',
    frequency: 'monthly',
    annualReturn: 12,
  });
  const quarterly = generateInvestmentSchedule({
    monthlySip: 1000,
    timePeriod: 1,
    timeUnit: 'years',
    startDate: '2026-01-31',
    frequency: 'quarterly',
    annualReturn: 12,
  });

  assert.equal(monthly.schedule.length, 12);
  assert.equal(monthly.schedule[0].investmentDate, '2026-01-31');
  assert.equal(monthly.schedule[1].investmentDate, '2026-02-28');
  assert.equal(monthly.totalInvested, 12000);
  assert.equal(quarterly.schedule.length, 4);
  assert.equal(quarterly.schedule[0].amount, 3000);
  assert.equal(quarterly.schedule[1].investmentDate, '2026-04-30');
  assert.equal(quarterly.totalInvested, 12000);
});

test('investment schedule handles partial tenure and invalid dates', () => {
  const partial = generateInvestmentSchedule({
    monthlySip: 1000,
    timePeriod: 10,
    timeUnit: 'months',
    startDate: '2026-01-01',
    frequency: 'quarterly',
    annualReturn: 10,
  });

  assert.equal(partial.schedule.length, 4);
  assert.equal(partial.schedule[3].amount, 1000);
  assert.equal(partial.totalInvested, 10000);
  assert.throws(
    () =>
      generateInvestmentSchedule({
        monthlySip: 1000,
        timePeriod: 10,
        timeUnit: 'months',
        startDate: '2026-02-31',
        frequency: 'monthly',
        annualReturn: 10,
      }),
    /valid date/
  );
});
