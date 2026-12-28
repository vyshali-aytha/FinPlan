const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const { initializeDatabase } = require('../src/database/init');
const repositories = require('../src/database/repositories');
const {
  createBackupData,
  restoreBackupData,
  validateBackup,
} = require('../src/database/backup');

function createAdapter(file) {
  const native = new DatabaseSync(file);
  const adapter = {
    execAsync: async (source) => native.exec(source),
    getFirstAsync: async (source, params = []) =>
      native.prepare(source).get(...params),
    getAllAsync: async (source, params = []) =>
      native.prepare(source).all(...params),
    runAsync: async (source, params = []) => {
      const result = native.prepare(source).run(...params);
      return {
        lastInsertRowId: Number(result.lastInsertRowId),
        changes: Number(result.changes),
      };
    },
    withTransactionAsync: async (callback) => {
      native.exec('BEGIN');
      try {
        await callback();
        native.exec('COMMIT');
      } catch (error) {
        native.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => native.close(),
  };
  return adapter;
}

function timestamp() {
  return '2026-12-28T12:00:00.000Z';
}

test('database initializes schema and migrates once', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);
  const version = await db.getFirstAsync('PRAGMA user_version');
  const migration = await db.getFirstAsync(
    'SELECT version FROM schema_migrations'
  );
  const table = await db.getFirstAsync(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='purpose_goals'"
  );

  assert.equal(version.user_version, 1);
  assert.equal(migration.version, 1);
  assert.equal(table.name, 'purpose_goals');

  await initializeDatabase(db);
  const migrationCount = await db.getFirstAsync(
    'SELECT COUNT(*) AS count FROM schema_migrations'
  );
  assert.equal(migrationCount.count, 1);
  db.close();
});

test('initialization succeeds without a transaction callback argument', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);

  const version = await db.getFirstAsync('PRAGMA user_version');
  const migration = await db.getFirstAsync(
    'SELECT version FROM schema_migrations'
  );

  assert.equal(version.user_version, 1);
  assert.equal(migration.version, 1);
  db.close();
});

test('purpose and savings goal repositories persist and update', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);

  await repositories.insertPurposeGoal(db, {
    id: 'purpose-1',
    goalName: 'Education',
    category: 'Education',
    description: 'Engineering',
    currentCost: 100000,
    inflationRate: 6,
    durationMode: 'years',
    years: 5,
    targetYear: null,
    futureCost: 133822.56,
    additional: 33822.56,
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
  await repositories.insertSavingsGoal(db, {
    id: 'saving-1',
    goalName: 'Emergency fund',
    description: '',
    category: 'Emergency',
    targetAmount: 100000,
    currentSaved: 25000,
    targetDate: '2027-12-31',
    completed: false,
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });

  const purpose = await repositories.getPurposeGoals(db);
  const savings = await repositories.getSavingsGoals(db);
  assert.equal(purpose[0].goalName, 'Education');
  assert.equal(savings[0].currentSaved, 25000);

  await repositories.updateSavingsGoal(db, {
    ...savings[0],
    currentSaved: 100000,
    completed: true,
    updatedAt: timestamp(),
  });
  const updated = await repositories.getSavingsGoals(db);
  assert.equal(updated[0].completed, true);

  await repositories.deleteSavingsGoal(db, 'saving-1');
  assert.equal((await repositories.getSavingsGoals(db)).length, 0);
  db.close();
});

test('portfolio repository persists categories and cascades deletion', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);
  const portfolio = {
    id: 'portfolio-1',
    name: 'Balanced',
    monthlySip: 10000,
    timePeriod: 10,
    timeUnit: 'years',
    durationMonths: 120,
    method: 'cagr',
    categories: [
      {
        id: 'conservative',
        label: 'Conservative',
        description: 'RD',
        allocation: 40,
        expectedReturn: 7,
        taxType: 'No tax estimate',
        taxRate: 0,
      },
    ],
    createdAt: timestamp(),
    updatedAt: timestamp(),
  };

  await repositories.insertPortfolio(db, portfolio);
  const portfolios = await repositories.getPortfolios(db);
  assert.equal(portfolios[0].categories[0].allocation, 40);

  await repositories.deletePortfolio(db, 'portfolio-1');
  const categoryCount = await db.getFirstAsync(
    'SELECT COUNT(*) AS count FROM portfolio_categories'
  );
  assert.equal(categoryCount.count, 0);
  db.close();
});

test('obligation and history repositories persist records', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);

  await repositories.insertObligation(db, {
    id: 'obligation-1',
    name: 'Rent',
    category: 'Rent',
    amount: 15000,
    dueDate: '2026-12-31',
    nextDueDate: '2026-12-31',
    frequency: 'monthly',
    notes: '',
    status: 'pending',
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
  await repositories.insertCalculationHistory(db, {
    id: 'history-1',
    calculatorType: 'Simple Interest',
    mode: 'Simple',
    inputs: { principal: 10000 },
    result: { total: 12000 },
    calculatedAt: timestamp(),
  });

  const obligations = await repositories.getObligations(db);
  const history = await repositories.getCalculationHistory(db);
  assert.equal(obligations[0].name, 'Rent');
  assert.equal(history[0].result.total, 12000);

  await repositories.updateObligationStatus(
    db,
    'obligation-1',
    'paid',
    '2027-01-31',
    timestamp()
  );
  const updated = await repositories.getObligations(db);
  assert.equal(updated[0].status, 'paid');
  assert.equal(updated[0].nextDueDate, '2027-01-31');
  db.close();
});

test('retirement and schedule repositories persist assumptions', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);

  await repositories.upsertRetirementPlan(db, {
    currentAge: 30,
    retirementAge: 60,
    currentMonthlyExpenses: 50000,
    annualInflationRate: 6,
    preRetirementAnnualReturn: 12,
    postRetirementAnnualReturn: 7,
    retirementDuration: 25,
    currentRetirementSavings: 1000000,
    plannedMonthlyRetirementInvestment: 10000,
    result: { requiredCorpus: 123456 },
    calculationDate: timestamp(),
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
  await repositories.insertInvestmentSchedule(db, {
    id: 'schedule-1',
    portfolioId: null,
    categoryId: 'portfolio',
    investmentAmount: 10000,
    startDate: '2026-01-31',
    frequency: 'monthly',
    durationMonths: 120,
    expectedReturn: 12,
    createdAt: timestamp(),
  });

  const retirement = await repositories.getRetirementPlan(db);
  const schedules = await repositories.getInvestmentSchedules(db);
  const info = await repositories.getDatabaseInfo(db);
  assert.equal(retirement.retirementAge, 60);
  assert.equal(retirement.result.requiredCorpus, 123456);
  assert.equal(schedules[0].frequency, 'monthly');
  assert.equal(info.counts.retirement_plans, 1);
  assert.equal(info.counts.investment_schedules, 1);
  await repositories.deleteInvestmentSchedule(db, schedules[0].id);
  assert.equal((await repositories.getInvestmentSchedules(db)).length, 0);
  db.close();
});

test('database reload preserves records from a file', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'finplan-db-'));
  const file = path.join(directory, 'finplan.db');
  const first = createAdapter(file);
  await initializeDatabase(first);
  await repositories.insertPurposeGoal(first, {
    id: 'purpose-reload',
    goalName: 'Home',
    category: 'Home Purchase',
    description: '',
    currentCost: 500000,
    inflationRate: 5,
    durationMode: 'years',
    years: 10,
    targetYear: null,
    futureCost: 814447.31,
    additional: 314447.31,
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
  first.close();

  const second = createAdapter(file);
  await initializeDatabase(second);
  const goals = await repositories.getPurposeGoals(second);
  assert.equal(goals[0].goalName, 'Home');
  second.close();
  fs.rmSync(directory, { recursive: true, force: true });
});

test('backup validation and transactional restore', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);
  await repositories.insertPurposeGoal(db, {
    id: 'purpose-backup',
    goalName: 'Travel',
    category: 'Travel',
    description: '',
    currentCost: 100000,
    inflationRate: 5,
    durationMode: 'years',
    years: 3,
    targetYear: null,
    futureCost: 115762.5,
    additional: 15762.5,
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });

  const backup = await createBackupData(db);
  assert.equal(validateBackup(backup), true);
  await repositories.deletePurposeGoal(db, 'purpose-backup');
  await restoreBackupData(db, backup);
  assert.equal((await repositories.getPurposeGoals(db))[0].goalName, 'Travel');

  assert.throws(
    () =>
      validateBackup({
        app: 'FinPlan',
        formatVersion: 999,
        purposeGoals: [],
        savingsGoals: [],
        portfolios: [],
        investmentSchedules: [],
        obligations: [],
        calculationHistory: [],
      }),
    /not supported/
  );
  db.close();
});

test('backup validation rejects malformed and future-version backups', () => {
  const valid = {
    app: 'FinPlan',
    formatVersion: 1,
    schemaVersion: 1,
    purposeGoals: [],
    savingsGoals: [],
    retirementPlan: null,
    portfolios: [],
    investmentSchedules: [],
    obligations: [],
    calculationHistory: [],
  };
  assert.equal(validateBackup(valid), true);

  assert.throws(
    () =>
      validateBackup({
        ...valid,
        schemaVersion: 999,
      }),
    /schema v999/
  );

  assert.throws(
    () =>
      validateBackup({
        ...valid,
        portfolios: [
          {
            id: 'portfolio-1',
            name: 'Malformed',
            monthlySip: 10000,
            timePeriod: 10,
            timeUnit: 'years',
            durationMonths: 120,
            method: 'cagr',
            createdAt: timestamp(),
            updatedAt: timestamp(),
            categories: [],
          },
        ],
      }),
    /at least one category/
  );

  assert.throws(
    () =>
      validateBackup({
        ...valid,
        portfolios: [
          {
            id: 'portfolio-1',
            name: 'Invalid category',
            monthlySip: 10000,
            timePeriod: 10,
            timeUnit: 'years',
            durationMonths: 120,
            method: 'cagr',
            createdAt: timestamp(),
            updatedAt: timestamp(),
            categories: [
              {
                id: 'conservative',
                label: 'Conservative',
                allocation: 50,
                expectedReturn: 7,
                taxType: 'No tax estimate',
                taxRate: 0,
              },
            ],
          },
        ],
      }),
    /must total exactly 100/
  );

  assert.throws(
    () =>
      validateBackup({
        ...valid,
        savingsGoals: [
          {
            id: 'saving-1',
            goalName: 'Invalid',
            targetAmount: Number.POSITIVE_INFINITY,
            currentSaved: 0,
            targetDate: '2027-01-01',
            completed: false,
            category: 'Other',
            createdAt: timestamp(),
            updatedAt: timestamp(),
          },
        ],
      }),
    /finite number/
  );
});

test('invalid database data is rejected', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);
  await assert.rejects(
    repositories.insertSavingsGoal(db, {
      id: 'saving-invalid',
      goalName: 'Invalid',
      description: '',
      category: 'Other',
      targetAmount: -1,
      currentSaved: 0,
      targetDate: '2027-01-01',
      completed: false,
      createdAt: timestamp(),
      updatedAt: timestamp(),
    }),
    /CHECK constraint/
  );
  db.close();
});

test('clear all data removes records while preserving schema', async () => {
  const db = createAdapter(':memory:');
  await initializeDatabase(db);
  await repositories.insertPurposeGoal(db, {
    id: 'purpose-clear',
    goalName: 'Clear',
    category: 'Other',
    description: '',
    currentCost: 100,
    inflationRate: 0,
    durationMode: 'years',
    years: 1,
    targetYear: null,
    futureCost: 100,
    additional: 0,
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
  await repositories.clearAllData(db);
  const goals = await repositories.getPurposeGoals(db);
  const version = await db.getFirstAsync('PRAGMA user_version');
  assert.equal(goals.length, 0);
  assert.equal(version.user_version, 1);
  db.close();
});
