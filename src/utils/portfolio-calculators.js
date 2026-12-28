const {
  FinancialCalculationError,
  parseNumber,
  requireFiniteResult,
  requireNonNegative,
  requirePositive,
  roundMoney,
  parseDate,
} = require('./financial-calculators');

const PORTFOLIO_CATEGORIES = [
  { id: 'conservative', label: 'Conservative', description: 'RD, bonds, gold, PPF and postal savings' },
  { id: 'largeCap', label: 'Large Cap', description: 'Mutual funds – large cap' },
  { id: 'midCap', label: 'Mid Cap', description: 'Mutual funds – mid cap' },
  { id: 'smallCap', label: 'Small Cap', description: 'Mutual funds – small cap' },
  { id: 'land', label: 'Land', description: 'Land investment' },
];

function validateAllocation(categories) {
  if (!Array.isArray(categories) || categories.length === 0) {
    throw new FinancialCalculationError('Enter portfolio categories.');
  }

  let total = 0;
  for (const category of categories) {
    const allocation = parseNumber(category.allocation, 'Allocation percentage');
    if (allocation < 0) {
      throw new FinancialCalculationError(
        `${category.label || 'Category'} allocation cannot be negative.`
      );
    }
    total += allocation;
  }

  const roundedTotal = Math.round(total * 1000) / 1000;
  if (Math.abs(roundedTotal - 100) > 1e-6) {
    throw new FinancialCalculationError(
      `Allocation totals ${roundedTotal.toFixed(3)}%. It must equal exactly 100%.`
    );
  }

  return roundedTotal;
}

function convertDurationToMonths(timePeriod, timeUnit) {
  const period = parseNumber(timePeriod, 'Investment duration');
  if (period < 0) {
    throw new FinancialCalculationError('Investment duration cannot be negative.');
  }

  let months;
  if (timeUnit === 'years') months = period * 12;
  else if (timeUnit === 'months') months = period;
  else {
    throw new FinancialCalculationError('Select a valid investment duration unit.');
  }

  const roundedMonths = Math.round(months);
  if (Math.abs(months - roundedMonths) > 1e-8) {
    throw new FinancialCalculationError(
      'Use a duration that results in whole months.'
    );
  }
  if (roundedMonths <= 0) {
    throw new FinancialCalculationError('Investment duration must be greater than zero.');
  }

  return roundedMonths;
}

function calculateCategoryAllocation({ monthlySip, allocation }) {
  const sip = requirePositive(monthlySip, 'Monthly SIP amount');
  const percentage = parseNumber(allocation, 'Allocation percentage');
  if (percentage < 0 || percentage > 100) {
    throw new FinancialCalculationError(
      'Allocation percentage must be between 0 and 100.'
    );
  }

  return roundMoney((sip * percentage) / 100);
}

function calculateTotalInvested({ monthlySip, timePeriod, timeUnit }) {
  const sip = requirePositive(monthlySip, 'Monthly SIP amount');
  const months = convertDurationToMonths(timePeriod, timeUnit);
  return roundMoney(sip * months);
}

function calculateCategorySipFutureValue({
  monthlyInvestment,
  annualReturn,
  timePeriod,
  timeUnit,
  method,
}) {
  const payment = requireNonNegative(
    monthlyInvestment,
    'Category monthly investment'
  );
  const annualRate = requireNonNegative(annualReturn, 'Expected annual return');
  const months = convertDurationToMonths(timePeriod, timeUnit);
  const rate = annualRate / 100;

  let futureValue;
  if (method === 'cagr') {
    const monthlyRate = rate / 12;
    futureValue =
      monthlyRate === 0
        ? payment * months
        : payment *
          (1 + monthlyRate) *
          ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
  } else if (method === 'annual') {
    // Annual compounding: each monthly contribution is invested at month
    // start and grows to maturity with annual compounding. Fractional years
    // are supported by using the exact months-to-maturity exponent.
    futureValue = 0;
    for (let month = 0; month < months; month += 1) {
      const yearsToMaturity = (months - month) / 12;
      futureValue += payment * Math.pow(1 + rate, yearsToMaturity);
    }
  } else {
    throw new FinancialCalculationError('Select a valid projection method.');
  }

  return roundMoney(
    requireFiniteResult(futureValue, 'Projected category future value')
  );
}

function calculatePortfolioProjection({
  monthlySip,
  timePeriod,
  timeUnit,
  method,
  categories,
}) {
  const sip = requirePositive(monthlySip, 'Monthly SIP amount');
  const months = convertDurationToMonths(timePeriod, timeUnit);
  validateAllocation(categories);

  const projectedCategories = categories.map((category) => {
    const allocation = parseNumber(category.allocation, 'Allocation percentage');
    const annualReturn = requireNonNegative(
      category.expectedReturn,
      'Expected annual return'
    );
    const monthlyInvestment = calculateCategoryAllocation({
      monthlySip: sip,
      allocation,
    });
    const invested = roundMoney(monthlyInvestment * months);
    const futureValue = calculateCategorySipFutureValue({
      monthlyInvestment,
      annualReturn,
      timePeriod: months,
      timeUnit: 'months',
      method,
    });
    const gain = roundMoney(futureValue - invested);

    return {
      id: category.id,
      label: category.label,
      description: category.description,
      allocation,
      expectedReturn: annualReturn,
      monthlyInvestment,
      invested,
      futureValue,
      gain,
      taxType: category.taxType || 'No tax estimate',
      taxRate: requireNonNegative(category.taxRate || 0, 'Tax rate'),
    };
  });

  const totalInvested = roundMoney(
    projectedCategories.reduce((total, category) => total + category.invested, 0)
  );
  const totalFutureValue = roundMoney(
    projectedCategories.reduce(
      (total, category) => total + category.futureValue,
      0
    )
  );
  const totalGain = roundMoney(totalFutureValue - totalInvested);

  return {
    monthlySip: roundMoney(sip),
    durationMonths: months,
    method,
    categories: projectedCategories,
    totalInvested,
    totalFutureValue,
    totalGain,
  };
}

function calculateEstimatedTax({ gain, taxRate }) {
  const projectedGain = parseNumber(gain, 'Projected gain');
  const rate = requireNonNegative(taxRate, 'Tax rate');
  const tax = roundMoney(
    projectedGain > 0 ? (projectedGain * rate) / 100 : 0
  );
  return tax;
}

function calculatePortfolioTaxBreakdown(portfolio) {
  if (!portfolio || !Array.isArray(portfolio.categories)) {
    throw new FinancialCalculationError('Enter a portfolio projection.');
  }

  const categories = portfolio.categories.map((category) => {
    const gain = parseNumber(category.gain, 'Projected gain');
    const taxRate = requireNonNegative(category.taxRate, 'Tax rate');
    const tax =
      category.taxType === 'No tax estimate'
        ? 0
        : calculateEstimatedTax({ gain, taxRate });
    const postTaxValue = roundMoney(category.futureValue - tax);

    return {
      ...category,
      tax,
      postTaxValue,
    };
  });

  const totalTax = roundMoney(
    categories.reduce((total, category) => total + category.tax, 0)
  );
  const postTaxValue = roundMoney(
    categories.reduce((total, category) => total + category.postTaxValue, 0)
  );

  return {
    ...portfolio,
    categories,
    totalTax,
    postTaxValue,
  };
}

function addMonthsPreservingMonthEnd(date, months) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const targetMonth = month + months;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0)
  ).getUTCDate();

  return new Date(Date.UTC(targetYear, normalizedMonth, Math.min(day, lastDay)));
}

function generateInvestmentSchedule({
  monthlySip,
  timePeriod,
  timeUnit,
  startDate,
  frequency,
  annualReturn,
}) {
  const sip = requirePositive(monthlySip, 'Monthly SIP amount');
  const months = convertDurationToMonths(timePeriod, timeUnit);
  const rate = requireNonNegative(annualReturn, 'Expected annual return');
  const startTimestamp = parseDate(startDate);
  const start = new Date(startTimestamp);
  const frequencyMonths = {
    monthly: 1,
    quarterly: 3,
    'half-yearly': 6,
    yearly: 12,
  }[frequency];

  if (!frequencyMonths) {
    throw new FinancialCalculationError('Select a valid SIP frequency.');
  }

  const schedule = [];
  let installment = 1;
  let investmentDate = start;
  let monthOffset = 0;

  while (monthOffset < months) {
    const monthsRemaining = months - monthOffset;
    const installmentMonths = Math.min(frequencyMonths, monthsRemaining);
    const amount = roundMoney(sip * installmentMonths);
    const yearsRemaining = monthsRemaining / 12;
    const maturityValue = roundMoney(
      amount * Math.pow(1 + rate / 100, yearsRemaining)
    );

    schedule.push({
      installment,
      investmentDate: investmentDate.toISOString().slice(0, 10),
      amount,
      monthsRemaining,
      maturityValue,
      gain: roundMoney(maturityValue - amount),
    });

    installment += 1;
    monthOffset += frequencyMonths;
    investmentDate = addMonthsPreservingMonthEnd(start, monthOffset);
  }

  const totalInvested = roundMoney(
    schedule.reduce((total, row) => total + row.amount, 0)
  );
  const projectedMaturity = roundMoney(
    schedule.reduce((total, row) => total + row.maturityValue, 0)
  );

  return {
    schedule,
    totalInvested,
    projectedMaturity,
    totalGain: roundMoney(projectedMaturity - totalInvested),
  };
}

module.exports = {
  PORTFOLIO_CATEGORIES,
  validateAllocation,
  convertDurationToMonths,
  calculateCategoryAllocation,
  calculateTotalInvested,
  calculateCategorySipFutureValue,
  calculatePortfolioProjection,
  calculateEstimatedTax,
  calculatePortfolioTaxBreakdown,
  generateInvestmentSchedule,
};
