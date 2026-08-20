-- Migration: Add Question-Based Study Plan Schema
-- Description: Adds normalized schema for question-based study plans while preserving topic-based plans
-- Version: 1.0
-- Date: 2026-07-15
-- Backward Compatible: YES (existing topic-based plans unaffected)

-- ============================================================
-- STEP 1: Add plan_type column to study_plans
-- ============================================================
-- This column distinguishes between topic-based and question-based plans
-- Default value ensures existing plans are marked as 'topic' automatically

ALTER TABLE study_plans 
ADD COLUMN plan_type TEXT DEFAULT 'topic' CHECK (plan_type IN ('topic', 'question'));

-- ============================================================
-- STEP 2: Create study_questions table
-- ============================================================
-- Stores individual questions with future-ready fields for AI features
-- Supports: status tracking, attempt analytics, difficulty, AI explanations

CREATE TABLE IF NOT EXISTS study_questions (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    question_number INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    
    -- Future-ready fields for AI features (nullable for now)
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    attempt_count INTEGER DEFAULT 0,
    correct_count INTEGER DEFAULT 0,
    wrong_count INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    last_attempt_at TEXT,
    ai_explanation TEXT,
    
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
);

-- ============================================================
-- STEP 3: Create study_days table
-- ============================================================
-- Replaces study_tasks for question-based plans
-- Supports configurable questions per day, status tracking, timing

CREATE TABLE IF NOT EXISTS study_days (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'missed')),
    started_at TEXT,
    completed_at TEXT,
    
    -- Progress tracking fields
    total_questions INTEGER DEFAULT 0,
    completed_questions INTEGER DEFAULT 0,
    
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
);

-- ============================================================
-- STEP 4: Create study_day_questions table
-- ============================================================
-- Many-to-many relationship between days and questions
-- Allows flexible questions per day without schema changes
-- Supports reordering questions within a day

CREATE TABLE IF NOT EXISTS study_day_questions (
    id TEXT PRIMARY KEY,
    day_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    display_order INTEGER NOT NULL,
    
    -- Progress tracking per question within day
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    time_spent_seconds INTEGER DEFAULT 0,
    
    created_at TEXT DEFAULT (datetime('now')),
    
    FOREIGN KEY (day_id) REFERENCES study_days(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES study_questions(id) ON DELETE CASCADE,
    UNIQUE(day_id, question_id)
);

-- ============================================================
-- STEP 5: Create Indexes for Performance
-- ============================================================

-- study_days indexes
CREATE INDEX IF NOT EXISTS idx_study_days_plan_id ON study_days(plan_id);
CREATE INDEX IF NOT EXISTS idx_study_days_day_number ON study_days(day_number);
CREATE INDEX IF NOT EXISTS idx_study_days_status ON study_days(status);
CREATE INDEX IF NOT EXISTS idx_study_days_plan_day ON study_days(plan_id, day_number);
CREATE INDEX IF NOT EXISTS idx_study_days_plan_status ON study_days(plan_id, status);

-- study_questions indexes
CREATE INDEX IF NOT EXISTS idx_study_questions_plan_id ON study_questions(plan_id);
CREATE INDEX IF NOT EXISTS idx_study_questions_question_number ON study_questions(question_number);
CREATE INDEX IF NOT EXISTS idx_study_questions_plan_number ON study_questions(plan_id, question_number);
CREATE INDEX IF NOT EXISTS idx_study_questions_status ON study_questions(status);
CREATE INDEX IF NOT EXISTS idx_study_questions_difficulty ON study_questions(difficulty);

-- study_day_questions indexes
CREATE INDEX IF NOT EXISTS idx_study_day_questions_day_id ON study_day_questions(day_id);
CREATE INDEX IF NOT EXISTS idx_study_day_questions_question_id ON study_day_questions(question_id);
CREATE INDEX IF NOT EXISTS idx_study_day_questions_order ON study_day_questions(day_id, display_order);
CREATE INDEX IF NOT EXISTS idx_study_day_questions_status ON study_day_questions(status);

-- ============================================================
-- STEP 6: Create Triggers for Data Integrity
-- ============================================================

-- Trigger: Update study_days updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_study_days_updated_at 
AFTER UPDATE ON study_days
FOR EACH ROW
BEGIN
    UPDATE study_days SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger: Update study_questions updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_study_questions_updated_at 
AFTER UPDATE ON study_questions
FOR EACH ROW
BEGIN
    UPDATE study_questions SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger: Update study_days completed_questions count
CREATE TRIGGER IF NOT EXISTS update_study_days_progress
AFTER UPDATE ON study_day_questions
FOR EACH ROW
WHEN NEW.status = 'completed' AND OLD.status != 'completed'
BEGIN
    UPDATE study_days 
    SET completed_questions = completed_questions + 1,
        updated_at = datetime('now')
    WHERE id = NEW.day_id;
END;

-- Trigger: Auto-complete day when all questions are completed
CREATE TRIGGER IF NOT EXISTS auto_complete_study_day
AFTER UPDATE ON study_days
FOR EACH ROW
WHEN NEW.completed_questions >= NEW.total_questions AND NEW.status != 'completed'
BEGIN
    UPDATE study_days 
    SET status = 'completed',
        completed_at = datetime('now'),
        updated_at = datetime('now')
    WHERE id = NEW.id;
END;

-- ============================================================
-- STEP 7: Verification Queries
-- ============================================================

-- Verify plan_type column exists
-- SELECT sql FROM sqlite_master WHERE type='table' AND name='study_plans';

-- Verify new tables exist
-- SELECT name FROM sqlite_master WHERE type='table' AND name IN ('study_questions', 'study_days', 'study_day_questions');

-- Verify indexes exist
-- SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_study_%';

-- ============================================================
-- ROLLBACK SCRIPT (if needed)
-- ============================================================

-- DROP TRIGGER IF EXISTS auto_complete_study_day;
-- DROP TRIGGER IF EXISTS update_study_days_progress;
-- DROP TRIGGER IF EXISTS update_study_questions_updated_at;
-- DROP TRIGGER IF EXISTS update_study_days_updated_at;

-- DROP INDEX IF EXISTS idx_study_day_questions_status;
-- DROP INDEX IF EXISTS idx_study_day_questions_order;
-- DROP INDEX IF EXISTS idx_study_day_questions_question_id;
-- DROP INDEX IF EXISTS idx_study_day_questions_day_id;

-- DROP INDEX IF EXISTS idx_study_questions_difficulty;
-- DROP INDEX IF EXISTS idx_study_questions_status;
-- DROP INDEX IF EXISTS idx_study_questions_plan_number;
-- DROP INDEX IF EXISTS idx_study_questions_question_number;
-- DROP INDEX IF EXISTS idx_study_questions_plan_id;

-- DROP INDEX IF EXISTS idx_study_days_plan_status;
-- DROP INDEX IF EXISTS idx_study_days_plan_day;
-- DROP INDEX IF EXISTS idx_study_days_status;
-- DROP INDEX IF EXISTS idx_study_days_day_number;
-- DROP INDEX IF EXISTS idx_study_days_plan_id;

-- DROP TABLE IF EXISTS study_day_questions;
-- DROP TABLE IF EXISTS study_questions;
-- DROP TABLE IF EXISTS study_days;

-- ALTER TABLE study_plans DROP COLUMN plan_type;
