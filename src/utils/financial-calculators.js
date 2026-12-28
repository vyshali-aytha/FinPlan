const COMPOUNDING_FREQUENCIES = {
  annually: 1,
  'half-yearly': 2,
  quarterly: 4,
  monthly: 12,
  daily: 365,
};

class FinancialCalculationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'FinancialCalculationError';
  }
}

function parseNumber(value, label) {
  if (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    throw new FinancialCalculationError(`Enter ${label}.`);
  }

  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new FinancialCalculationError(`${label} must be a valid number.`);
  }

  return number;
}

function requirePositive(value, label) {
  const number = parseNumber(value, label);
  if (number <= 0) {
    throw new FinancialCalculationError(`${label} must be greater than zero.`);
  }
  return number;
}

function requireNonNegative(value, label) {
  const number = parseNumber(value, label);
  if (number < 0) {
    throw new FinancialCalculationError(`${label} cannot be negative.`);
  }
  return number;
}

function requireFiniteResult(value, label) {
  if (!Number.isFinite(value)) {
    throw new FinancialCalculationError(`${label} is too large to calculate.`);
  }
  return value;
}

function roundMoney(value) {
  const rounded = Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
  return Math.sign(value) * rounded;
}

function convertTimeToYears(timePeriod, timeUnit) {
  const period = requirePositive(timePeriod, 'Time period');

  if (timeUnit === 'years') return period;
  if (timeUnit === 'months') return period / 12;
  if (timeUnit === 'days') return period / 365;

  throw new FinancialCalculationError('Select a valid time unit.');
}

function convertTimeToMonths(timePeriod, timeUnit) {
  const period = requirePositive(timePeriod, 'Time period');
  let months;

  if (timeUnit === 'years') months = period * 12;
  else if (timeUnit === 'months') months = period;
  else throw new FinancialCalculationError('Select a valid time unit.');

  const wholeMonths = Math.round(months);
  if (Math.abs(months - wholeMonths) > 1e-8) {
    throw new FinancialCalculationError('Use a duration that results in whole months.');
  }

  return wholeMonths;
}

function getCompoundingPeriods(frequency) {
  const periods = COMPOUNDING_FREQUENCIES[frequency];
  if (!periods) {
    throw new FinancialCalculationError('Select a valid compounding frequency.');
  }
  return periods;
}

function calculateSimpleInterest({ principal, annualRate, timePeriod, timeUnit }) {
  const p = requirePositive(principal, 'Principal amount');
  const r = requireNonNegative(annualRate, 'Annual interest rate');
  const years = convertTimeToYears(timePeriod, timeUnit);
  const interest = requireFiniteResult((p * r * years) / 100, 'Interest');
  const total = requireFiniteResult(p + interest, 'Total amount');

  return {
    principal: roundMoney(p),
    interest: roundMoney(interest),
    total: roundMoney(total),
  };
}

function calculateCompoundInterest({
  principal,
  annualRate,
  timePeriod,
  timeUnit,
  compoundingFrequency,
}) {
  const p = requirePositive(principal, 'Principal amount');
  const r = requireNonNegative(annualRate, 'Annual interest rate');
  const years = convertTimeToYears(timePeriod, timeUnit);
  const periodsPerYear = getCompoundingPeriods(compoundingFrequency);
  const amount = requireFiniteResult(
    p * Math.pow(1 + r / (100 * periodsPerYear), periodsPerYear * years),
    'Final amount'
  );
  const interest = requireFiniteResult(amount - p, 'Compound interest');

  return {
    principal: roundMoney(p),
    interest: roundMoney(interest),
    total: roundMoney(amount),
  };
}

function calculateSip({ monthlyInvestment, annualReturn, timePeriod, timeUnit }) {
  const payment = requirePositive(monthlyInvestment, 'Monthly investment');
  const annualRate = requireNonNegative(annualReturn, 'Annual return');
  const months = convertTimeToMonths(timePeriod, timeUnit);
  const monthlyRate = annualRate / (12 * 100);
  const invested = requireFiniteResult(payment * months, 'Invested amount');

  let futureValue;
  if (monthlyRate === 0) {
    futureValue = invested;
  } else {
    const growth = Math.pow(1 + monthlyRate, months);
    futureValue = requireFiniteResult(
      payment * ((growth - 1) / monthlyRate) * (1 + monthlyRate),
      'Future value'
    );
  }

  const returns = requireFiniteResult(futureValue - invested, 'Estimated returns');
  return {
    invested: roundMoney(invested),
    interest: roundMoney(returns),
    total: roundMoney(futureValue),
  };
}

function calculateLumpsum({ principal, annualReturn, timePeriod, timeUnit }) {
  const p = requirePositive(principal, 'Initial investment');
  const r = requireNonNegative(annualReturn, 'Annual return');
  const years = convertTimeToYears(timePeriod, timeUnit);
  const total = requireFiniteResult(p * Math.pow(1 + r / 100, years), 'Future value');
  const returns = requireFiniteResult(total - p, 'Estimated returns');

  return {
    principal: roundMoney(p),
    interest: roundMoney(returns),
    total: roundMoney(total),
  };
}

function calculateFd({
  deposit,
  annualRate,
  timePeriod,
  timeUnit,
  compoundingFrequency,
}) {
  const p = requirePositive(deposit, 'Deposit amount');
  const r = requireNonNegative(annualRate, 'Annual interest rate');
  const years = convertTimeToYears(timePeriod, timeUnit);
  const periodsPerYear = getCompoundingPeriods(compoundingFrequency);
  const total = requireFiniteResult(
    p * Math.pow(1 + r / (100 * periodsPerYear), periodsPerYear * years),
    'Maturity amount'
  );
  const interest = requireFiniteResult(total - p, 'Interest earned');

  return {
    principal: roundMoney(p),
    interest: roundMoney(interest),
    total: roundMoney(total),
  };
}

function calculateRd({
  monthlyDeposit,
  annualRate,
  timePeriod,
  timeUnit,
  compoundingFrequency,
}) {
  const payment = requirePositive(monthlyDeposit, 'Monthly deposit');
  const r = requireNonNegative(annualRate, 'Annual interest rate');
  const months = convertTimeToMonths(timePeriod, timeUnit);
  const periodsPerYear = getCompoundingPeriods(compoundingFrequency);
  const nominalPeriodicRate = r / (100 * periodsPerYear);
  const monthlyRate =
    nominalPeriodicRate === 0
      ? 0
      : Math.pow(1 + nominalPeriodicRate, periodsPerYear / 12) - 1;
  const invested = requireFiniteResult(payment * months, 'Total deposited amount');

  let total;
  if (monthlyRate === 0) {
    total = invested;
  } else {
    total = requireFiniteResult(
      payment *
        (1 + monthlyRate) *
        ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate),
      'Maturity amount'
    );
  }

  const interest = requireFiniteResult(total - invested, 'Interest earned');
  return {
    invested: roundMoney(invested),
    interest: roundMoney(interest),
    total: roundMoney(total),
  };
}

function calculateEmi({ loanAmount, annualRate, timePeriod, timeUnit }) {
  const principal = requirePositive(loanAmount, 'Loan amount');
  const annualInterest = requireNonNegative(annualRate, 'Annual interest rate');
  const months = convertTimeToMonths(timePeriod, timeUnit);
  const monthlyRate = annualInterest / (12 * 100);

  let emi;
  if (monthlyRate === 0) {
    emi = principal / months;
  } else {
    const growth = Math.pow(1 + monthlyRate, months);
    emi = (principal * monthlyRate * growth) / (growth - 1);
  }

  emi = requireFiniteResult(emi, 'Monthly EMI');
  const total = requireFiniteResult(emi * months, 'Total payable');
  const interest = requireFiniteResult(total - principal, 'Total interest');

  return {
    principal: roundMoney(principal),
    emi: roundMoney(emi),
    total: roundMoney(total),
    interest: roundMoney(interest),
  };
}

function calculateCagr({ initialValue, finalValue, timePeriod }) {
  const initial = requirePositive(initialValue, 'Initial investment');
  const final = requireNonNegative(finalValue, 'Final investment value');
  const years = requirePositive(timePeriod, 'Investment duration');
  const cagr = requireFiniteResult(
    (Math.pow(final / initial, 1 / years) - 1) * 100,
    'CAGR'
  );
  const growth = requireFiniteResult(final - initial, 'Total growth');

  return {
    initial: roundMoney(initial),
    final: roundMoney(final),
    cagr,
    growth: roundMoney(growth),
  };
}

function parseDate(value) {
  if (typeof value !== 'string' || !/^(\d{4})-(\d{2})-(\d{2})$/.test(value)) {
    throw new FinancialCalculationError('Use dates in YYYY-MM-DD format.');
  }

  const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const timestamp = Date.UTC(Number(year), Number(month) - 1, Number(day));
  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    throw new FinancialCalculationError(`"${value}" is not a valid date.`);
  }

  return timestamp;
}

function calculateXirr(cashFlows) {
  if (!Array.isArray(cashFlows) || cashFlows.length < 2) {
    throw new FinancialCalculationError('Enter at least two cash flows.');
  }

  const parsed = cashFlows.map((flow) => ({
    date: parseDate(flow.date),
    amount: parseNumber(flow.amount, 'Cash flow amount'),
  }));

  if (parsed.some((flow) => flow.amount === 0)) {
    throw new FinancialCalculationError('Cash flow amounts cannot be zero.');
  }
  if (!parsed.some((flow) => flow.amount < 0) || !parsed.some((flow) => flow.amount > 0)) {
    throw new FinancialCalculationError(
      'Enter at least one negative and one positive cash flow.'
    );
  }

  const firstDate = Math.min(...parsed.map((flow) => flow.date));
  const flows = parsed.map((flow) => ({
    amount: flow.amount,
    years: (flow.date - firstDate) / (365 * 24 * 60 * 60 * 1000),
  }));

  const npv = (rate) => {
    let value = 0;
    for (const flow of flows) {
      const term = flow.amount * Math.pow(1 + rate, -flow.years);
      if (!Number.isFinite(term)) return null;
      value += term;
      if (!Number.isFinite(value)) return null;
    }
    return value;
  };

  const derivative = (rate) => {
    let value = 0;
    for (const flow of flows) {
      const term =
        -flow.years * flow.amount * Math.pow(1 + rate, -flow.years - 1);
      if (!Number.isFinite(term)) return null;
      value += term;
      if (!Number.isFinite(value)) return null;
    }
    return value;
  };

  let guess = 0.1;
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const value = npv(guess);
    const slope = derivative(guess);
    if (value !== null && Math.abs(value) < 1e-7) return guess;
    if (value === null || slope === null || slope === 0) break;

    const next = guess - value / slope;
    if (!Number.isFinite(next) || next <= -1 || next > 100) break;
    if (Math.abs(next - guess) < 1e-10) return next;
    guess = next;
  }

  let low = -0.999;
  let high = 100;
  let lowValue = npv(low);
  let highValue = npv(high);

  if (lowValue === null || highValue === null || lowValue * highValue > 0) {
    let previousRate = low;
    let previousValue = lowValue;

    for (let index = 1; index <= 2000; index += 1) {
      const rate = low + ((high - low) * index) / 2000;
      const value = npv(rate);
      if (value === null) {
        previousRate = rate;
        previousValue = null;
        continue;
      }

      if (previousValue !== null && previousValue * value <= 0) {
        low = previousRate;
        high = rate;
        lowValue = previousValue;
        highValue = value;
        break;
      }

      previousRate = rate;
      previousValue = value;
    }
  }

  if (
    lowValue === null ||
    highValue === null ||
    lowValue * highValue > 0 ||
    !Number.isFinite(lowValue) ||
    !Number.isFinite(highValue)
  ) {
    throw new FinancialCalculationError(
      'A valid XIRR could not be found for these cash flows.'
    );
  }

  for (let iteration = 0; iteration < 100; iteration += 1) {
    const midpoint = (low + high) / 2;
    const midpointValue = npv(midpoint);
    if (midpointValue === null) break;
    if (Math.abs(midpointValue) < 1e-7) return midpoint;

    if (lowValue * midpointValue <= 0) {
      high = midpoint;
      highValue = midpointValue;
    } else {
      low = midpoint;
      lowValue = midpointValue;
    }
  }

  const result = (low + high) / 2;
  if (Math.abs(npv(result)) > 1e-5) {
    throw new FinancialCalculationError(
      'A valid XIRR could not be found for these cash flows.'
    );
  }

  return result;
}

function calculateInflation({ currentCost, annualRate, years }) {
  const cost = requirePositive(currentCost, 'Current cost');
  const rate = requireNonNegative(annualRate, 'Annual inflation rate');
  const duration = requirePositive(years, 'Number of years');
  const futureCost = requireFiniteResult(
    cost * Math.pow(1 + rate / 100, duration),
    'Future cost'
  );
  const additional = requireFiniteResult(futureCost - cost, 'Additional amount');

  return {
    currentCost: roundMoney(cost),
    futureCost: roundMoney(futureCost),
    additional: roundMoney(additional),
  };
}

function calculateFutureCost({ currentCost, annualRate, years }) {
  return calculateInflation({ currentCost, annualRate, years });
}

function calculatePurposeGoal({
  currentCost,
  annualInflationRate,
  years,
}) {
  const cost = requireNonNegative(currentCost, 'Current estimated cost');
  const inflation = requireNonNegative(
    annualInflationRate,
    'Annual inflation rate'
  );
  const duration = requirePositive(years, 'Years remaining');
  const result = calculateFutureCost({
    currentCost: cost,
    annualRate: inflation,
    years: duration,
  });

  return {
    currentCost: result.currentCost,
    inflationRate: roundMoney(inflation),
    years: roundMoney(duration),
    futureCost: result.futureCost,
    additional: result.additional,
  };
}

function calculateRetirementExpenses({
  currentMonthlyExpenses,
  annualInflationRate,
  yearsUntilRetirement,
}) {
  const expenses = requireNonNegative(
    currentMonthlyExpenses,
    'Current monthly household expenses'
  );
  const inflation = requireNonNegative(
    annualInflationRate,
    'Annual inflation rate'
  );
  const years = requireNonNegative(
    yearsUntilRetirement,
    'Years until retirement'
  );
  const monthlyExpense = requireFiniteResult(
    expenses * Math.pow(1 + inflation / 100, years),
    'Monthly expense at retirement'
  );
  const annualExpense = requireFiniteResult(
    monthlyExpense * 12,
    'Annual expense at retirement'
  );

  return {
    monthlyExpenseAtRetirement: roundMoney(monthlyExpense),
    annualExpenseAtRetirement: roundMoney(annualExpense),
  };
}

function calculateRetirementCorpus({
  annualExpenseAtRetirement,
  annualPostRetirementReturn,
  annualInflationRate,
  retirementDuration,
}) {
  const annualExpense = requireNonNegative(
    annualExpenseAtRetirement,
    'Annual expense at retirement'
  );
  const postReturn = requireNonNegative(
    annualPostRetirementReturn,
    'Annual return during retirement'
  );
  const inflation = requireNonNegative(
    annualInflationRate,
    'Annual inflation rate'
  );
  const duration = requirePositive(retirementDuration, 'Retirement duration');
  const postReturnRate = postReturn / 100;
  const inflationRate = inflation / 100;

  let corpus;
  if (Math.abs(postReturnRate - inflationRate) < 1e-12) {
    // When return and inflation are equal, the discounted growing annuity
    // simplifies to annual expense × duration / (1 + return).
    corpus =
      (annualExpense * duration) / (1 + postReturnRate);
  } else {
    // Present value of a growing annuity: expenses grow with inflation,
    // while the corpus earns the post-retirement return.
    const growthRatio = (1 + inflationRate) / (1 + postReturnRate);
    corpus =
      (annualExpense *
        (1 - Math.pow(growthRatio, duration))) /
      (postReturnRate - inflationRate);
  }

  return roundMoney(requireFiniteResult(corpus, 'Required retirement corpus'));
}

function calculateFutureValueOfSavings({
  currentSavings,
  annualReturn,
  years,
}) {
  const savings = requireNonNegative(currentSavings, 'Current retirement savings');
  const annualRate = requireNonNegative(annualReturn, 'Annual return');
  const duration = requirePositive(years, 'Years until retirement');
  const futureValue = requireFiniteResult(
    savings * Math.pow(1 + annualRate / 100, duration),
    'Projected current savings'
  );

  return roundMoney(futureValue);
}

function calculateFutureValueOfMonthlyContributions({
  monthlyInvestment,
  annualReturn,
  years,
}) {
  const payment = requireNonNegative(
    monthlyInvestment,
    'Monthly retirement investment'
  );
  const annualRate = requireNonNegative(annualReturn, 'Annual return');
  const duration = requirePositive(years, 'Years until retirement');
  const months = duration * 12;
  const monthlyRate = annualRate / (12 * 100);

  let futureValue;
  if (monthlyRate === 0) {
    futureValue = payment * months;
  } else {
    futureValue =
      payment *
      (1 + monthlyRate) *
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  }

  return roundMoney(
    requireFiniteResult(futureValue, 'Projected monthly investments')
  );
}

function calculateRequiredMonthlyRetirementInvestment({
  targetCorpus,
  currentSavingsFutureValue,
  annualReturn,
  years,
}) {
  const target = requireNonNegative(targetCorpus, 'Target retirement corpus');
  const currentFutureValue = requireNonNegative(
    currentSavingsFutureValue,
    'Projected current savings'
  );
  const annualRate = requireNonNegative(annualReturn, 'Annual return');
  const duration = requirePositive(years, 'Years until retirement');
  const shortfall = target - currentFutureValue;

  if (shortfall <= 0) return 0;

  const months = duration * 12;
  const monthlyRate = annualRate / (12 * 100);
  let contributionFactor;

  if (monthlyRate === 0) {
    contributionFactor = months;
  } else {
    contributionFactor =
      (1 + monthlyRate) *
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  }

  return roundMoney(
    requireFiniteResult(
      shortfall / contributionFactor,
      'Required monthly retirement investment'
    )
  );
}

function calculateRetirementPlan({
  currentAge,
  retirementAge,
  currentMonthlyExpenses,
  annualInflationRate,
  preRetirementAnnualReturn,
  postRetirementAnnualReturn,
  retirementDuration,
  currentRetirementSavings,
  plannedMonthlyRetirementInvestment,
}) {
  const age = requireNonNegative(currentAge, 'Current age');
  const targetAge = requirePositive(retirementAge, 'Retirement age');
  if (!Number.isInteger(age) || !Number.isInteger(targetAge)) {
    throw new FinancialCalculationError('Ages must be whole numbers.');
  }
  if (targetAge <= age) {
    throw new FinancialCalculationError(
      'Retirement age must be greater than current age.'
    );
  }

  const yearsUntilRetirement = targetAge - age;
  const expenses = calculateRetirementExpenses({
    currentMonthlyExpenses,
    annualInflationRate,
    yearsUntilRetirement,
  });
  const requiredCorpus = calculateRetirementCorpus({
    annualExpenseAtRetirement: expenses.annualExpenseAtRetirement,
    annualPostRetirementReturn: postRetirementAnnualReturn,
    annualInflationRate,
    retirementDuration,
  });
  const currentSavingsFutureValue = calculateFutureValueOfSavings({
    currentSavings: currentRetirementSavings,
    annualReturn: preRetirementAnnualReturn,
    years: yearsUntilRetirement,
  });
  const monthlyContributionsFutureValue =
    calculateFutureValueOfMonthlyContributions({
      monthlyInvestment: plannedMonthlyRetirementInvestment,
      annualReturn: preRetirementAnnualReturn,
      years: yearsUntilRetirement,
    });
  const totalProjectedSavings = roundMoney(
    currentSavingsFutureValue + monthlyContributionsFutureValue
  );
  const surplusOrShortfall = roundMoney(
    totalProjectedSavings - requiredCorpus
  );
  const status = surplusOrShortfall >= 0 ? 'surplus' : 'shortfall';
  const requiredMonthlyInvestment =
    status === 'shortfall'
      ? calculateRequiredMonthlyRetirementInvestment({
          targetCorpus: requiredCorpus,
          currentSavingsFutureValue,
          annualReturn: preRetirementAnnualReturn,
          years: yearsUntilRetirement,
        })
      : 0;

  return {
    yearsUntilRetirement,
    monthlyExpenseAtRetirement:
      expenses.monthlyExpenseAtRetirement,
    annualExpenseAtRetirement: expenses.annualExpenseAtRetirement,
    requiredCorpus,
    currentSavingsFutureValue,
    monthlyContributionsFutureValue,
    totalProjectedSavings,
    surplusOrShortfall,
    status,
    requiredMonthlyInvestment,
  };
}

function calculateSavingsGoal({
  targetAmount,
  currentSaved,
  targetDate,
  currentDate,
}) {
  const target = requirePositive(targetAmount, 'Target amount');
  const saved = requireNonNegative(currentSaved, 'Current saved amount');
  const targetTimestamp = parseDate(targetDate);
  const todayTimestamp = parseDate(
    currentDate || new Date().toISOString().slice(0, 10)
  );
  const remaining = roundMoney(Math.max(0, target - saved));
  const completed = saved >= target;
  const progressPercentage = completed
    ? 100
    : roundMoney((saved / target) * 100);
  const pastTargetDate = targetTimestamp < todayTimestamp;
  const targetDateReached = targetTimestamp <= todayTimestamp;
  const daysRemaining = Math.max(
    0,
    (targetTimestamp - todayTimestamp) / (24 * 60 * 60 * 1000)
  );
  const remainingMonths = targetDateReached
    ? 0
    : Math.ceil(daysRemaining / 30.4375);

  let requiredMonthlySavings = 0;
  if (!completed && targetDateReached) {
    requiredMonthlySavings = remaining;
  } else if (!completed && remainingMonths > 0) {
    requiredMonthlySavings = roundMoney(remaining / remainingMonths);
  }

  return {
    targetAmount: roundMoney(target),
    currentSaved: roundMoney(saved),
    remaining,
    progressPercentage,
    remainingMonths,
    requiredMonthlySavings,
    completed,
    pastTargetDate,
    targetDateReached,
  };
}

function calculateSavingsGoalSummary(goals) {
  if (!Array.isArray(goals)) {
    throw new FinancialCalculationError('Savings goals must be a list.');
  }

  let totalTargetAmount = 0;
  let totalSavedAmount = 0;
  let completedGoals = 0;

  for (const goal of goals) {
    const target = requirePositive(goal.targetAmount, 'Target amount');
    const saved = requireNonNegative(goal.currentSaved, 'Current saved amount');
    totalTargetAmount += target;
    totalSavedAmount += saved;
    if (goal.completed || saved >= target) completedGoals += 1;
  }

  const overallProgress =
    totalTargetAmount === 0
      ? 0
      : Math.min(100, (totalSavedAmount / totalTargetAmount) * 100);

  return {
    totalGoals: goals.length,
    completedGoals,
    totalTargetAmount: roundMoney(totalTargetAmount),
    totalSavedAmount: roundMoney(totalSavedAmount),
    overallProgress: roundMoney(overallProgress),
  };
}

function formatCurrency(value) {
  const number = roundMoney(requireFiniteResult(value, 'Amount'));
  return `₹${number.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPercent(value) {
  const number = requireFiniteResult(value, 'Percentage');
  return `${number.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

module.exports = {
  FinancialCalculationError,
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
  calculateFutureCost,
  calculatePurposeGoal,
  calculateRetirementExpenses,
  calculateRetirementCorpus,
  calculateFutureValueOfSavings,
  calculateFutureValueOfMonthlyContributions,
  calculateRequiredMonthlyRetirementInvestment,
  calculateRetirementPlan,
  calculateSavingsGoal,
  calculateSavingsGoalSummary,
  convertTimeToYears,
  convertTimeToMonths,
  formatCurrency,
  formatPercent,
  parseNumber,
  parseDate,
  requireFiniteResult,
  requirePositive,
  requireNonNegative,
  roundMoney,
};
