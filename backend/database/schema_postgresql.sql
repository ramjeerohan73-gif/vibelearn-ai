-- PostgreSQL Schema for VibeLearn AI Note Generator
-- Production-ready schema with indexes, foreign keys, and constraints

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on users.email for faster lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Uploaded Files Table
CREATE TABLE IF NOT EXISTS uploaded_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100),
    processing_status VARCHAR(50) DEFAULT 'pending' CHECK (processing_status IN ('pending', 'validating', 'extracting', 'analyzing', 'generating', 'completed', 'failed', 'rejected')),
    is_valid BOOLEAN DEFAULT 0,
    validation_reason TEXT,
    error_message TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for uploaded_files
CREATE INDEX idx_uploaded_files_user_id ON uploaded_files(user_id);
CREATE INDEX idx_uploaded_files_processing_status ON uploaded_files(processing_status);
CREATE INDEX idx_uploaded_files_uploaded_at ON uploaded_files(uploaded_at);
CREATE INDEX idx_uploaded_files_user_status ON uploaded_files(user_id, processing_status);

-- Extracted Content Table
CREATE TABLE IF NOT EXISTS extracted_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    raw_text TEXT NOT NULL,
    word_count INTEGER DEFAULT 0,
    page_count INTEGER DEFAULT 0,
    headings JSONB,
    tables JSONB,
    extracted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(file_id)
);

-- Indexes for extracted_content
CREATE INDEX idx_extracted_content_file_id ON extracted_content(file_id);
CREATE INDEX idx_extracted_content_word_count ON extracted_content(word_count);

-- Lecture Intelligence Table
CREATE TABLE IF NOT EXISTS lecture_intelligence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    content_type VARCHAR(50),
    subject VARCHAR(100),
    topic VARCHAR(255),
    chapter VARCHAR(255),
    difficulty VARCHAR(50),
    academic_level VARCHAR(50),
    subject_confidence DECIMAL(5,2),
    topic_confidence DECIMAL(5,2),
    overall_confidence DECIMAL(5,2),
    analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(file_id)
);

-- Indexes for lecture_intelligence
CREATE INDEX idx_lecture_intelligence_file_id ON lecture_intelligence(file_id);
CREATE INDEX idx_lecture_intelligence_subject ON lecture_intelligence(subject);
CREATE INDEX idx_lecture_intelligence_academic_level ON lecture_intelligence(academic_level);

-- Question Detection Table
CREATE TABLE IF NOT EXISTS question_detection (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    total_questions INTEGER DEFAULT 0,
    mcq_count INTEGER DEFAULT 0,
    short_question_count INTEGER DEFAULT 0,
    long_question_count INTEGER DEFAULT 0,
    past_paper_count INTEGER DEFAULT 0,
    assignment_count INTEGER DEFAULT 0,
    exam_question_count INTEGER DEFAULT 0,
    practice_question_count INTEGER DEFAULT 0,
    show_page_selector BOOLEAN DEFAULT 0,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(file_id)
);

-- Indexes for question_detection
CREATE INDEX idx_question_detection_file_id ON question_detection(file_id);
CREATE INDEX idx_question_detection_total_questions ON question_detection(total_questions);

-- Knowledge Graph Table
CREATE TABLE IF NOT EXISTS knowledge_graph (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    concepts JSONB NOT NULL,
    relationships JSONB NOT NULL,
    definitions JSONB,
    formulas JSONB,
    examples JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(file_id)
);

-- Indexes for knowledge_graph
CREATE INDEX idx_knowledge_graph_file_id ON knowledge_graph(file_id);

-- Generated Notes Table
CREATE TABLE IF NOT EXISTS generated_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    note_mode VARCHAR(50) NOT NULL CHECK (note_mode IN ('summary', 'exam', 'revision', 'detailed', 'crash')),
    page_count INTEGER DEFAULT 0,
    title VARCHAR(500),
    summary TEXT,
    content TEXT,
    html_content TEXT,
    flowcharts JSONB,
    mind_maps JSONB,
    tables JSONB,
    comparison_charts JSONB,
    timelines JSONB,
    process_diagrams JSONB,
    important_concepts JSONB,
    likely_exam_questions JSONB,
    revision_points JSONB,
    common_mistakes JSONB,
    memory_tricks JSONB,
    quality_score INTEGER CHECK (quality_score >= 0 AND quality_score <= 100),
    coverage_score INTEGER CHECK (coverage_score >= 0 AND coverage_score <= 100),
    accuracy_score INTEGER CHECK (accuracy_score >= 0 AND accuracy_score <= 100),
    readability_score INTEGER CHECK (readability_score >= 0 AND readability_score <= 100),
    exam_readiness_score INTEGER CHECK (exam_readiness_score >= 0 AND exam_readiness_score <= 100),
    visual_quality_score INTEGER CHECK (visual_quality_score >= 0 AND visual_quality_score <= 100),
    compression_efficiency_score INTEGER CHECK (compression_efficiency_score >= 0 AND compression_efficiency_score <= 100),
    regeneration_count INTEGER DEFAULT 0,
    generation_time_ms INTEGER,
    status VARCHAR(50) DEFAULT 'completed' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for generated_notes
CREATE INDEX idx_generated_notes_file_id ON generated_notes(file_id);
CREATE INDEX idx_generated_notes_user_id ON generated_notes(user_id);
CREATE INDEX idx_generated_notes_note_mode ON generated_notes(note_mode);
CREATE INDEX idx_generated_notes_quality_score ON generated_notes(quality_score);
CREATE INDEX idx_generated_notes_user_file ON generated_notes(user_id, file_id);
CREATE INDEX idx_generated_notes_generated_at ON generated_notes(generated_at);

-- Export History Table
CREATE TABLE IF NOT EXISTS export_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    note_id UUID NOT NULL REFERENCES generated_notes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    export_type VARCHAR(50) DEFAULT 'pdf' CHECK (export_type IN ('pdf', 'docx', 'txt', 'html')),
    file_path VARCHAR(500),
    file_size BIGINT,
    export_time_ms INTEGER,
    exported_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for export_history
CREATE INDEX idx_export_history_note_id ON export_history(note_id);
CREATE INDEX idx_export_history_user_id ON export_history(user_id);
CREATE INDEX idx_export_history_exported_at ON export_history(exported_at);

-- Note Generator Analytics Table
CREATE TABLE IF NOT EXISTS note_generator_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    file_id UUID REFERENCES uploaded_files(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for analytics
CREATE INDEX idx_analytics_user_id ON note_generator_analytics(user_id);
CREATE INDEX idx_analytics_file_id ON note_generator_analytics(file_id);
CREATE INDEX idx_analytics_action ON note_generator_analytics(action);
CREATE INDEX idx_analytics_created_at ON note_generator_analytics(created_at);

-- Trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_uploaded_files_updated_at BEFORE UPDATE ON uploaded_files
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_extracted_content_updated_at BEFORE UPDATE ON extracted_content
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lecture_intelligence_updated_at BEFORE UPDATE ON lecture_intelligence
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_question_detection_updated_at BEFORE UPDATE ON question_detection
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_graph_updated_at BEFORE UPDATE ON knowledge_graph
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_generated_notes_updated_at BEFORE UPDATE ON generated_notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
INSERT INTO users (email, password_hash, full_name, role) VALUES
('test@example.com', '$2a$10$X7OpkW.0jN5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j5j', 'Test User', 'student')
ON CONFLICT (email) DO NOTHING;

-- Comments for documentation
COMMENT ON TABLE users IS 'User accounts with authentication and role-based access';
COMMENT ON TABLE uploaded_files IS 'Uploaded files for note generation';
COMMENT ON TABLE extracted_content IS 'Extracted text and metadata from uploaded files';
COMMENT ON TABLE lecture_intelligence IS 'AI analysis of lecture content';
COMMENT ON TABLE question_detection IS 'Detected questions and their types';
COMMENT ON TABLE knowledge_graph IS 'Knowledge graph with concepts and relationships';
COMMENT ON TABLE generated_notes IS 'Generated study notes';
COMMENT ON TABLE export_history IS 'History of note exports';
COMMENT ON TABLE note_generator_analytics IS 'Analytics and usage tracking';
