-- ============================================
-- MIGRATION: Add Voice Tutor Sessions Table
-- Tracks Voice Tutor session data for analysis
-- ============================================

-- Create voice_tutor_sessions table
CREATE TABLE IF NOT EXISTS voice_tutor_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    session_type TEXT NOT NULL CHECK (session_type IN ('question_practice', 'topic_review', 'general_chat')),
    question_id TEXT,
    topic_id TEXT,
    plan_id TEXT,
    day_number INTEGER,
    start_time TEXT NOT NULL,
    end_time TEXT,
    duration_seconds INTEGER DEFAULT 0,
    completion_rate REAL DEFAULT 0,
    voice_knowledge_score REAL,
    voice_speaking_score REAL,
    voice_accuracy_score REAL,
    voice_confidence_score REAL,
    voice_final_score REAL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES study_questions(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_id) REFERENCES study_topics(id) ON DELETE SET NULL,
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE SET NULL
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_voice_tutor_sessions_user_id ON voice_tutor_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_tutor_sessions_session_id ON voice_tutor_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_tutor_sessions_session_type ON voice_tutor_sessions(session_type);
CREATE INDEX IF NOT EXISTS idx_voice_tutor_sessions_start_time ON voice_tutor_sessions(start_time);
CREATE INDEX IF NOT EXISTS idx_voice_tutor_sessions_plan_id ON voice_tutor_sessions(plan_id);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_voice_tutor_sessions_updated_at 
AFTER UPDATE ON voice_tutor_sessions
FOR EACH ROW
BEGIN
    UPDATE voice_tutor_sessions SET updated_at = datetime('now') WHERE id = NEW.id;
END;
