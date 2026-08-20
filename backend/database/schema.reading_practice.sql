-- ============================================
-- VIBELEARN-AI READING PRACTICE DATABASE SCHEMA
-- AI Reading Practice System
-- ============================================

-- ============================================
-- READING PRACTICE SESSIONS TABLE
-- User reading practice sessions
-- ============================================
CREATE TABLE IF NOT EXISTS reading_practice_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced', 'expert')),
    mode TEXT NOT NULL CHECK (mode IN ('basic', 'intermediate', 'advanced', 'expert')),
    
    -- Session metadata
    total_lines INTEGER DEFAULT 15,
    current_line INTEGER DEFAULT 0,
    duration_seconds INTEGER DEFAULT 0,
    
    -- Session status
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
    
    -- Overall score (calculated after analysis)
    overall_score REAL,
    
    -- Timestamps
    started_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- READING PRACTICE RESULTS TABLE
-- Detailed analysis of user reading
-- ============================================
CREATE TABLE IF NOT EXISTS reading_practice_results (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES reading_practice_sessions(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Audio file info
    audio_file_path TEXT NOT NULL,
    audio_duration_seconds REAL,
    audio_file_size INTEGER,
    
    -- Transcription
    transcription TEXT,
    
    -- Scores (0-100)
    pronunciation_score REAL,
    fluency_score REAL,
    confidence_score REAL,
    accuracy_score REAL,
    overall_score REAL,
    
    -- Detailed analysis
    mispronounced_words TEXT, -- JSON array
    reading_speed REAL, -- words per minute
    pause_count INTEGER,
    hesitation_count INTEGER,
    voice_stability REAL,
    volume_level REAL,
    
    -- Reading style
    naturalness_score REAL,
    expression_score REAL,
    tone_analysis TEXT, -- JSON object
    
    -- AI Feedback
    ai_feedback TEXT,
    practice_recommendations TEXT,
    
    -- Timestamps
    analyzed_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Reading practice sessions indexes
CREATE INDEX IF NOT EXISTS idx_reading_practice_sessions_user_id ON reading_practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_practice_sessions_language ON reading_practice_sessions(language);
CREATE INDEX IF NOT EXISTS idx_reading_practice_sessions_difficulty ON reading_practice_sessions(difficulty);
CREATE INDEX IF NOT EXISTS idx_reading_practice_sessions_status ON reading_practice_sessions(status);
CREATE INDEX IF NOT EXISTS idx_reading_practice_sessions_created_at ON reading_practice_sessions(created_at);

-- Reading practice results indexes
CREATE INDEX IF NOT EXISTS idx_reading_practice_results_session_id ON reading_practice_results(session_id);
CREATE INDEX IF NOT EXISTS idx_reading_practice_results_user_id ON reading_practice_results(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_practice_results_analyzed_at ON reading_practice_results(analyzed_at);
