-- ============================================
-- VIBELEARN-AI DATABASE SCHEMA (SQLite)
-- Role-Based Authentication & Authorization System
-- ============================================

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    firebase_uid TEXT UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    phone TEXT,
    
    -- Role and Account Type
    role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
    account_type TEXT NOT NULL CHECK (account_type IN ('premium', 'institution')),
    
    -- Campus/Class/Section Assignment
    campus_id TEXT,
    class_id TEXT,
    section_id TEXT,
    
    -- Account Status
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending')),
    
    -- Timestamps
    last_login TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- CAMPUSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS campuses (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    address TEXT,
    city TEXT,
    country TEXT DEFAULT 'Pakistan',
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- CLASSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS classes (
    id TEXT PRIMARY KEY,
    campus_id TEXT NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    grade_level INTEGER NOT NULL,
    code TEXT NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(campus_id, code)
);

-- ============================================
-- SECTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS sections (
    id TEXT PRIMARY KEY,
    class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    capacity INTEGER DEFAULT 40,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(class_id, name)
);

-- ============================================
-- TEACHER-CLASS ASSIGNMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS teacher_assignments (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    section_id TEXT REFERENCES sections(id) ON DELETE SET NULL,
    is_primary INTEGER DEFAULT 0,
    assigned_at TEXT DEFAULT (datetime('now')),
    UNIQUE(teacher_id, class_id, section_id)
);

-- ============================================
-- STUDENT-ENROLLMENT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS student_enrollments (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    campus_id TEXT NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
    class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    section_id TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    enrollment_date TEXT DEFAULT (date('now')),
    is_active INTEGER DEFAULT 1,
    withdrawal_date TEXT,
    UNIQUE(student_id, class_id, section_id, is_active)
);

-- ============================================
-- SESSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    expires_at TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    last_used_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    metadata TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_account_type ON users(account_type);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Teacher assignments indexes
CREATE INDEX IF NOT EXISTS idx_teacher_assignments_teacher_id ON teacher_assignments(teacher_id);
CREATE INDEX IF NOT EXISTS idx_teacher_assignments_class_section ON teacher_assignments(class_id, section_id);

-- Student enrollments indexes
CREATE INDEX IF NOT EXISTS idx_student_enrollments_student_id ON student_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_student_enrollments_class_section ON student_enrollments(class_id, section_id);
CREATE INDEX IF NOT EXISTS idx_student_enrollments_active ON student_enrollments(is_active);

-- Sessions indexes
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- Audit logs indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================
-- SAMPLE DATA (FOR TESTING)
-- ============================================

-- Insert campuses
INSERT OR IGNORE INTO campuses (id, name, code, city) VALUES
('campus-1', 'Main Campus', 'MAIN', 'Karachi'),
('campus-2', 'North Campus', 'NORTH', 'Lahore'),
('campus-3', 'South Campus', 'SOUTH', 'Islamabad');

-- Insert classes
INSERT OR IGNORE INTO classes (id, campus_id, name, grade_level, code) VALUES
('class-1', 'campus-1', 'Grade 9', 9, 'G9'),
('class-2', 'campus-1', 'Grade 10', 10, 'G10'),
('class-3', 'campus-1', 'Grade 11', 11, 'G11'),
('class-4', 'campus-1', 'Grade 12', 12, 'G12'),
('class-5', 'campus-2', 'Grade 9', 9, 'G9'),
('class-6', 'campus-2', 'Grade 10', 10, 'G10');

-- Insert sections
INSERT OR IGNORE INTO sections (id, class_id, name) VALUES
('section-1', 'class-1', 'A'),
('section-2', 'class-1', 'B'),
('section-3', 'class-1', 'C'),
('section-4', 'class-2', 'A'),
('section-5', 'class-2', 'B'),
('section-6', 'class-2', 'C');

-- ============================================
-- INSTANT NOTE GENERATOR TABLES
-- ============================================

-- ============================================
-- UPLOADED FILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS uploaded_files (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- File Information
    original_filename TEXT NOT NULL,
    stored_filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    file_type TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    
    -- Validation Results
    is_valid INTEGER DEFAULT 0,
    validation_reason TEXT,
    content_type TEXT,
    subject TEXT,
    confidence_score INTEGER DEFAULT 0,
    
    -- Study Material Authenticity Score (Hidden Layer)
    educational_probability INTEGER DEFAULT 0,
    lecture_probability INTEGER DEFAULT 0,
    spam_probability INTEGER DEFAULT 0,
    nsfw_probability INTEGER DEFAULT 0,
    student_material_score INTEGER DEFAULT 0,
    
    -- Processing Status
    processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'validating', 'extracting', 'analyzing', 'generating', 'completed', 'failed', 'rejected')),
    error_message TEXT,
    
    -- Timestamps
    uploaded_at TEXT DEFAULT (datetime('now')),
    processed_at TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- EXTRACTED CONTENT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS extracted_content (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    
    -- Raw Content
    raw_text TEXT,
    tables TEXT,
    headings TEXT,
    
    -- Structured Content
    page_count INTEGER DEFAULT 0,
    word_count INTEGER DEFAULT 0,
    
    -- Content Analysis
    main_topics TEXT,
    key_concepts TEXT,
    
    -- Timestamps
    extracted_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- LECTURE INTELLIGENCE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS lecture_intelligence (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL REFERENCES uploaded_files(id) ON DELETE UNIQUE,
    
    -- Classification Results
    subject TEXT NOT NULL,
    topic TEXT,
    chapter TEXT,
    difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced', 'expert')),
    academic_level TEXT CHECK (academic_level IN ('elementary', 'middle', 'high_school', 'undergraduate', 'graduate', 'professional')),
    
    -- Confidence Scores
    subject_confidence INTEGER DEFAULT 0,
    topic_confidence INTEGER DEFAULT 0,
    overall_confidence INTEGER DEFAULT 0,
    
    -- Timestamps
    analyzed_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- QUESTION DETECTION TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS question_detection (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL REFERENCES uploaded_files(id) ON DELETE UNIQUE,
    
    -- Question Counts
    total_questions INTEGER DEFAULT 0,
    mcq_count INTEGER DEFAULT 0,
    short_question_count INTEGER DEFAULT 0,
    long_question_count INTEGER DEFAULT 0,
    past_paper_count INTEGER DEFAULT 0,
    assignment_count INTEGER DEFAULT 0,
    exam_question_count INTEGER DEFAULT 0,
    practice_question_count INTEGER DEFAULT 0,
    
    -- Question Types Detected
    question_types TEXT,
    
    -- Page Control
    show_page_selector INTEGER DEFAULT 0,
    
    -- Timestamps
    detected_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- GENERATED NOTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS generated_notes (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Note Generation Mode
    note_mode TEXT NOT NULL CHECK (note_mode IN ('summary', 'exam', 'revision', 'detailed', 'crash')),
    
    -- Page Selection
    page_count INTEGER DEFAULT 0,
    
    -- Generated Content
    title TEXT,
    summary TEXT,
    content TEXT NOT NULL,
    html_content TEXT,
    
    -- Visual Learning Elements
    flowcharts TEXT,
    mind_maps TEXT,
    tables TEXT,
    comparison_charts TEXT,
    timelines TEXT,
    process_diagrams TEXT,
    
    -- Learning Enhancements
    important_concepts TEXT,
    likely_exam_questions TEXT,
    revision_points TEXT,
    common_mistakes TEXT,
    memory_tricks TEXT,
    
    -- Quality Metrics
    quality_score INTEGER DEFAULT 0,
    coverage_score INTEGER DEFAULT 0,
    accuracy_score INTEGER DEFAULT 0,
    readability_score INTEGER DEFAULT 0,
    exam_readiness_score INTEGER DEFAULT 0,
    visual_quality_score INTEGER DEFAULT 0,
    compression_efficiency_score INTEGER DEFAULT 0,
    
    -- Regeneration
    regeneration_count INTEGER DEFAULT 0,
    regeneration_reason TEXT,
    
    -- Processing Time
    generation_time_ms INTEGER DEFAULT 0,
    
    -- Status
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
    
    -- Timestamps
    generated_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- KNOWLEDGE GRAPH TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS knowledge_graph (
    id TEXT PRIMARY KEY,
    file_id TEXT NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    
    -- Graph Data (JSON)
    nodes TEXT,
    edges TEXT,
    concepts TEXT,
    relationships TEXT,
    
    -- Semantic Map
    semantic_map TEXT,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- EXPORT HISTORY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS export_history (
    id TEXT PRIMARY KEY,
    note_id TEXT NOT NULL REFERENCES generated_notes(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Export Details
    export_type TEXT NOT NULL CHECK (export_type IN ('pdf', 'copy', 'json')),
    file_path TEXT,
    
    -- Export Metadata
    file_size INTEGER DEFAULT 0,
    export_time_ms INTEGER DEFAULT 0,
    
    -- Timestamps
    exported_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- USAGE ANALYTICS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS note_generator_analytics (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_id TEXT REFERENCES uploaded_files(id) ON DELETE SET NULL,
    
    -- Analytics Data
    action TEXT NOT NULL,
    file_type TEXT,
    subject TEXT,
    note_mode TEXT,
    
    -- Performance Metrics
    processing_time_ms INTEGER DEFAULT 0,
    quality_score INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- INDEXES FOR NOTE GENERATOR
-- ============================================

-- Uploaded files indexes
CREATE INDEX IF NOT EXISTS idx_uploaded_files_user_id ON uploaded_files(user_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_processing_status ON uploaded_files(processing_status);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_content_type ON uploaded_files(content_type);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_uploaded_at ON uploaded_files(uploaded_at);

-- Extracted content indexes
CREATE INDEX IF NOT EXISTS idx_extracted_content_file_id ON extracted_content(file_id);

-- Lecture intelligence indexes
CREATE INDEX IF NOT EXISTS idx_lecture_intelligence_file_id ON lecture_intelligence(file_id);
CREATE INDEX IF NOT EXISTS idx_lecture_intelligence_subject ON lecture_intelligence(subject);

-- Question detection indexes
CREATE INDEX IF NOT EXISTS idx_question_detection_file_id ON question_detection(file_id);

-- Generated notes indexes
CREATE INDEX IF NOT EXISTS idx_generated_notes_file_id ON generated_notes(file_id);
CREATE INDEX IF NOT EXISTS idx_generated_notes_user_id ON generated_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_generated_notes_note_mode ON generated_notes(note_mode);
CREATE INDEX IF NOT EXISTS idx_generated_notes_quality_score ON generated_notes(quality_score);
CREATE INDEX IF NOT EXISTS idx_generated_notes_created_at ON generated_notes(created_at);

-- Knowledge graph indexes
CREATE INDEX IF NOT EXISTS idx_knowledge_graph_file_id ON knowledge_graph(file_id);

-- Export history indexes
CREATE INDEX IF NOT EXISTS idx_export_history_note_id ON export_history(note_id);
CREATE INDEX IF NOT EXISTS idx_export_history_user_id ON export_history(user_id);

-- Analytics indexes
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON note_generator_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_action ON note_generator_analytics(action);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON note_generator_analytics(created_at);

-- ============================================
-- AI SPEAKING PRACTICE TABLES
-- ============================================

-- ============================================
-- SPEAKING SUBJECTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS speaking_subjects (
    id TEXT PRIMARY KEY,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    description TEXT,
    practice_goals TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- READING CONTENT TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS reading_content (
    id TEXT PRIMARY KEY,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    mode TEXT NOT NULL CHECK (mode IN ('basic', 'intermediate', 'advanced')),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    topic TEXT,
    word_count INTEGER DEFAULT 0,
    estimated_reading_time INTEGER DEFAULT 0,
    generated_by TEXT CHECK (generated_by IN ('openai', 'mock')),
    usage_count INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- PRACTICE SESSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS practice_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    mode TEXT NOT NULL CHECK (mode IN ('basic', 'intermediate', 'advanced')),
    
    -- Session Progress
    total_pages INTEGER DEFAULT 1,
    current_page INTEGER DEFAULT 1,
    duration_seconds INTEGER DEFAULT 0,
    
    -- Session Status
    status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
    
    -- Scores
    overall_score INTEGER,
    
    -- Timestamps
    started_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT,
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- SPEECH RESULTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS speech_results (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Audio Information
    audio_file_path TEXT,
    audio_duration_seconds INTEGER,
    audio_file_size INTEGER,
    
    -- Transcription
    transcription TEXT,
    
    -- Pronunciation Analysis
    pronunciation_score INTEGER,
    mispronounced_words TEXT,
    accent_clarity INTEGER,
    
    -- Fluency Analysis
    fluency_score INTEGER,
    speaking_speed INTEGER,
    pause_count INTEGER,
    hesitation_count INTEGER,
    
    -- Confidence Analysis
    confidence_score INTEGER,
    voice_stability INTEGER,
    volume_level INTEGER,
    
    -- Grammar Analysis
    grammar_score INTEGER,
    grammar_mistakes TEXT,
    sentence_accuracy INTEGER,
    
    -- Speaking Style
    naturalness_score INTEGER,
    expression_score INTEGER,
    tone_analysis TEXT,
    
    -- AI Feedback
    ai_feedback TEXT,
    practice_recommendations TEXT,
    
    -- Timestamps
    analyzed_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- USER LEARNING HISTORY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS user_learning_history (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Current Level
    current_difficulty TEXT DEFAULT 'beginner' CHECK (current_difficulty IN ('beginner', 'intermediate', 'advanced')),
    current_mode TEXT DEFAULT 'basic' CHECK (current_mode IN ('basic', 'intermediate', 'advanced')),
    
    -- Performance Metrics
    total_sessions INTEGER DEFAULT 0,
    average_score INTEGER DEFAULT 0,
    best_score INTEGER DEFAULT 0,
    
    -- Progress Tracking
    sessions_completed INTEGER DEFAULT 0,
    total_practice_minutes INTEGER DEFAULT 0,
    
    -- Learning Stats
    words_practiced INTEGER DEFAULT 0,
    mistakes_corrected INTEGER DEFAULT 0,
    
    -- Timestamps
    last_practice_at TEXT,
    updated_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now')),
    
    UNIQUE(user_id)
);

-- ============================================
-- SPEAKING PRACTICE ANALYTICS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS speaking_practice_analytics (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id TEXT REFERENCES practice_sessions(id) ON DELETE SET NULL,
    
    -- Analytics Data
    action TEXT NOT NULL,
    language TEXT,
    difficulty TEXT,
    
    -- Performance Metrics
    processing_time_ms INTEGER DEFAULT 0,
    score INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- INDEXES FOR SPEAKING PRACTICE
-- ============================================

-- Speaking subjects indexes
CREATE INDEX IF NOT EXISTS idx_speaking_subjects_language ON speaking_subjects(language);
CREATE INDEX IF NOT EXISTS idx_speaking_subjects_difficulty ON speaking_subjects(difficulty);

-- Reading content indexes
CREATE INDEX IF NOT EXISTS idx_reading_content_language_difficulty ON reading_content(language, difficulty);
CREATE INDEX IF NOT EXISTS idx_reading_content_mode ON reading_content(mode);
CREATE INDEX IF NOT EXISTS idx_reading_content_topic ON reading_content(topic);

-- Practice sessions indexes
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_language ON practice_sessions(language);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_status ON practice_sessions(status);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_started_at ON practice_sessions(started_at);

-- Speech results indexes
CREATE INDEX IF NOT EXISTS idx_speech_results_session_id ON speech_results(session_id);
CREATE INDEX IF NOT EXISTS idx_speech_results_user_id ON speech_results(user_id);

-- User learning history indexes
CREATE INDEX IF NOT EXISTS idx_user_learning_history_user_id ON user_learning_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_learning_history_current_difficulty ON user_learning_history(current_difficulty);

-- Speaking practice analytics indexes
CREATE INDEX IF NOT EXISTS idx_speaking_analytics_user_id ON speaking_practice_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_speaking_analytics_action ON speaking_practice_analytics(action);
CREATE INDEX IF NOT EXISTS idx_speaking_analytics_created_at ON speaking_practice_analytics(created_at);

-- ============================================
-- SAMPLE DATA FOR SPEAKING PRACTICE
-- ============================================

-- Insert speaking subjects
INSERT OR IGNORE INTO speaking_subjects (id, language, difficulty, description, practice_goals) VALUES
('subject-1', 'English', 'beginner', 'Basic English speaking practice for beginners', 'Build confidence with simple vocabulary and daily life topics'),
('subject-2', 'English', 'intermediate', 'Intermediate English speaking practice', 'Improve fluency with conversation-style content'),
('subject-3', 'English', 'advanced', 'Advanced English speaking practice', 'Master professional communication with complex topics'),
('subject-4', 'Hindi', 'beginner', 'Basic Hindi speaking practice for beginners', 'Build confidence with simple vocabulary and daily life topics'),
('subject-5', 'Hindi', 'intermediate', 'Intermediate Hindi speaking practice', 'Improve fluency with conversation-style content'),
('subject-6', 'Spanish', 'beginner', 'Basic Spanish speaking practice for beginners', 'Build confidence with simple vocabulary and daily life topics'),
('subject-7', 'Urdu', 'beginner', 'Basic Urdu speaking practice for beginners', 'Build confidence with simple vocabulary and daily life topics');
