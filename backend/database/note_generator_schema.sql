-- ============================================
-- VIBELEARN-AI INSTANT NOTE GENERATOR SCHEMA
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
-- INDEXES FOR PERFORMANCE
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
