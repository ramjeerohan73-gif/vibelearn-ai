-- ============================================
-- MIGRATION: Add Revision Schedule Table
-- Implements spaced repetition for revision scheduling
-- ============================================

-- Create revision_schedule table
CREATE TABLE IF NOT EXISTS revision_schedule (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    question_number INTEGER NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    performance_score REAL,
    scheduled_date TEXT NOT NULL,
    interval_days INTEGER NOT NULL,
    strength TEXT CHECK (strength IN ('strong', 'weak')),
    previous_revisions INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'skipped')),
    completed_at TEXT,
    adjustment_reason TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES study_questions(id) ON DELETE CASCADE
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_revision_schedule_user_id ON revision_schedule(user_id);
CREATE INDEX IF NOT EXISTS idx_revision_schedule_plan_id ON revision_schedule(plan_id);
CREATE INDEX IF NOT EXISTS idx_revision_schedule_question_id ON revision_schedule(question_id);
CREATE INDEX IF NOT EXISTS idx_revision_schedule_scheduled_date ON revision_schedule(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_revision_schedule_status ON revision_schedule(status);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_revision_schedule_updated_at 
AFTER UPDATE ON revision_schedule
FOR EACH ROW
BEGIN
    UPDATE revision_schedule SET updated_at = datetime('now') WHERE id = NEW.id;
END;
