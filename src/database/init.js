const { CURRENT_SCHEMA_VERSION, SCHEMA_SQL } = require('./schema');

async function initializeDatabase(db) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync('PRAGMA user_version');
  if (!versionRow) {
    throw new Error('Could not read the FinPlan database schema version.');
  }

  const version = Number(versionRow.user_version);
  if (version > CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `FinPlan database schema v${version} is newer than this app supports.`
    );
  }

  if (version < CURRENT_SCHEMA_VERSION) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(SCHEMA_SQL);
      await db.runAsync(
        'INSERT OR REPLACE INTO schema_migrations(version, applied_at) VALUES (?, ?)',
        [CURRENT_SCHEMA_VERSION, new Date().toISOString()]
      );
      await db.execAsync(
        `PRAGMA user_version = ${CURRENT_SCHEMA_VERSION};`
      );
    });
  }

  await db.execAsync('PRAGMA foreign_keys = ON;');
}

async function getDatabaseSchemaVersion(db) {
  const row = await db.getFirstAsync('PRAGMA user_version');
  return row ? Number(row.user_version) : 0;
}

module.exports = {
  initializeDatabase,
  getDatabaseSchemaVersion,
};
