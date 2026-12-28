const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculatePurposeGoal,
  calculateRetirementExpenses,
  calculateRetirementCorpus,
  calculateFutureValueOfSavings,
  calculateFutureValueOfMonthlyContributions,
  calculateRequiredMonthlyRetirementInvestment,
  calculateRetirementPlan,
  calculateSavingsGoal,
  calculateSavingsGoalSummary,
} = require('../src/utils/financial-calculators');

const closeTo = (actual, expected, tolerance = 0.01) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} to be within ${tolerance} of ${expected}`
  );
};

test('purpose goal supports zero inflation', () => {
  const result = calculatePurposeGoal({
    currentCost: 100000,
    annualInflationRate: 0,
    years: 5,
  });

  assert.equal(result.futureCost, 100000);
  assert.equal(result.additional, 0);
});

test('purpose goal applies positive inflation over different durations', () => {
  const fiveYears = calculatePurposeGoal({
    currentCost: 100000,
    annualInflationRate: 10,
    years: 5,
  });
  const tenYears = calculatePurposeGoal({
    currentCost: 100000,
    annualInflationRate: 10,
    years: 10,
  });

  closeTo(fiveYears.futureCost, 161051, 0.01);
  closeTo(tenYears.futureCost, 259374.25, 0.01);
});

test('purpose goal rejects invalid inputs', () => {
  assert.throws(
    () =>
      calculatePurposeGoal({
        currentCost: -1,
        annualInflationRate: 5,
        years: 5,
      }),
    /cannot be negative/
  );
  assert.throws(
    () =>
      calculatePurposeGoal({
        currentCost: 100,
        annualInflationRate: 5,
        years: 0,
      }),
    /greater than zero/
  );
});

test('retirement expenses handle zero and positive inflation', () => {
  const zero = calculateRetirementExpenses({
    currentMonthlyExpenses: 10000,
    annualInflationRate: 0,
    yearsUntilRetirement: 10,
  });
  const positive = calculateRetirementExpenses({
    currentMonthlyExpenses: 10000,
    annualInflationRate: 6,
    yearsUntilRetirement: 10,
  });

  assert.equal(zero.monthlyExpenseAtRetirement, 10000);
  assert.equal(zero.annualExpenseAtRetirement, 120000);
  closeTo(positive.monthlyExpenseAtRetirement, 17908.48, 0.01);
});

test('retirement corpus handles zero return and equal return-inflation', () => {
  const zero = calculateRetirementCorpus({
    annualExpenseAtRetirement: 120000,
    annualPostRetirementReturn: 0,
    annualInflationRate: 0,
    retirementDuration: 20,
  });
  const equal = calculateRetirementCorpus({
    annualExpenseAtRetirement: 120000,
    annualPostRetirementReturn: 5,
    annualInflationRate: 5,
    retirementDuration: 20,
  });

  assert.equal(zero, 2400000);
  closeTo(equal, 2285714.29, 0.01);
});

test('future savings and monthly contributions use pre-retirement return', () => {
  const savings = calculateFutureValueOfSavings({
    currentSavings: 100000,
    annualReturn: 12,
    years: 10,
  });
  const contributions = calculateFutureValueOfMonthlyContributions({
    monthlyInvestment: 1000,
    annualReturn: 12,
    years: 10,
  });

  closeTo(savings, 310584.82, 0.01);
  closeTo(contributions, 232339.08, 0.01);
});

test('required monthly retirement investment handles zero return', () => {
  const result = calculateRequiredMonthlyRetirementInvestment({
    targetCorpus: 240000,
    currentSavingsFutureValue: 0,
    annualReturn: 0,
    years: 10,
  });

  assert.equal(result, 2000);
});

test('retirement plan calculates surplus and shortfall', () => {
  const surplus = calculateRetirementPlan({
    currentAge: 30,
    retirementAge: 60,
    currentMonthlyExpenses: 1000,
    annualInflationRate: 0,
    preRetirementAnnualReturn: 0,
    postRetirementAnnualReturn: 0,
    retirementDuration: 20,
    currentRetirementSavings: 240000,
    plannedMonthlyRetirementInvestment: 0,
  });
  const shortfall = calculateRetirementPlan({
    currentAge: 30,
    retirementAge: 60,
    currentMonthlyExpenses: 1000,
    annualInflationRate: 0,
    preRetirementAnnualReturn: 0,
    postRetirementAnnualReturn: 0,
    retirementDuration: 20,
    currentRetirementSavings: 0,
    plannedMonthlyRetirementInvestment: 0,
  });

  assert.equal(surplus.status, 'surplus');
  assert.equal(surplus.surplusOrShortfall, 0);
  assert.equal(surplus.requiredMonthlyInvestment, 0);
  assert.equal(shortfall.status, 'shortfall');
  assert.equal(shortfall.requiredMonthlyInvestment, 666.67);
});

test('retirement plan rejects invalid ages', () => {
  assert.throws(
    () =>
      calculateRetirementPlan({
        currentAge: 60,
        retirementAge: 60,
        currentMonthlyExpenses: 1000,
        annualInflationRate: 5,
        preRetirementAnnualReturn: 10,
        postRetirementAnnualReturn: 5,
        retirementDuration: 20,
        currentRetirementSavings: 0,
        plannedMonthlyRetirementInvestment: 0,
      }),
    /greater than current age/
  );
});

test('savings goal supports new, partial, completed and past-date goals', () => {
  const newGoal = calculateSavingsGoal({
    targetAmount: 12000,
    currentSaved: 0,
    targetDate: '2027-01-01',
    currentDate: '2026-01-01',
  });
  const partial = calculateSavingsGoal({
    targetAmount: 12000,
    currentSaved: 3000,
    targetDate: '2027-01-01',
    currentDate: '2026-01-01',
  });
  const completed = calculateSavingsGoal({
    targetAmount: 12000,
    currentSaved: 12000,
    targetDate: '2027-01-01',
    currentDate: '2026-01-01',
  });
  const past = calculateSavingsGoal({
    targetAmount: 12000,
    currentSaved: 3000,
    targetDate: '2025-01-01',
    currentDate: '2026-01-01',
  });

  assert.equal(newGoal.remaining, 12000);
  assert.equal(newGoal.remainingMonths, 12);
  assert.equal(newGoal.requiredMonthlySavings, 1000);
  assert.equal(partial.progressPercentage, 25);
  assert.equal(partial.requiredMonthlySavings, 750);
  assert.equal(completed.completed, true);
  assert.equal(completed.remaining, 0);
  assert.equal(completed.requiredMonthlySavings, 0);
  assert.equal(past.pastTargetDate, true);
  assert.equal(past.requiredMonthlySavings, 9000);
});

test('savings goal summary uses aggregate saved and target amounts', () => {
  const summary = calculateSavingsGoalSummary([
    { targetAmount: 10000, currentSaved: 2500 },
    { targetAmount: 20000, currentSaved: 5000 },
  ]);

  assert.equal(summary.totalGoals, 2);
  assert.equal(summary.totalTargetAmount, 30000);
  assert.equal(summary.totalSavedAmount, 7500);
  assert.equal(summary.overallProgress, 25);
});

test('savings goal rejects invalid dates and amounts', () => {
  assert.throws(
    () =>
      calculateSavingsGoal({
        targetAmount: 10000,
        currentSaved: 0,
        targetDate: '2027-02-31',
        currentDate: '2026-01-01',
      }),
    /valid date/
  );
  assert.throws(
    () =>
      calculateSavingsGoal({
        targetAmount: -100,
        currentSaved: 0,
        targetDate: '2027-01-01',
        currentDate: '2026-01-01',
      }),
    /greater than zero/
  );
});
