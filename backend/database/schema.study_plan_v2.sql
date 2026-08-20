-- ============================================
-- VIBELEARN-AI STUDY PLAN GENERATOR DATABASE SCHEMA V2
-- SQLite Schema for Study Plan System - Individual Topic Storage
-- ============================================

-- ============================================
-- CONTENT UPLOADS TABLE
-- Stores uploaded study materials
-- ============================================
CREATE TABLE IF NOT EXISTS content_uploads (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    file_path TEXT NOT NULL,
    upload_status TEXT DEFAULT 'pending' CHECK (upload_status IN ('pending', 'processing', 'completed', 'failed')),
    is_educational BOOLEAN DEFAULT NULL,
    verification_message TEXT,
    extracted_content TEXT,
    metadata TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- STUDY PLANS TABLE
-- Stores generated study plans
-- ============================================
CREATE TABLE IF NOT EXISTS study_plans (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    plan_type TEXT DEFAULT 'topic' CHECK (plan_type IN ('topic', 'question')),
    duration_days INTEGER NOT NULL,
    total_topics INTEGER NOT NULL,
    total_tasks INTEGER NOT NULL,
    completed_tasks INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived', 'deleted')),
    source_content_ids TEXT, -- JSON array of content_upload IDs
    generation_metadata TEXT, -- JSON: AI model used, parameters, etc.
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- STUDY TOPICS TABLE (NEW)
-- Stores individual topics separately (not in JSON)
-- ============================================
CREATE TABLE IF NOT EXISTS study_topics (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    topic_name TEXT NOT NULL,
    topic_order INTEGER NOT NULL,
    subject TEXT,
    difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    estimated_minutes INTEGER DEFAULT 45,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- STUDY TASKS TABLE
-- Stores daily study tasks (3 topics per day)
-- ============================================
CREATE TABLE IF NOT EXISTS study_tasks (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    scheduled_date TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'missed')),
    topic_1_id TEXT, -- Reference to study_topics
    topic_2_id TEXT, -- Reference to study_topics
    topic_3_id TEXT, -- Reference to study_topics
    voice_knowledge_score INTEGER DEFAULT NULL,
    voice_speaking_score INTEGER DEFAULT NULL,
    voice_accuracy_score INTEGER DEFAULT NULL,
    voice_confidence_score INTEGER DEFAULT NULL,
    voice_final_score INTEGER DEFAULT NULL,
    last_session_id TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (topic_1_id) REFERENCES study_topics(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_2_id) REFERENCES study_topics(id) ON DELETE SET NULL,
    FOREIGN KEY (topic_3_id) REFERENCES study_topics(id) ON DELETE SET NULL
);

-- ============================================
-- TASK ATTEMPTS TABLE
-- Tracks task completion attempts
-- ============================================
CREATE TABLE IF NOT EXISTS task_attempts (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    session_id TEXT,
    attempt_number INTEGER NOT NULL,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    duration_seconds INTEGER,
    voice_knowledge_score INTEGER,
    voice_speaking_score INTEGER,
    voice_accuracy_score INTEGER,
    voice_confidence_score INTEGER,
    voice_final_score INTEGER,
    mic_active_ms INTEGER DEFAULT 0,
    participation_score INTEGER,
    understanding_score INTEGER,
    completion_quality_score INTEGER,
    total_score INTEGER,
    passed_threshold BOOLEAN DEFAULT 0,
    feedback TEXT,
    error_message TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (task_id) REFERENCES study_tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- VOICE SESSIONS TABLE
-- Tracks voice tutor sessions
-- ============================================
CREATE TABLE IF NOT EXISTS voice_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    task_id TEXT,
    session_type TEXT DEFAULT 'general' CHECK (session_type IN ('general', 'study-plan', 'practice', 'exam')),
    start_time TEXT NOT NULL,
    end_time TEXT,
    duration_seconds INTEGER,
    mic_active_ms INTEGER DEFAULT 0,
    interaction_score INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT 1,
    topic TEXT,
    subject TEXT,
    difficulty TEXT,
    plan_id TEXT,
    session_context TEXT, -- JSON: previous performance, scores, mistakes
    opening_message TEXT,
    closing_message TEXT,
    transcript TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES study_tasks(id) ON DELETE SET NULL,
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE SET NULL
);

-- ============================================
-- PROGRESS SCORES TABLE
-- Tracks progress metrics
-- ============================================
CREATE TABLE IF NOT EXISTS progress_scores (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    plan_id TEXT,
    total_study_time_seconds INTEGER DEFAULT 0,
    completed_tasks INTEGER DEFAULT 0,
    average_voice_knowledge_score REAL DEFAULT 0,
    average_voice_speaking_score REAL DEFAULT 0,
    average_voice_accuracy_score REAL DEFAULT 0,
    average_voice_confidence_score REAL DEFAULT 0,
    average_voice_final_score REAL DEFAULT 0,
    strong_subjects TEXT, -- JSON array
    weak_subjects TEXT, -- JSON array
    current_streak_days INTEGER DEFAULT 0,
    longest_streak_days INTEGER DEFAULT 0,
    total_plans_completed INTEGER DEFAULT 0,
    total_tasks_completed INTEGER DEFAULT 0,
    learning_trends TEXT, -- JSON: trend data
    last_updated TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE SET NULL
);

-- ============================================
-- QUESTION-BASED STUDY PLAN TABLES
-- ============================================

-- ============================================
-- STUDY QUESTIONS TABLE
-- Stores individual questions for question-based plans
-- ============================================
CREATE TABLE IF NOT EXISTS study_questions (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    question_number INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    attempt_count INTEGER DEFAULT 0,
    correct_count INTEGER DEFAULT 0,
    wrong_count INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    last_answer TEXT,
    last_attempt_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
);

-- ============================================
-- STUDY DAYS TABLE
-- Stores daily sessions for question-based plans
-- ============================================
CREATE TABLE IF NOT EXISTS study_days (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    total_questions INTEGER NOT NULL,
    completed_questions INTEGER DEFAULT 0,
    started_at TEXT,
    completed_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
);

-- ============================================
-- STUDY DAY QUESTIONS TABLE
-- Junction table linking days to questions
-- ============================================
CREATE TABLE IF NOT EXISTS study_day_questions (
    id TEXT PRIMARY KEY,
    day_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    display_order INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
    time_spent_seconds INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (day_id) REFERENCES study_days(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES study_questions(id) ON DELETE CASCADE,
    UNIQUE(day_id, question_id)
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Content uploads indexes
CREATE INDEX IF NOT EXISTS idx_content_uploads_user_id ON content_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_content_uploads_status ON content_uploads(upload_status);

-- Study plans indexes
CREATE INDEX IF NOT EXISTS idx_study_plans_user_id ON study_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_study_plans_status ON study_plans(status);

-- Study topics indexes
CREATE INDEX IF NOT EXISTS idx_study_topics_plan_id ON study_topics(plan_id);
CREATE INDEX IF NOT EXISTS idx_study_topics_user_id ON study_topics(user_id);
CREATE INDEX IF NOT EXISTS idx_study_topics_order ON study_topics(topic_order);

-- Study tasks indexes
CREATE INDEX IF NOT EXISTS idx_study_tasks_plan_id ON study_tasks(plan_id);
CREATE INDEX IF NOT EXISTS idx_study_tasks_user_id ON study_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_study_tasks_status ON study_tasks(status);
CREATE INDEX IF NOT EXISTS idx_study_tasks_scheduled_date ON study_tasks(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_study_tasks_day_number ON study_tasks(day_number);

-- Task attempts indexes
CREATE INDEX IF NOT EXISTS idx_task_attempts_task_id ON task_attempts(task_id);
CREATE INDEX IF NOT EXISTS idx_task_attempts_user_id ON task_attempts(user_id);

-- Voice sessions indexes
CREATE INDEX IF NOT EXISTS idx_voice_sessions_user_id ON voice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_task_id ON voice_sessions(task_id);

-- Progress scores indexes
CREATE INDEX IF NOT EXISTS idx_progress_scores_user_id ON progress_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_scores_plan_id ON progress_scores(plan_id);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Study plans trigger
CREATE TRIGGER IF NOT EXISTS update_study_plans_updated_at 
AFTER UPDATE ON study_plans
FOR EACH ROW
BEGIN
    UPDATE study_plans SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Study tasks trigger
CREATE TRIGGER IF NOT EXISTS update_study_tasks_updated_at 
AFTER UPDATE ON study_tasks
FOR EACH ROW
BEGIN
    UPDATE study_tasks SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Progress scores trigger
CREATE TRIGGER IF NOT EXISTS update_progress_scores_last_updated 
AFTER UPDATE ON progress_scores
FOR EACH ROW
BEGIN
    UPDATE progress_scores SET last_updated = datetime('now') WHERE id = NEW.id;
END;
