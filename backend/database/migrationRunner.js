/**
 * Database Migration Runner
 * Safely applies database migrations with tracking and rollback support
 */

import fs from 'fs';
import path from 'path';
import { query, execute } from '../database/db.js';

const MIGRATIONS_DIR = path.join(process.cwd(), 'backend', 'database', 'migrations');
const MIGRATIONS_TABLE = 'schema_migrations';

/**
 * Initialize migrations table if it doesn't exist
 */
async function initializeMigrationsTable() {
  try {
    await execute(`
      CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        applied_at TEXT DEFAULT (datetime('now'))
      )
    `);
    console.log('[MIGRATIONS] Migrations table initialized');
  } catch (error) {
    console.error('[MIGRATIONS] Failed to initialize migrations table:', error);
    throw error;
  }
}

/**
 * Get list of applied migrations
 */
async function getAppliedMigrations() {
  try {
    const result = await query(`SELECT id, name, applied_at FROM ${MIGRATIONS_TABLE} ORDER BY applied_at`);
    return result.rows;
  } catch (error) {
    console.error('[MIGRATIONS] Failed to get applied migrations:', error);
    return [];
  }
}

/**
 * Get list of available migration files
 */
function getAvailableMigrations() {
  try {
    const files = fs.readdirSync(MIGRATIONS_DIR)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Sort to ensure consistent order
    
    return files.map(file => ({
      id: path.basename(file, '.sql'),
      name: file,
      path: path.join(MIGRATIONS_DIR, file)
    }));
  } catch (error) {
    console.error('[MIGRATIONS] Failed to read migrations directory:', error);
    return [];
  }
}

/**
 * Read and execute a migration file
 */
async function executeMigration(migration) {
  try {
    const sql = fs.readFileSync(migration.path, 'utf-8');
    
    // Split by semicolon and execute each statement
    // This is a simple approach - for complex migrations, you might need a SQL parser
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    for (const statement of statements) {
      await execute(statement);
    }
    
    // Record the migration
    await execute(
      `INSERT INTO ${MIGRATIONS_TABLE} (id, name) VALUES (?, ?)`,
      [migration.id, migration.name]
    );
    
    console.log(`[MIGRATIONS] Applied migration: ${migration.name}`);
    return { success: true, migration: migration.id };
  } catch (error) {
    console.error(`[MIGRATIONS] Failed to apply migration ${migration.name}:`, error);
    throw error;
  }
}

/**
 * Run pending migrations
 */
export async function runMigrations() {
  try {
    console.log('[MIGRATIONS] Starting migration process...');
    
    // Initialize migrations table
    await initializeMigrationsTable();
    
    // Get applied and available migrations
    const applied = await getAppliedMigrations();
    const appliedIds = new Set(applied.map(m => m.id));
    const available = getAvailableMigrations();
    
    // Filter out already applied migrations
    const pending = available.filter(m => !appliedIds.has(m.id));
    
    if (pending.length === 0) {
      console.log('[MIGRATIONS] No pending migrations to apply');
      return { success: true, applied: [], pending: 0 };
    }
    
    console.log(`[MIGRATIONS] Found ${pending.length} pending migration(s)`);
    
    // Apply migrations in order
    const appliedMigrations = [];
    for (const migration of pending) {
      console.log(`[MIGRATIONS] Applying migration: ${migration.name}`);
      const result = await executeMigration(migration);
      appliedMigrations.push(result.migration);
    }
    
    console.log(`[MIGRATIONS] Successfully applied ${appliedMigrations.length} migration(s)`);
    return { success: true, applied: appliedMigrations, pending: pending.length };
  } catch (error) {
    console.error('[MIGRATIONS] Migration process failed:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get migration status
 */
export async function getMigrationStatus() {
  try {
    await initializeMigrationsTable();
    
    const applied = await getAppliedMigrations();
    const available = getAvailableMigrations();
    const appliedIds = new Set(applied.map(m => m.id));
    const pending = available.filter(m => !appliedIds.has(m.id));
    
    return {
      success: true,
      total: available.length,
      applied: applied.length,
      pending: pending.length,
      appliedMigrations: applied,
      pendingMigrations: pending
    };
  } catch (error) {
    console.error('[MIGRATIONS] Failed to get migration status:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Rollback a specific migration (experimental - use with caution)
 * This requires manual rollback SQL to be defined
 */
export async function rollbackMigration(migrationId) {
  try {
    console.log(`[MIGRATIONS] Rolling back migration: ${migrationId}`);
    
    // This is a placeholder for rollback functionality
    // In a production system, you would need:
    // 1. Separate rollback SQL files
    // 2. Transaction support
    // 3. Validation before rollback
    
    throw new Error('Rollback not implemented - manual intervention required');
  } catch (error) {
    console.error('[MIGRATIONS] Rollback failed:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Validate database schema integrity
 */
export async function validateSchema() {
  try {
    // Check if required tables exist
    const requiredTables = [
      'users',
      'study_plans',
      'study_days',
      'study_questions',
      'study_day_questions',
      'study_topics',
      'study_tasks',
      'progress_scores',
      'voice_tutor_sessions',
      'revision_schedule',
      'schema_migrations'
    ];
    
    const validationResults = [];
    
    for (const table of requiredTables) {
      try {
        const result = await query(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`, [table]);
        const exists = result.rows.length > 0;
        validationResults.push({ table, exists });
      } catch (error) {
        validationResults.push({ table, exists: false, error: error.message });
      }
    }
    
    const allValid = validationResults.every(r => r.exists);
    
    return {
      success: allValid,
      valid: allValid,
      results: validationResults
    };
  } catch (error) {
    console.error('[MIGRATIONS] Schema validation failed:', error);
    return { success: false, error: error.message };
  }
}

// Run migrations if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(result => {
      console.log('[MIGRATIONS] Migration result:', result);
      process.exit(result.success ? 0 : 1);
    })
    .catch(error => {
      console.error('[MIGRATIONS] Fatal error:', error);
      process.exit(1);
    });
}
