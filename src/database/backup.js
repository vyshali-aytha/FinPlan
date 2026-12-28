const repositories = require('./repositories');
const {
  BACKUP_FORMAT_VERSION,
  validateBackupContent,
} = require('./backup-validation');

function validateBackup(backup) {
  return validateBackupContent(backup);
}

async function createBackupData(db) {
  const [
    purposeGoals,
    savingsGoals,
    retirementPlan,
    portfolios,
    investmentSchedules,
    obligations,
    calculationHistory,
    databaseInfo,
  ] = await Promise.all([
    repositories.getPurposeGoals(db),
    repositories.getSavingsGoals(db),
    repositories.getRetirementPlan(db),
    repositories.getPortfolios(db),
    repositories.getInvestmentSchedules(db),
    repositories.getObligations(db),
    repositories.getCalculationHistory(db),
    repositories.getDatabaseInfo(db),
  ]);

  return {
    app: 'FinPlan',
    formatVersion: BACKUP_FORMAT_VERSION,
    createdAt: new Date().toISOString(),
    schemaVersion: databaseInfo.schemaVersion,
    purposeGoals,
    savingsGoals,
    retirementPlan,
    portfolios,
    investmentSchedules,
    obligations,
    calculationHistory,
  };
}

async function restoreBackupData(db, backup) {
  validateBackup(backup);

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

    for (const goal of backup.purposeGoals) {
      await repositories.insertPurposeGoal(db, goal);
    }
    for (const goal of backup.savingsGoals) {
      await repositories.insertSavingsGoal(db, goal);
    }
    if (backup.retirementPlan) {
      await repositories.upsertRetirementPlan(db, backup.retirementPlan);
    }
    for (const portfolio of backup.portfolios) {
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
    for (const schedule of backup.investmentSchedules) {
      await repositories.insertInvestmentSchedule(db, schedule);
    }
    for (const obligation of backup.obligations) {
      await repositories.insertObligation(db, obligation);
    }
    for (const entry of backup.calculationHistory) {
      await repositories.insertCalculationHistory(db, entry);
    }
  });
}

module.exports = {
  BACKUP_FORMAT_VERSION,
  validateBackup,
  createBackupData,
  restoreBackupData,
};
