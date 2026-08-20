-- ============================================
-- MIGRATION: Add Daily Engine Fields
-- Adds priority, estimated time, and enhanced status to study_days
-- Adds completion_percentage to study_plans
-- ============================================

-- Add completion_percentage field to study_plans
ALTER TABLE study_plans ADD COLUMN completion_percentage REAL DEFAULT 0;

-- Add priority field to study_days
ALTER TABLE study_days ADD COLUMN priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));

-- Add estimated_time_minutes field to study_days
ALTER TABLE study_days ADD COLUMN estimated_time_minutes INTEGER DEFAULT 30;

-- Update status check constraint to include new statuses
-- SQLite doesn't support ALTER CONSTRAINT directly, so we need to recreate the table
-- This is a safe migration that preserves data

-- Step 1: Create new table with updated schema
CREATE TABLE IF NOT EXISTS study_days_new (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped', 'missed', 'half_complete', 'locked', 'unlocked')),
    total_questions INTEGER NOT NULL,
    completed_questions INTEGER DEFAULT 0,
    started_at TEXT,
    completed_at TEXT,
    estimated_time_minutes INTEGER DEFAULT 30,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
);

-- Step 2: Copy data from old table to new table
INSERT INTO study_days_new (id, plan_id, day_number, status, total_questions, completed_questions, started_at, completed_at, created_at, updated_at)
SELECT id, plan_id, day_number, status, total_questions, completed_questions, started_at, completed_at, created_at, updated_at
FROM study_days;

-- Step 3: Drop old table
DROP TABLE study_days;

-- Step 4: Rename new table to original name
ALTER TABLE study_days_new RENAME TO study_days;

-- Step 5: Recreate indexes
CREATE INDEX IF NOT EXISTS idx_study_days_plan_id ON study_days(plan_id);
CREATE INDEX IF NOT EXISTS idx_study_days_day_number ON study_days(day_number);
CREATE INDEX IF NOT EXISTS idx_study_days_status ON study_days(status);
CREATE INDEX IF NOT EXISTS idx_study_days_priority ON study_days(priority);

-- Step 6: Recreate trigger
CREATE TRIGGER IF NOT EXISTS update_study_days_updated_at 
AFTER UPDATE ON study_days
FOR EACH ROW
BEGIN
    UPDATE study_days SET updated_at = datetime('now') WHERE id = NEW.id;
END;
