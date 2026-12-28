const { CURRENT_SCHEMA_VERSION } = require('./schema');

const BACKUP_FORMAT_VERSION = 1;

function ensureArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array.`);
  }
}

function ensureObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
}

function ensureString(value, label, allowEmpty = false) {
  if (
    typeof value !== 'string' ||
    (!allowEmpty && value.trim().length === 0)
  ) {
    throw new Error(`${label} must be a valid string.`);
  }
}

function ensureOptionalString(value, label) {
  if (value !== null && value !== undefined) {
    ensureString(value, label, true);
  }
}

function ensureNumber(value, label, options = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`${label} must be a finite number.`);
  }
  if (options.min !== undefined && number < options.min) {
    throw new Error(`${label} cannot be below ${options.min}.`);
  }
  if (options.exclusiveMin !== undefined && number <= options.exclusiveMin) {
    throw new Error(`${label} must be greater than ${options.exclusiveMin}.`);
  }
  if (options.max !== undefined && number > options.max) {
    throw new Error(`${label} cannot exceed ${options.max}.`);
  }
  return number;
}

function ensureInteger(value, label, options = {}) {
  const number = ensureNumber(value, label, options);
  if (!Number.isInteger(number)) {
    throw new Error(`${label} must be a whole number.`);
  }
  return number;
}

function ensureDate(value, label) {
  ensureString(value, label);
  if (!/^(\d{4})-(\d{2})-(\d{2})$/.test(value)) {
    throw new Error(`${label} must use YYYY-MM-DD format.`);
  }
  const [, year, month, day] = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    throw new Error(`${label} is not a valid date.`);
  }
}

function ensureTimestamp(value, label) {
  ensureString(value, label);
  if (!Number.isFinite(Date.parse(value))) {
    throw new Error(`${label} is not a valid timestamp.`);
  }
}

function ensureUniqueIds(records, label) {
  const ids = new Set();
  for (const record of records) {
    if (!record || typeof record.id !== 'string' || record.id.length === 0) {
      throw new Error(`${label} contains a record with an invalid ID.`);
    }
    if (ids.has(record.id)) {
      throw new Error(`${label} contains duplicate ID "${record.id}".`);
    }
    ids.add(record.id);
  }
}

function validatePurposeGoal(goal, index) {
  const label = `Purpose goal ${index + 1}`;
  ensureObject(goal, label);
  ensureString(goal.id, `${label} ID`);
  ensureString(goal.goalName, `${label} name`);
  ensureString(goal.category, `${label} category`);
  ensureOptionalString(goal.description, `${label} description`);
  ensureNumber(goal.currentCost, `${label} current cost`, { min: 0 });
  ensureNumber(goal.inflationRate, `${label} inflation rate`, { min: 0 });
  ensureString(goal.durationMode, `${label} duration mode`);
  ensureNumber(goal.years, `${label} years`, { exclusiveMin: 0 });
  if (goal.targetYear !== null && goal.targetYear !== undefined) {
    ensureInteger(goal.targetYear, `${label} target year`);
  }
  ensureNumber(goal.futureCost, `${label} future cost`, { min: 0 });
  ensureNumber(goal.additional, `${label} additional amount`, { min: 0 });
  ensureTimestamp(goal.createdAt, `${label} created date`);
  ensureTimestamp(goal.updatedAt, `${label} updated date`);
}

function validateSavingsGoal(goal, index) {
  const label = `Savings goal ${index + 1}`;
  ensureObject(goal, label);
  ensureString(goal.id, `${label} ID`);
  ensureString(goal.goalName, `${label} name`);
  ensureOptionalString(goal.description, `${label} description`);
  ensureString(goal.category, `${label} category`);
  ensureNumber(goal.targetAmount, `${label} target amount`, {
    exclusiveMin: 0,
  });
  ensureNumber(goal.currentSaved, `${label} saved amount`, { min: 0 });
  ensureDate(goal.targetDate, `${label} target date`);
  if (typeof goal.completed !== 'boolean') {
    throw new Error(`${label} completion status must be boolean.`);
  }
  ensureTimestamp(goal.createdAt, `${label} created date`);
  ensureTimestamp(goal.updatedAt, `${label} updated date`);
}

function validateRetirementPlan(plan) {
  if (plan === null) return;
  ensureObject(plan, 'Retirement plan');
  ensureInteger(plan.currentAge, 'Retirement current age', { min: 0 });
  ensureInteger(plan.retirementAge, 'Retirement age', { min: 0 });
  if (plan.retirementAge <= plan.currentAge) {
    throw new Error('Retirement age must be greater than current age.');
  }
  ensureNumber(plan.currentMonthlyExpenses, 'Retirement monthly expenses', {
    min: 0,
  });
  ensureNumber(plan.annualInflationRate, 'Retirement inflation rate', {
    min: 0,
  });
  ensureNumber(plan.preRetirementAnnualReturn, 'Pre-retirement return', {
    min: 0,
  });
  ensureNumber(plan.postRetirementAnnualReturn, 'Post-retirement return', {
    min: 0,
  });
  ensureNumber(plan.retirementDuration, 'Retirement duration', {
    exclusiveMin: 0,
  });
  ensureNumber(plan.currentRetirementSavings, 'Retirement savings', {
    min: 0,
  });
  ensureNumber(
    plan.plannedMonthlyRetirementInvestment,
    'Retirement monthly investment',
    { min: 0 }
  );
  ensureObject(plan.result, 'Retirement calculation result');
  ensureTimestamp(plan.calculationDate, 'Retirement calculation date');
  ensureTimestamp(plan.createdAt, 'Retirement created date');
  ensureTimestamp(plan.updatedAt, 'Retirement updated date');
}

function validatePortfolio(portfolio, index) {
  const label = `Portfolio ${index + 1}`;
  ensureObject(portfolio, label);
  ensureString(portfolio.id, `${label} ID`);
  ensureString(portfolio.name, `${label} name`);
  ensureNumber(portfolio.monthlySip, `${label} monthly SIP`, {
    exclusiveMin: 0,
  });
  ensureNumber(portfolio.timePeriod, `${label} time period`, {
    exclusiveMin: 0,
  });
  if (!['years', 'months'].includes(portfolio.timeUnit)) {
    throw new Error(`${label} time unit is invalid.`);
  }
  ensureInteger(portfolio.durationMonths, `${label} duration`, {
    exclusiveMin: 0,
  });
  if (!['cagr', 'annual'].includes(portfolio.method)) {
    throw new Error(`${label} projection method is invalid.`);
  }
  ensureTimestamp(portfolio.createdAt, `${label} created date`);
  ensureTimestamp(portfolio.updatedAt, `${label} updated date`);
  ensureArray(portfolio.categories, `${label} categories`);
  if (portfolio.categories.length === 0) {
    throw new Error(`${label} must contain at least one category.`);
  }

  let allocationTotal = 0;
  const categoryIds = new Set();
  for (const [categoryIndex, category] of portfolio.categories.entries()) {
    const categoryLabel = `${label} category ${categoryIndex + 1}`;
    ensureObject(category, categoryLabel);
    ensureString(category.id, `${categoryLabel} ID`);
    if (categoryIds.has(category.id)) {
      throw new Error(`${label} contains duplicate category ID "${category.id}".`);
    }
    categoryIds.add(category.id);
    ensureString(category.label, `${categoryLabel} label`);
    ensureOptionalString(category.description, `${categoryLabel} description`);
    const allocation = ensureNumber(
      category.allocation,
      `${categoryLabel} allocation`,
      { min: 0, max: 100 }
    );
    allocationTotal += allocation;
    ensureNumber(
      category.expectedReturn,
      `${categoryLabel} expected return`,
      { min: 0 }
    );
    if (
      !['STCG', 'LTCG', 'Annual Income Tax', 'No tax estimate'].includes(
        category.taxType
      )
    ) {
      throw new Error(`${categoryLabel} tax type is invalid.`);
    }
    ensureNumber(category.taxRate, `${categoryLabel} tax rate`, { min: 0 });
  }

  if (Math.abs(allocationTotal - 100) > 1e-6) {
    throw new Error(`${label} category allocations must total exactly 100%.`);
  }
}

function validateSchedule(schedule, index) {
  const label = `Investment schedule ${index + 1}`;
  ensureObject(schedule, label);
  ensureString(schedule.id, `${label} ID`);
  if (schedule.portfolioId !== null && schedule.portfolioId !== undefined) {
    ensureString(schedule.portfolioId, `${label} portfolio ID`);
  }
  if (schedule.categoryId !== null && schedule.categoryId !== undefined) {
    ensureString(schedule.categoryId, `${label} category ID`);
  }
  ensureNumber(schedule.investmentAmount, `${label} investment amount`, {
    exclusiveMin: 0,
  });
  ensureDate(schedule.startDate, `${label} start date`);
  if (
    !['monthly', 'quarterly', 'half-yearly', 'yearly'].includes(
      schedule.frequency
    )
  ) {
    throw new Error(`${label} frequency is invalid.`);
  }
  ensureInteger(schedule.durationMonths, `${label} duration`, {
    exclusiveMin: 0,
  });
  ensureNumber(schedule.expectedReturn, `${label} expected return`, {
    min: 0,
  });
  ensureTimestamp(schedule.createdAt, `${label} created date`);
}

function validateObligation(obligation, index) {
  const label = `Obligation ${index + 1}`;
  ensureObject(obligation, label);
  ensureString(obligation.id, `${label} ID`);
  ensureString(obligation.name, `${label} name`);
  ensureString(obligation.category, `${label} category`);
  ensureNumber(obligation.amount, `${label} amount`, { min: 0 });
  ensureDate(obligation.dueDate, `${label} due date`);
  ensureDate(obligation.nextDueDate, `${label} next due date`);
  if (
    ![
      'one-time',
      'weekly',
      'monthly',
      'quarterly',
      'half-yearly',
      'yearly',
    ].includes(obligation.frequency)
  ) {
    throw new Error(`${label} frequency is invalid.`);
  }
  ensureOptionalString(obligation.notes, `${label} notes`);
  if (!['pending', 'paid'].includes(obligation.status)) {
    throw new Error(`${label} status is invalid.`);
  }
  ensureTimestamp(obligation.createdAt, `${label} created date`);
  ensureTimestamp(obligation.updatedAt, `${label} updated date`);
}

function validateHistory(entry, index) {
  const label = `Calculation history ${index + 1}`;
  ensureObject(entry, label);
  ensureString(entry.id, `${label} ID`);
  ensureString(entry.calculatorType, `${label} calculator type`);
  if (entry.mode !== null && entry.mode !== undefined) {
    ensureString(entry.mode, `${label} mode`, true);
  }
  ensureObject(entry.inputs, `${label} inputs`);
  ensureObject(entry.result, `${label} result`);
  ensureTimestamp(entry.calculatedAt, `${label} calculation date`);
}

function validateBackupContent(backup) {
  if (!backup || typeof backup !== 'object') {
    throw new Error('Backup content must be a JSON object.');
  }
  if (backup.app !== 'FinPlan') {
    throw new Error('This file is not a FinPlan backup.');
  }
  if (backup.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error(
      `Backup format v${backup.formatVersion} is not supported by this app.`
    );
  }
  if (
    !Number.isInteger(backup.schemaVersion) ||
    backup.schemaVersion !== CURRENT_SCHEMA_VERSION
  ) {
    throw new Error(
      `Backup schema v${backup.schemaVersion} is not supported by this app.`
    );
  }

  ensureArray(backup.purposeGoals, 'Purpose goals');
  ensureArray(backup.savingsGoals, 'Savings goals');
  ensureArray(backup.portfolios, 'Portfolios');
  ensureArray(backup.investmentSchedules, 'Investment schedules');
  ensureArray(backup.obligations, 'Obligations');
  ensureArray(backup.calculationHistory, 'Calculation history');

  ensureUniqueIds(backup.purposeGoals, 'Purpose goals');
  ensureUniqueIds(backup.savingsGoals, 'Savings goals');
  ensureUniqueIds(backup.portfolios, 'Portfolios');
  ensureUniqueIds(backup.investmentSchedules, 'Investment schedules');
  ensureUniqueIds(backup.obligations, 'Obligations');
  ensureUniqueIds(backup.calculationHistory, 'Calculation history');

  backup.purposeGoals.forEach(validatePurposeGoal);
  backup.savingsGoals.forEach(validateSavingsGoal);
  backup.portfolios.forEach(validatePortfolio);
  backup.investmentSchedules.forEach(validateSchedule);
  backup.obligations.forEach(validateObligation);
  backup.calculationHistory.forEach(validateHistory);
  validateRetirementPlan(backup.retirementPlan);

  const portfolioIds = new Set(backup.portfolios.map((item) => item.id));
  for (const schedule of backup.investmentSchedules) {
    if (schedule.portfolioId && !portfolioIds.has(schedule.portfolioId)) {
      throw new Error(
        `Schedule "${schedule.id}" references a missing portfolio.`
      );
    }
  }

  return true;
}

module.exports = {
  BACKUP_FORMAT_VERSION,
  validateBackupContent,
};
