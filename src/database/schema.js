const CURRENT_SCHEMA_VERSION = 1;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS purpose_goals (
  id TEXT PRIMARY KEY NOT NULL,
  goal_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  current_cost REAL NOT NULL CHECK (current_cost >= 0),
  inflation_rate REAL NOT NULL CHECK (inflation_rate >= 0),
  duration_mode TEXT NOT NULL,
  years REAL NOT NULL CHECK (years > 0),
  target_year INTEGER,
  future_cost REAL NOT NULL CHECK (future_cost >= 0),
  additional REAL NOT NULL CHECK (additional >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS savings_goals (
  id TEXT PRIMARY KEY NOT NULL,
  goal_name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  target_amount REAL NOT NULL CHECK (target_amount > 0),
  current_saved REAL NOT NULL CHECK (current_saved >= 0),
  target_date TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS retirement_plans (
  id TEXT PRIMARY KEY NOT NULL,
  current_age INTEGER NOT NULL CHECK (current_age >= 0),
  retirement_age INTEGER NOT NULL CHECK (retirement_age > current_age),
  monthly_expenses REAL NOT NULL CHECK (monthly_expenses >= 0),
  inflation_rate REAL NOT NULL CHECK (inflation_rate >= 0),
  pre_retirement_return REAL NOT NULL CHECK (pre_retirement_return >= 0),
  post_retirement_return REAL NOT NULL CHECK (post_retirement_return >= 0),
  retirement_duration REAL NOT NULL CHECK (retirement_duration > 0),
  current_savings REAL NOT NULL CHECK (current_savings >= 0),
  monthly_investment REAL NOT NULL CHECK (monthly_investment >= 0),
  result_json TEXT NOT NULL,
  calculation_date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolios (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  monthly_sip REAL NOT NULL CHECK (monthly_sip > 0),
  time_period REAL NOT NULL CHECK (time_period > 0),
  time_unit TEXT NOT NULL,
  duration_months INTEGER NOT NULL CHECK (duration_months > 0),
  projection_method TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolio_categories (
  portfolio_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  label TEXT NOT NULL,
  description TEXT,
  allocation REAL NOT NULL CHECK (allocation >= 0 AND allocation <= 100),
  expected_return REAL NOT NULL CHECK (expected_return >= 0),
  tax_type TEXT NOT NULL,
  tax_rate REAL NOT NULL CHECK (tax_rate >= 0),
  PRIMARY KEY (portfolio_id, category_id),
  FOREIGN KEY (portfolio_id)
    REFERENCES portfolios(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS investment_schedules (
  id TEXT PRIMARY KEY NOT NULL,
  portfolio_id TEXT,
  category_id TEXT,
  investment_amount REAL NOT NULL CHECK (investment_amount > 0),
  start_date TEXT NOT NULL,
  frequency TEXT NOT NULL,
  duration_months INTEGER NOT NULL CHECK (duration_months > 0),
  expected_return REAL NOT NULL CHECK (expected_return >= 0),
  created_at TEXT NOT NULL,
  FOREIGN KEY (portfolio_id)
    REFERENCES portfolios(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS obligations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  amount REAL NOT NULL CHECK (amount >= 0),
  due_date TEXT NOT NULL,
  next_due_date TEXT NOT NULL,
  frequency TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS calculation_history (
  id TEXT PRIMARY KEY NOT NULL,
  calculator_type TEXT NOT NULL,
  mode TEXT,
  inputs_json TEXT NOT NULL,
  result_json TEXT NOT NULL,
  calculated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_savings_goals_target_date
  ON savings_goals(target_date);

CREATE INDEX IF NOT EXISTS idx_portfolio_categories_portfolio
  ON portfolio_categories(portfolio_id);

CREATE INDEX IF NOT EXISTS idx_investment_schedules_portfolio
  ON investment_schedules(portfolio_id);

CREATE INDEX IF NOT EXISTS idx_obligations_next_due
  ON obligations(next_due_date, status);

CREATE INDEX IF NOT EXISTS idx_calculation_history_calculated
  ON calculation_history(calculated_at DESC);
`;

module.exports = {
  CURRENT_SCHEMA_VERSION,
  SCHEMA_SQL,
};
