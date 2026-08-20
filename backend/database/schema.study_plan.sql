-- ============================================
-- VIBELEARN-AI STUDY PLAN GENERATOR DATABASE SCHEMA
-- SQLite Schema for Study Plan System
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
-- STUDY TASKS TABLE
-- Stores individual study tasks within plans
-- ============================================
CREATE TABLE IF NOT EXISTS study_tasks (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    subject TEXT NOT NULL,
    category TEXT, -- Mathematics, Physics, Chemistry, etc.
    difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    estimated_minutes INTEGER NOT NULL,
    scheduled_date TEXT NOT NULL,
    day_number INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'available', 'in_progress', 'completed', 'verified', 'missed')),
    completion_percentage INTEGER DEFAULT 0,
    voice_score INTEGER DEFAULT NULL,
    topics TEXT, -- JSON array of topics
    slos TEXT, -- Student Learning Outcomes
    questions TEXT, -- JSON array of questions
    target_time TEXT,
    pending_history TEXT, -- JSON array of missed days
    last_session_id TEXT,
    interaction_score INTEGER DEFAULT NULL,
    attended BOOLEAN DEFAULT NULL,
    merged_with_today BOOLEAN DEFAULT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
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
    voice_score INTEGER,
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
-- TUTOR SESSIONS TABLE
-- Tracks AI tutor interactions
-- ============================================
CREATE TABLE IF NOT EXISTS tutor_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    voice_session_id TEXT,
    task_id TEXT,
    start_time TEXT NOT NULL,
    end_time TEXT,
    messages TEXT, -- JSON array of conversation messages
    personality TEXT,
    language TEXT DEFAULT 'en-US',
    avatar_gender TEXT,
    total_messages INTEGER DEFAULT 0,
    user_message_count INTEGER DEFAULT 0,
    ai_message_count INTEGER DEFAULT 0,
    session_rating INTEGER,
    feedback TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (voice_session_id) REFERENCES voice_sessions(id) ON DELETE SET NULL,
    FOREIGN KEY (task_id) REFERENCES study_tasks(id) ON DELETE SET NULL
);

-- ============================================
-- AI ANALYSIS TABLE
-- Stores AI analysis results
-- ============================================
CREATE TABLE IF NOT EXISTS ai_analysis (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    entity_type TEXT NOT NULL, -- 'content_upload', 'study_plan', 'task', 'session'
    entity_id TEXT NOT NULL,
    analysis_type TEXT NOT NULL, -- 'verification', 'categorization', 'difficulty', 'completion'
    result TEXT NOT NULL, -- JSON: analysis results
    confidence_score REAL,
    model_used TEXT,
    parameters TEXT, -- JSON: model parameters
    processing_time_ms INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- PLAN HISTORY TABLE
-- Tracks plan regeneration history
-- ============================================
CREATE TABLE IF NOT EXISTS plan_history (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('created', 'regenerated', 'extended', 'merged', 'deleted')),
    previous_version TEXT, -- JSON: previous plan data
    new_version TEXT, -- JSON: new plan data
    reason TEXT,
    changes_summary TEXT, -- JSON: summary of changes
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- COMPLETION LOGS TABLE
-- Tracks completion events
-- ============================================
CREATE TABLE IF NOT EXISTS completion_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    task_id TEXT,
    plan_id TEXT,
    event_type TEXT NOT NULL CHECK (event_type IN ('task_started', 'task_completed', 'task_missed', 'plan_completed', 'milestone_reached')),
    event_data TEXT, -- JSON: event-specific data
    score INTEGER,
    duration_seconds INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES study_tasks(id) ON DELETE SET NULL,
    FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE SET NULL
);

-- ============================================
-- ACHIEVEMENTS TABLE
-- Stores user achievements
-- ============================================
CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    achievement_type TEXT NOT NULL, -- 'first_plan', 'streak_7', 'perfect_score', etc.
    achievement_name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    badge_color TEXT,
    earned_at TEXT DEFAULT (datetime('now')),
    metadata TEXT, -- JSON: additional achievement data
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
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
    average_voice_score REAL DEFAULT 0,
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
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Content uploads indexes
CREATE INDEX IF NOT EXISTS idx_content_uploads_user_id ON content_uploads(user_id);
CREATE INDEX IF NOT EXISTS idx_content_uploads_status ON content_uploads(upload_status);
CREATE INDEX IF NOT EXISTS idx_content_uploads_created_at ON content_uploads(created_at);

-- Study plans indexes
CREATE INDEX IF NOT EXISTS idx_study_plans_user_id ON study_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_study_plans_status ON study_plans(status);
CREATE INDEX IF NOT EXISTS idx_study_plans_created_at ON study_plans(created_at);

-- Study tasks indexes
CREATE INDEX IF NOT EXISTS idx_study_tasks_plan_id ON study_tasks(plan_id);
CREATE INDEX IF NOT EXISTS idx_study_tasks_user_id ON study_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_study_tasks_status ON study_tasks(status);
CREATE INDEX IF NOT EXISTS idx_study_tasks_scheduled_date ON study_tasks(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_study_tasks_subject ON study_tasks(subject);
CREATE INDEX IF NOT EXISTS idx_study_tasks_difficulty ON study_tasks(difficulty);

-- Task attempts indexes
CREATE INDEX IF NOT EXISTS idx_task_attempts_task_id ON task_attempts(task_id);
CREATE INDEX IF NOT EXISTS idx_task_attempts_user_id ON task_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_task_attempts_session_id ON task_attempts(session_id);

-- Voice sessions indexes
CREATE INDEX IF NOT EXISTS idx_voice_sessions_user_id ON voice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_task_id ON voice_sessions(task_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_active ON voice_sessions(active);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_start_time ON voice_sessions(start_time);

-- Tutor sessions indexes
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_user_id ON tutor_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_tutor_sessions_voice_session_id ON tutor_sessions(voice_session_id);

-- AI analysis indexes
CREATE INDEX IF NOT EXISTS idx_ai_analysis_user_id ON ai_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_entity ON ai_analysis(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_type ON ai_analysis(analysis_type);

-- Plan history indexes
CREATE INDEX IF NOT EXISTS idx_plan_history_plan_id ON plan_history(plan_id);
CREATE INDEX IF NOT EXISTS idx_plan_history_user_id ON plan_history(user_id);

-- Completion logs indexes
CREATE INDEX IF NOT EXISTS idx_completion_logs_user_id ON completion_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_completion_logs_task_id ON completion_logs(task_id);
CREATE INDEX IF NOT EXISTS idx_completion_logs_event_type ON completion_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_completion_logs_created_at ON completion_logs(created_at);

-- Achievements indexes
CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_type ON achievements(achievement_type);
CREATE INDEX IF NOT EXISTS idx_achievements_earned_at ON achievements(earned_at);

-- Progress scores indexes
CREATE INDEX IF NOT EXISTS idx_progress_scores_user_id ON progress_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_scores_plan_id ON progress_scores(plan_id);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

-- Content uploads trigger
CREATE TRIGGER IF NOT EXISTS update_content_uploads_updated_at 
AFTER UPDATE ON content_uploads
FOR EACH ROW
BEGIN
    UPDATE content_uploads SET updated_at = datetime('now') WHERE id = NEW.id;
END;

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

-- Voice sessions trigger
CREATE TRIGGER IF NOT EXISTS update_voice_sessions_updated_at 
AFTER UPDATE ON voice_sessions
FOR EACH ROW
BEGIN
    UPDATE voice_sessions SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Progress scores trigger
CREATE TRIGGER IF NOT EXISTS update_progress_scores_last_updated 
AFTER UPDATE ON progress_scores
FOR EACH ROW
BEGIN
    UPDATE progress_scores SET last_updated = datetime('now') WHERE id = NEW.id;
END;

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View for user's active study plans
CREATE VIEW IF NOT EXISTS user_active_plans AS
SELECT 
    sp.id,
    sp.user_id,
    sp.title,
    sp.description,
    sp.duration_days,
    sp.total_topics,
    sp.total_tasks,
    sp.completed_tasks,
    sp.status,
    sp.created_at,
    COUNT(st.id) as pending_tasks,
    SUM(CASE WHEN st.status = 'completed' THEN 1 ELSE 0 END) as completed_count
FROM study_plans sp
LEFT JOIN study_tasks st ON sp.id = st.plan_id
WHERE sp.status = 'active'
GROUP BY sp.id;

-- View for user's today's tasks
CREATE VIEW IF NOT EXISTS user_today_tasks AS
SELECT 
    st.id,
    st.plan_id,
    st.user_id,
    st.title,
    st.subject,
    st.difficulty,
    st.estimated_minutes,
    st.scheduled_date,
    st.status,
    st.target_time,
    sp.title as plan_title
FROM study_tasks st
JOIN study_plans sp ON st.plan_id = sp.id
WHERE st.scheduled_date = date('now')
AND st.status IN ('pending', 'available', 'in_progress');

-- View for user's progress summary
CREATE VIEW IF NOT EXISTS user_progress_summary AS
SELECT 
    ps.user_id,
    ps.total_study_time_seconds,
    ps.completed_tasks,
    ps.average_voice_score,
    ps.current_streak_days,
    ps.longest_streak_days,
    ps.total_plans_completed,
    COUNT(DISTINCT sp.id) as active_plans,
    SUM(CASE WHEN st.status = 'completed' THEN 1 ELSE 0 END) as total_completed_tasks
FROM progress_scores ps
LEFT JOIN study_plans sp ON ps.user_id = sp.user_id AND sp.status = 'active'
LEFT JOIN study_tasks st ON sp.id = st.plan_id
GROUP BY ps.user_id;

-- View for task completion history
CREATE VIEW IF NOT EXISTS task_completion_history AS
SELECT 
    ta.id,
    ta.task_id,
    ta.user_id,
    st.title as task_title,
    st.subject,
    st.difficulty,
    ta.attempt_number,
    ta.started_at,
    ta.completed_at,
    ta.duration_seconds,
    ta.voice_score,
    ta.total_score,
    ta.passed_threshold,
    vs.session_type
FROM task_attempts ta
JOIN study_tasks st ON ta.task_id = st.id
LEFT JOIN voice_sessions vs ON ta.session_id = vs.id
ORDER BY ta.started_at DESC;
