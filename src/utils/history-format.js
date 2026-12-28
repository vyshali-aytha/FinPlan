const { formatCurrency } = require('./financial-calculators');

const INPUT_LABELS = {
  principal: 'Principal',
  annualRate: 'Annual rate',
  timePeriod: 'Time period',
  timeUnit: 'Time unit',
  monthlyInvestment: 'Monthly investment',
  initialInvestment: 'Initial investment',
  annualReturn: 'Annual return',
  deposit: 'Deposit',
  monthlyDeposit: 'Monthly deposit',
  loanAmount: 'Loan amount',
  currentCost: 'Current cost',
  years: 'Years',
  initialValue: 'Initial value',
  finalValue: 'Final value',
};

const RESULT_LABELS = {
  total: 'Total amount',
  interest: 'Interest',
  emi: 'Monthly EMI',
  futureValue: 'Future value',
  futureCost: 'Future cost',
  cagr: 'CAGR',
  xirr: 'XIRR',
  principal: 'Principal',
  invested: 'Invested',
  additional: 'Additional amount',
};

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function formatValue(key, value) {
  if (value === null || value === undefined || value === '') {
    return 'Not provided';
  }
  if (typeof value === 'number') {
    if (
      ['principal', 'monthlyInvestment', 'initialInvestment', 'deposit',
       'monthlyDeposit', 'loanAmount', 'currentCost', 'total', 'interest',
       'emi', 'futureValue', 'futureCost', 'invested', 'additional'].includes(
        key
      )
    ) {
      return formatCurrency(value);
    }
    if (['annualRate', 'annualReturn', 'cagr', 'xirr'].includes(key)) {
      return `${value}%`;
    }
  }
  return String(value);
}

function formatHistoryPayload(entry) {
  const inputs = isObject(entry?.inputs) ? entry.inputs : {};
  const result = isObject(entry?.result) ? entry.result : {};
  const inputRows = Object.entries(inputs)
    .slice(0, 6)
    .map(([key, value]) => ({
      label: INPUT_LABELS[key] || key,
      value: formatValue(key, value),
    }));
  const resultRows = Object.entries(result)
    .slice(0, 6)
    .map(([key, value]) => ({
      label: RESULT_LABELS[key] || key,
      value: formatValue(key, value),
    }));

  return {
    calculatorType: entry?.calculatorType || 'Calculation',
    mode: entry?.mode || null,
    calculatedAt: entry?.calculatedAt || null,
    inputRows,
    resultRows,
    hasDetails: inputRows.length > 0 || resultRows.length > 0,
  };
}

module.exports = {
  formatHistoryPayload,
};
