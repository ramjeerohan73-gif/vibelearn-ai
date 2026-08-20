-- ============================================
-- VIBELEARN-AI SPEAKING PRACTICE DATABASE SCHEMA
-- AI Speaking Practice System
-- ============================================

-- ============================================
-- SPEAKING SUBJECTS TABLE
-- Available languages and difficulty levels
-- ============================================
CREATE TABLE IF NOT EXISTS speaking_subjects (
    id TEXT PRIMARY KEY,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    description TEXT,
    practice_goals TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(language, difficulty)
);

-- ============================================
-- PRACTICE SESSIONS TABLE
-- User practice sessions
-- ============================================
CREATE TABLE IF NOT EXISTS practice_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('basic', 'intermediate', 'advanced')),
    
    -- Session metadata
    total_pages INTEGER DEFAULT 0,
    current_page INTEGER DEFAULT 0,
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
-- SPEECH RESULTS TABLE
-- Detailed analysis of user speech
-- ============================================
CREATE TABLE IF NOT EXISTS speech_results (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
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
    grammar_score REAL,
    overall_score REAL,
    
    -- Detailed analysis
    mispronounced_words TEXT, -- JSON array
    accent_clarity REAL,
    speaking_speed REAL, -- words per minute
    pause_count INTEGER,
    hesitation_count INTEGER,
    voice_stability REAL,
    volume_level REAL,
    
    -- Grammar analysis
    grammar_mistakes TEXT, -- JSON array
    sentence_accuracy REAL,
    
    -- Speaking style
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
-- READING CONTENT TABLE
-- AI-generated reading materials
-- ============================================
CREATE TABLE IF NOT EXISTS reading_content (
    id TEXT PRIMARY KEY,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    mode TEXT NOT NULL,
    
    -- Content details
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    topic TEXT,
    word_count INTEGER,
    
    -- Content metadata
    generated_by TEXT NOT NULL, -- 'openai', 'gemini', 'database'
    is_cached INTEGER DEFAULT 0,
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- PAGE PROGRESS TABLE
-- Track user progress through reading pages
-- ============================================
CREATE TABLE IF NOT EXISTS page_progress (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
    content_id TEXT NOT NULL REFERENCES reading_content(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    
    -- Page completion status
    is_completed INTEGER DEFAULT 0,
    audio_file_path TEXT,
    
    -- Timestamps
    started_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Speaking subjects indexes
CREATE INDEX IF NOT EXISTS idx_speaking_subjects_language ON speaking_subjects(language);
CREATE INDEX IF NOT EXISTS idx_speaking_subjects_difficulty ON speaking_subjects(difficulty);
CREATE INDEX IF NOT EXISTS idx_speaking_subjects_active ON speaking_subjects(is_active);

-- Practice sessions indexes
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_language ON practice_sessions(language);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_status ON practice_sessions(status);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_created_at ON practice_sessions(created_at);

-- Speech results indexes
CREATE INDEX IF NOT EXISTS idx_speech_results_session_id ON speech_results(session_id);
CREATE INDEX IF NOT EXISTS idx_speech_results_user_id ON speech_results(user_id);
CREATE INDEX IF NOT EXISTS idx_speech_results_analyzed_at ON speech_results(analyzed_at);

-- Reading content indexes
CREATE INDEX IF NOT EXISTS idx_reading_content_language ON reading_content(language);
CREATE INDEX IF NOT EXISTS idx_reading_content_difficulty ON reading_content(difficulty);
CREATE INDEX IF NOT EXISTS idx_reading_content_mode ON reading_content(mode);
CREATE INDEX IF NOT EXISTS idx_reading_content_topic ON reading_content(topic);

-- Page progress indexes
CREATE INDEX IF NOT EXISTS idx_page_progress_session_id ON page_progress(session_id);
CREATE INDEX IF NOT EXISTS idx_page_progress_content_id ON page_progress(content_id);

-- ============================================
-- SAMPLE DATA (FOR TESTING)
-- ============================================

-- Insert speaking subjects
INSERT OR IGNORE INTO speaking_subjects (id, language, difficulty, description, practice_goals) VALUES
('subject-1', 'English', 'beginner', 'Basic English vocabulary and simple sentences for beginners', 'Learn basic pronunciation, common words, and simple sentence structures'),
('subject-2', 'English', 'intermediate', 'Intermediate English conversation and grammar', 'Improve fluency, expand vocabulary, and practice complex sentences'),
('subject-3', 'English', 'advanced', 'Advanced English professional speaking and fluency', 'Master professional communication, idioms, and natural expression'),
('subject-4', 'Hindi', 'beginner', 'Basic Hindi vocabulary and simple sentences', 'Learn Hindi pronunciation, common words, and basic grammar'),
('subject-5', 'Hindi', 'intermediate', 'Intermediate Hindi conversation', 'Improve Hindi fluency and conversational skills'),
('subject-6', 'Hindi', 'advanced', 'Advanced Hindi fluency and expression', 'Master advanced Hindi vocabulary and natural expression'),
('subject-7', 'Spanish', 'beginner', 'Basic Spanish vocabulary and phrases', 'Learn Spanish pronunciation and basic conversation'),
('subject-8', 'Spanish', 'intermediate', 'Intermediate Spanish conversation', 'Improve Spanish fluency and grammar'),
('subject-9', 'Spanish', 'advanced', 'Advanced Spanish fluency', 'Master advanced Spanish communication'),
('subject-10', 'French', 'beginner', 'Basic French vocabulary and phrases', 'Learn French pronunciation and basic conversation'),
('subject-11', 'French', 'intermediate', 'Intermediate French conversation', 'Improve French fluency and grammar'),
('subject-12', 'French', 'advanced', 'Advanced French fluency', 'Master advanced French communication'),
('subject-13', 'German', 'beginner', 'Basic German vocabulary and phrases', 'Learn German pronunciation and basic conversation'),
('subject-14', 'German', 'intermediate', 'Intermediate German conversation', 'Improve German fluency and grammar'),
('subject-15', 'German', 'advanced', 'Advanced German fluency', 'Master advanced German communication');
