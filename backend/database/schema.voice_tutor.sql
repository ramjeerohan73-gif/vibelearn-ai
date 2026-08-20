CREATE TABLE IF NOT EXISTS voice_tutor_settings (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    language TEXT DEFAULT 'auto',
    personality TEXT DEFAULT 'friendly_teacher',
    voice_speed TEXT DEFAULT 'normal',
    voice_type TEXT DEFAULT 'friendly',
    difficulty TEXT DEFAULT 'beginner',
    explanation_style TEXT DEFAULT 'step_by_step',
    curriculum_class TEXT,
    curriculum_subject TEXT,
    curriculum_board TEXT,
    curriculum_goal TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(student_id)
);

CREATE TABLE IF NOT EXISTS voice_tutor_sessions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    mode TEXT DEFAULT 'general',
    status TEXT DEFAULT 'active',
    title TEXT,
    summary TEXT,
    started_at TEXT DEFAULT (datetime('now')),
    ended_at TEXT,
    last_emotion TEXT,
    last_topic TEXT,
    metadata TEXT
);

CREATE TABLE IF NOT EXISTS voice_tutor_messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES voice_tutor_sessions(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'ai')),
    transcript TEXT NOT NULL,
    audio_file_id TEXT,
    emotion TEXT,
    intent TEXT,
    topic TEXT,
    mistakes TEXT,
    response_source TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS voice_audio_files (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    session_id TEXT,
    message_id TEXT,
    file_path TEXT NOT NULL,
    mime_type TEXT,
    size_bytes INTEGER,
    duration_ms INTEGER,
    kind TEXT DEFAULT 'student_original',
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS emotion_history (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    session_id TEXT,
    emotion TEXT NOT NULL,
    confidence REAL DEFAULT 0,
    signals TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS mistake_events (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    session_id TEXT,
    message_id TEXT,
    mistake_type TEXT NOT NULL,
    original_text TEXT,
    corrected_text TEXT,
    explanation TEXT,
    topic TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS student_progress_memory (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    subject TEXT DEFAULT 'general',
    topic TEXT DEFAULT 'general',
    strength_score REAL DEFAULT 0,
    weakness_score REAL DEFAULT 0,
    mistake_count INTEGER DEFAULT 0,
    correct_count INTEGER DEFAULT 0,
    last_summary TEXT,
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(student_id, subject, topic)
);

CREATE TABLE IF NOT EXISTS knowledge_cache (
    id TEXT PRIMARY KEY,
    normalized_question TEXT NOT NULL,
    answer TEXT NOT NULL,
    topic TEXT,
    intent TEXT,
    personality TEXT,
    difficulty TEXT,
    embedding TEXT,
    hit_count INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS lifelong_notebook_entries (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    session_id TEXT,
    title TEXT NOT NULL,
    summary TEXT,
    transcript TEXT,
    audio_refs TEXT,
    topics TEXT,
    mistakes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS roleplay_sessions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    scenario TEXT NOT NULL,
    subject TEXT,
    status TEXT DEFAULT 'active',
    memory TEXT,
    score_report TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS curriculum_plans (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    class_name TEXT,
    subject TEXT,
    board TEXT,
    goal TEXT,
    daily_plan TEXT,
    weekly_targets TEXT,
    revision_schedule TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_voice_tutor_sessions_student ON voice_tutor_sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_voice_tutor_messages_session ON voice_tutor_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_tutor_messages_student ON voice_tutor_messages(student_id);
CREATE INDEX IF NOT EXISTS idx_voice_audio_student ON voice_audio_files(student_id);
CREATE INDEX IF NOT EXISTS idx_emotion_history_student ON emotion_history(student_id);
CREATE INDEX IF NOT EXISTS idx_mistake_events_student ON mistake_events(student_id);
CREATE INDEX IF NOT EXISTS idx_progress_student ON student_progress_memory(student_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_cache_question ON knowledge_cache(normalized_question);
CREATE INDEX IF NOT EXISTS idx_notebook_student ON lifelong_notebook_entries(student_id);
