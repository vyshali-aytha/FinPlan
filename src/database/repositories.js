function mapPurposeGoal(row) {
  return {
    id: row.id,
    goalName: row.goal_name,
    category: row.category,
    description: row.description,
    currentCost: row.current_cost,
    inflationRate: row.inflation_rate,
    durationMode: row.duration_mode,
    years: row.years,
    targetYear: row.target_year,
    futureCost: row.future_cost,
    additional: row.additional,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSavingsGoal(row) {
  return {
    id: row.id,
    goalName: row.goal_name,
    description: row.description,
    category: row.category,
    targetAmount: row.target_amount,
    currentSaved: row.current_saved,
    targetDate: row.target_date,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRetirementPlan(row) {
  if (!row) return null;
  const result = JSON.parse(row.result_json);
  return {
    id: row.id,
    currentAge: row.current_age,
    retirementAge: row.retirement_age,
    currentMonthlyExpenses: row.monthly_expenses,
    annualInflationRate: row.inflation_rate,
    preRetirementAnnualReturn: row.pre_retirement_return,
    postRetirementAnnualReturn: row.post_retirement_return,
    retirementDuration: row.retirement_duration,
    currentRetirementSavings: row.current_savings,
    plannedMonthlyRetirementInvestment: row.monthly_investment,
    result,
    calculationDate: row.calculation_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPortfolio(row, categories) {
  return {
    id: row.id,
    name: row.name,
    monthlySip: row.monthly_sip,
    timePeriod: row.time_period,
    timeUnit: row.time_unit,
    durationMonths: row.duration_months,
    method: row.projection_method,
    categories,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPortfolioCategory(row) {
  return {
    id: row.category_id,
    label: row.label,
    description: row.description,
    allocation: row.allocation,
    expectedReturn: row.expected_return,
    taxType: row.tax_type,
    taxRate: row.tax_rate,
  };
}

function mapSchedule(row) {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    categoryId: row.category_id,
    investmentAmount: row.investment_amount,
    startDate: row.start_date,
    frequency: row.frequency,
    durationMonths: row.duration_months,
    expectedReturn: row.expected_return,
    createdAt: row.created_at,
  };
}

function mapObligation(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    amount: row.amount,
    dueDate: row.due_date,
    nextDueDate: row.next_due_date,
    frequency: row.frequency,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapHistory(row) {
  return {
    id: row.id,
    calculatorType: row.calculator_type,
    mode: row.mode,
    inputs: JSON.parse(row.inputs_json),
    result: JSON.parse(row.result_json),
    calculatedAt: row.calculated_at,
  };
}

async function getPurposeGoals(db) {
  const rows = await db.getAllAsync(
    'SELECT * FROM purpose_goals ORDER BY created_at DESC'
  );
  return rows.map(mapPurposeGoal);
}

async function insertPurposeGoal(db, goal) {
  await db.runAsync(
    `INSERT INTO purpose_goals(
      id, goal_name, category, description, current_cost, inflation_rate,
      duration_mode, years, target_year, future_cost, additional,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      goal.id,
      goal.goalName,
      goal.category,
      goal.description || null,
      goal.currentCost,
      goal.inflationRate,
      goal.durationMode,
      goal.years,
      goal.targetYear,
      goal.futureCost,
      goal.additional,
      goal.createdAt,
      goal.updatedAt,
    ]
  );
}

async function updatePurposeGoal(db, goal) {
  await db.runAsync(
    `UPDATE purpose_goals SET
      goal_name = ?, category = ?, description = ?, current_cost = ?,
      inflation_rate = ?, duration_mode = ?, years = ?, target_year = ?,
      future_cost = ?, additional = ?, updated_at = ?
    WHERE id = ?`,
    [
      goal.goalName,
      goal.category,
      goal.description || null,
      goal.currentCost,
      goal.inflationRate,
      goal.durationMode,
      goal.years,
      goal.targetYear,
      goal.futureCost,
      goal.additional,
      goal.updatedAt,
      goal.id,
    ]
  );
}

async function deletePurposeGoal(db, id) {
  await db.runAsync('DELETE FROM purpose_goals WHERE id = ?', [id]);
}

async function getSavingsGoals(db) {
  const rows = await db.getAllAsync(
    'SELECT * FROM savings_goals ORDER BY created_at DESC'
  );
  return rows.map(mapSavingsGoal);
}

async function insertSavingsGoal(db, goal) {
  await db.runAsync(
    `INSERT INTO savings_goals(
      id, goal_name, description, category, target_amount, current_saved,
      target_date, completed, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      goal.id,
      goal.goalName,
      goal.description || null,
      goal.category,
      goal.targetAmount,
      goal.currentSaved,
      goal.targetDate,
      goal.completed ? 1 : 0,
      goal.createdAt,
      goal.updatedAt,
    ]
  );
}

async function updateSavingsGoal(db, goal) {
  await db.runAsync(
    `UPDATE savings_goals SET
      goal_name = ?, description = ?, category = ?, target_amount = ?,
      current_saved = ?, target_date = ?, completed = ?, updated_at = ?
    WHERE id = ?`,
    [
      goal.goalName,
      goal.description || null,
      goal.category,
      goal.targetAmount,
      goal.currentSaved,
      goal.targetDate,
      goal.completed ? 1 : 0,
      goal.updatedAt,
      goal.id,
    ]
  );
}

async function deleteSavingsGoal(db, id) {
  await db.runAsync('DELETE FROM savings_goals WHERE id = ?', [id]);
}

async function getRetirementPlan(db) {
  const row = await db.getFirstAsync(
    'SELECT * FROM retirement_plans WHERE id = ?',
    ['retirement-current']
  );
  return mapRetirementPlan(row);
}

async function upsertRetirementPlan(db, plan) {
  await db.runAsync(
    `INSERT INTO retirement_plans(
      id, current_age, retirement_age, monthly_expenses, inflation_rate,
      pre_retirement_return, post_retirement_return, retirement_duration,
      current_savings, monthly_investment, result_json, calculation_date,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      current_age = excluded.current_age,
      retirement_age = excluded.retirement_age,
      monthly_expenses = excluded.monthly_expenses,
      inflation_rate = excluded.inflation_rate,
      pre_retirement_return = excluded.pre_retirement_return,
      post_retirement_return = excluded.post_retirement_return,
      retirement_duration = excluded.retirement_duration,
      current_savings = excluded.current_savings,
      monthly_investment = excluded.monthly_investment,
      result_json = excluded.result_json,
      calculation_date = excluded.calculation_date,
      updated_at = excluded.updated_at`,
    [
      'retirement-current',
      plan.currentAge,
      plan.retirementAge,
      plan.currentMonthlyExpenses,
      plan.annualInflationRate,
      plan.preRetirementAnnualReturn,
      plan.postRetirementAnnualReturn,
      plan.retirementDuration,
      plan.currentRetirementSavings,
      plan.plannedMonthlyRetirementInvestment,
      JSON.stringify(plan.result),
      plan.calculationDate,
      plan.createdAt,
      plan.updatedAt,
    ]
  );
}

async function getPortfolios(db) {
  const portfolioRows = await db.getAllAsync(
    'SELECT * FROM portfolios ORDER BY created_at DESC'
  );
  const categoryRows = await db.getAllAsync(
    'SELECT * FROM portfolio_categories ORDER BY portfolio_id, category_id'
  );
  const categoriesByPortfolio = {};

  categoryRows.forEach((row) => {
    if (!categoriesByPortfolio[row.portfolio_id]) {
      categoriesByPortfolio[row.portfolio_id] = [];
    }
    categoriesByPortfolio[row.portfolio_id].push(mapPortfolioCategory(row));
  });

  return portfolioRows.map((row) =>
    mapPortfolio(row, categoriesByPortfolio[row.id] || [])
  );
}

async function insertPortfolio(db, portfolio) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO portfolios(
        id, name, monthly_sip, time_period, time_unit, duration_months,
        projection_method, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        portfolio.id,
        portfolio.name,
        portfolio.monthlySip,
        portfolio.timePeriod,
        portfolio.timeUnit,
        portfolio.durationMonths,
        portfolio.method,
        portfolio.createdAt,
        portfolio.updatedAt,
      ]
    );
    await insertPortfolioCategories(db, portfolio);
  });
}

async function insertPortfolioCategories(db, portfolio) {
  for (const category of portfolio.categories) {
    await db.runAsync(
      `INSERT INTO portfolio_categories(
        portfolio_id, category_id, label, description, allocation,
        expected_return, tax_type, tax_rate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        portfolio.id,
        category.id,
        category.label,
        category.description || null,
        category.allocation,
        category.expectedReturn,
        category.taxType,
        category.taxRate,
      ]
    );
  }
}

async function updatePortfolio(db, portfolio) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE portfolios SET
        name = ?, monthly_sip = ?, time_period = ?, time_unit = ?,
        duration_months = ?, projection_method = ?, updated_at = ?
      WHERE id = ?`,
      [
        portfolio.name,
        portfolio.monthlySip,
        portfolio.timePeriod,
        portfolio.timeUnit,
        portfolio.durationMonths,
        portfolio.method,
        portfolio.updatedAt,
        portfolio.id,
      ]
    );
    await db.runAsync(
      'DELETE FROM portfolio_categories WHERE portfolio_id = ?',
      [portfolio.id]
    );
    await insertPortfolioCategories(db, portfolio);
  });
}

async function deletePortfolio(db, id) {
  await db.runAsync('DELETE FROM portfolios WHERE id = ?', [id]);
}

async function getInvestmentSchedules(db) {
  const rows = await db.getAllAsync(
    'SELECT * FROM investment_schedules ORDER BY created_at DESC'
  );
  return rows.map(mapSchedule);
}

async function insertInvestmentSchedule(db, schedule) {
  await db.runAsync(
    `INSERT INTO investment_schedules(
      id, portfolio_id, category_id, investment_amount, start_date,
      frequency, duration_months, expected_return, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      schedule.id,
      schedule.portfolioId,
      schedule.categoryId,
      schedule.investmentAmount,
      schedule.startDate,
      schedule.frequency,
      schedule.durationMonths,
      schedule.expectedReturn,
      schedule.createdAt,
    ]
  );
}

async function deleteInvestmentSchedule(db, id) {
  await db.runAsync('DELETE FROM investment_schedules WHERE id = ?', [id]);
}

async function getObligations(db) {
  const rows = await db.getAllAsync(
    'SELECT * FROM obligations ORDER BY next_due_date, created_at'
  );
  return rows.map(mapObligation);
}

async function insertObligation(db, obligation) {
  await db.runAsync(
    `INSERT INTO obligations(
      id, name, category, amount, due_date, next_due_date, frequency,
      notes, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      obligation.id,
      obligation.name,
      obligation.category,
      obligation.amount,
      obligation.dueDate,
      obligation.nextDueDate,
      obligation.frequency,
      obligation.notes || null,
      obligation.status,
      obligation.createdAt,
      obligation.updatedAt,
    ]
  );
}

async function updateObligation(db, obligation) {
  await db.runAsync(
    `UPDATE obligations SET
      name = ?, category = ?, amount = ?, due_date = ?, next_due_date = ?,
      frequency = ?, notes = ?, status = ?, updated_at = ?
    WHERE id = ?`,
    [
      obligation.name,
      obligation.category,
      obligation.amount,
      obligation.dueDate,
      obligation.nextDueDate,
      obligation.frequency,
      obligation.notes || null,
      obligation.status,
      obligation.updatedAt,
      obligation.id,
    ]
  );
}

async function updateObligationStatus(db, id, status, nextDueDate, updatedAt) {
  await db.runAsync(
    `UPDATE obligations SET status = ?, next_due_date = ?, updated_at = ?
    WHERE id = ?`,
    [status, nextDueDate, updatedAt, id]
  );
}

async function deleteObligation(db, id) {
  await db.runAsync('DELETE FROM obligations WHERE id = ?', [id]);
}

async function getCalculationHistory(db) {
  const rows = await db.getAllAsync(
    'SELECT * FROM calculation_history ORDER BY calculated_at DESC'
  );
  return rows.map(mapHistory);
}

async function insertCalculationHistory(db, entry) {
  await db.runAsync(
    `INSERT INTO calculation_history(
      id, calculator_type, mode, inputs_json, result_json, calculated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      entry.id,
      entry.calculatorType,
      entry.mode || null,
      JSON.stringify(entry.inputs),
      JSON.stringify(entry.result),
      entry.calculatedAt,
    ]
  );
}

async function deleteCalculationHistory(db, id) {
  await db.runAsync('DELETE FROM calculation_history WHERE id = ?', [id]);
}

async function clearCalculationHistory(db) {
  await db.runAsync('DELETE FROM calculation_history');
}

async function getDatabaseInfo(db) {
  const version = await db.getFirstAsync('PRAGMA user_version');
  const tables = [
    'purpose_goals',
    'savings_goals',
    'retirement_plans',
    'portfolios',
    'portfolio_categories',
    'investment_schedules',
    'obligations',
    'calculation_history',
  ];
  const counts = {};
  for (const table of tables) {
    const row = await db.getFirstAsync(
      `SELECT COUNT(*) AS count FROM ${table}`
    );
    counts[table] = Number(row.count);
  }
  return {
    schemaVersion: Number(version.user_version),
    counts,
  };
}

async function clearAllData(db) {
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM calculation_history;
      DELETE FROM obligations;
      DELETE FROM investment_schedules;
      DELETE FROM portfolio_categories;
      DELETE FROM portfolios;
      DELETE FROM retirement_plans;
      DELETE FROM savings_goals;
      DELETE FROM purpose_goals;
    `);
  });
}

module.exports = {
  mapPurposeGoal,
  mapSavingsGoal,
  mapRetirementPlan,
  mapPortfolio,
  mapPortfolioCategory,
  mapSchedule,
  mapObligation,
  mapHistory,
  getPurposeGoals,
  insertPurposeGoal,
  updatePurposeGoal,
  deletePurposeGoal,
  getSavingsGoals,
  insertSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  getRetirementPlan,
  upsertRetirementPlan,
  getPortfolios,
  insertPortfolio,
  updatePortfolio,
  deletePortfolio,
  getInvestmentSchedules,
  insertInvestmentSchedule,
  deleteInvestmentSchedule,
  getObligations,
  insertObligation,
  updateObligation,
  updateObligationStatus,
  deleteObligation,
  getCalculationHistory,
  insertCalculationHistory,
  deleteCalculationHistory,
  clearCalculationHistory,
  getDatabaseInfo,
  clearAllData,
};
