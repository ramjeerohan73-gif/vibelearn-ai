-- ============================================
-- VIBELEARN-AI SPEAKING PRACTICE DATABASE SCHEMA V2
-- Premium AI Speaking Coach Platform
-- ============================================

-- ============================================
-- USER SPEAKING PROFILES TABLE
-- Adaptive learning engine - tracks user progress and level
-- ============================================
CREATE TABLE IF NOT EXISTS user_speaking_profiles (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    
    -- Current learning state
    language TEXT NOT NULL DEFAULT 'English',
    current_level TEXT NOT NULL DEFAULT 'beginner' CHECK (current_level IN ('beginner', 'intermediate', 'advanced')),
    
    -- Performance metrics
    total_sessions INTEGER DEFAULT 0,
    average_score REAL DEFAULT 0,
    best_score REAL DEFAULT 0,
    
    -- Practice statistics
    total_practice_minutes INTEGER DEFAULT 0,
    total_words_practiced INTEGER DEFAULT 0,
    mistakes_corrected INTEGER DEFAULT 0,
    
    -- Timestamps
    last_session_date TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- SPEAKING SESSIONS TABLE
-- Practice session tracking
-- ============================================
CREATE TABLE IF NOT EXISTS speaking_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    profile_id TEXT NOT NULL REFERENCES user_speaking_profiles(id) ON DELETE CASCADE,
    
    -- Session configuration
    language TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    
    -- Multi-page book system
    total_pages INTEGER DEFAULT 1,
    current_page INTEGER DEFAULT 1,
    pages_completed INTEGER DEFAULT 0,
    
    -- Session metadata
    duration_seconds INTEGER DEFAULT 0,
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
-- SPEAKING RESULTS TABLE
-- Detailed speech analysis results
-- ============================================
CREATE TABLE IF NOT EXISTS speaking_results (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES speaking_sessions(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Audio file info
    audio_file_path TEXT NOT NULL,
    audio_file_size INTEGER,
    audio_duration_seconds REAL,
    
    -- Transcription
    transcription TEXT,
    
    -- Pronunciation Analysis
    pronunciation_score REAL,
    pronunciation_problems TEXT, -- JSON array of {word, issue}
    mispronounced_words TEXT, -- JSON array
    
    -- Fluency Analysis
    fluency_score REAL,
    speaking_speed REAL, -- words per minute
    pause_count INTEGER,
    hesitation_count INTEGER,
    sentence_flow REAL,
    
    -- Confidence Analysis
    confidence_score REAL,
    voice_stability REAL,
    volume_level REAL,
    
    -- Grammar Analysis
    grammar_score REAL,
    grammar_mistakes TEXT, -- JSON array
    sentence_accuracy REAL,
    
    -- Speaking Style
    naturalness_score REAL,
    expression_score REAL,
    tone_analysis TEXT, -- JSON object {tone, emotion}
    
    -- Vocabulary Analysis
    vocabulary_score REAL,
    vocabulary_diversity REAL,
    advanced_words_used TEXT, -- JSON array
    
    -- Overall Assessment
    overall_score REAL,
    
    -- AI Feedback
    ai_feedback TEXT,
    practice_recommendations TEXT,
    
    -- Timestamps
    analyzed_at TEXT DEFAULT (datetime('now')),
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- PRONUNCIATION ERRORS TABLE
-- Track common pronunciation mistakes for targeted practice
-- ============================================
CREATE TABLE IF NOT EXISTS pronunciation_errors (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    word TEXT NOT NULL,
    
    -- Error details
    issue TEXT NOT NULL,
    language TEXT NOT NULL,
    
    -- Tracking
    occurrence_count INTEGER DEFAULT 1,
    first_seen_at TEXT DEFAULT (datetime('now')),
    last_seen_at TEXT DEFAULT (datetime('now')),
    is_corrected INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    UNIQUE(user_id, word, language)
);

-- ============================================
-- GENERATED READINGS TABLE
-- AI-generated reading content with caching
-- ============================================
CREATE TABLE IF NOT EXISTS generated_readings (
    id TEXT PRIMARY KEY,
    
    -- Content metadata
    language TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    
    -- Content details
    title TEXT NOT NULL,
    topic TEXT NOT NULL,
    content TEXT NOT NULL,
    
    -- Content metrics
    word_count INTEGER,
    sentence_count INTEGER,
    estimated_reading_time INTEGER, -- in seconds
    
    -- Page information
    page_number INTEGER DEFAULT 1,
    total_pages INTEGER DEFAULT 1,
    
    -- Generation metadata
    generated_by TEXT NOT NULL, -- 'openai', 'mock'
    usage_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- USER PROGRESS TABLE
-- Detailed progress tracking and goals
-- ============================================
CREATE TABLE IF NOT EXISTS user_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    profile_id TEXT NOT NULL REFERENCES user_speaking_profiles(id) ON DELETE CASCADE,
    
    -- Current goals
    daily_goal_minutes INTEGER DEFAULT 15,
    weekly_goal_sessions INTEGER DEFAULT 5,
    current_streak INTEGER DEFAULT 0,
    
    -- Progress metrics
    today_minutes INTEGER DEFAULT 0,
    week_sessions INTEGER DEFAULT 0,
    month_sessions INTEGER DEFAULT 0,
    
    -- Achievements
    total_achievements INTEGER DEFAULT 0,
    unlocked_achievements TEXT, -- JSON array
    
    -- Next session recommendations
    next_session_focus TEXT,
    next_session_level TEXT,
    
    -- Timestamps
    last_practice_date TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- PAGE PROGRESS TABLE
-- Track progress through multi-page reading sessions
-- ============================================
CREATE TABLE IF NOT EXISTS page_progress (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES speaking_sessions(id) ON DELETE CASCADE,
    reading_id TEXT NOT NULL REFERENCES generated_readings(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Page information
    page_number INTEGER NOT NULL,
    
    -- Completion status
    is_completed INTEGER DEFAULT 0,
    audio_file_path TEXT,
    duration_seconds INTEGER,
    
    -- Timestamps
    started_at TEXT DEFAULT (datetime('now')),
    completed_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- User speaking profiles indexes
CREATE INDEX IF NOT EXISTS idx_user_speaking_profiles_user_id ON user_speaking_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_speaking_profiles_level ON user_speaking_profiles(current_level);
CREATE INDEX IF NOT EXISTS idx_user_speaking_profiles_language ON user_speaking_profiles(language);

-- Speaking sessions indexes
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_user_id ON speaking_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_profile_id ON speaking_sessions(profile_id);
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_status ON speaking_sessions(status);
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_language ON speaking_sessions(language);
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_level ON speaking_sessions(level);
CREATE INDEX IF NOT EXISTS idx_speaking_sessions_started_at ON speaking_sessions(started_at);

-- Speaking results indexes
CREATE INDEX IF NOT EXISTS idx_speaking_results_session_id ON speaking_results(session_id);
CREATE INDEX IF NOT EXISTS idx_speaking_results_user_id ON speaking_results(user_id);
CREATE INDEX IF NOT EXISTS idx_speaking_results_analyzed_at ON speaking_results(analyzed_at);
CREATE INDEX IF NOT EXISTS idx_speaking_results_overall_score ON speaking_results(overall_score);

-- Pronunciation errors indexes
CREATE INDEX IF NOT EXISTS idx_pronunciation_errors_user_id ON pronunciation_errors(user_id);
CREATE INDEX IF NOT EXISTS idx_pronunciation_errors_language ON pronunciation_errors(language);
CREATE INDEX IF NOT EXISTS idx_pronunciation_errors_word ON pronunciation_errors(word);
CREATE INDEX IF NOT EXISTS idx_pronunciation_errors_is_corrected ON pronunciation_errors(is_corrected);

-- Generated readings indexes
CREATE INDEX IF NOT EXISTS idx_generated_readings_language ON generated_readings(language);
CREATE INDEX IF NOT EXISTS idx_generated_readings_level ON generated_readings(level);
CREATE INDEX IF NOT EXISTS idx_generated_readings_topic ON generated_readings(topic);
CREATE INDEX IF NOT EXISTS idx_generated_readings_usage_count ON generated_readings(usage_count);

-- User progress indexes
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_profile_id ON user_progress(profile_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_current_streak ON user_progress(current_streak);

-- Page progress indexes
CREATE INDEX IF NOT EXISTS idx_page_progress_session_id ON page_progress(session_id);
CREATE INDEX IF NOT EXISTS idx_page_progress_reading_id ON page_progress(reading_id);
CREATE INDEX IF NOT EXISTS idx_page_progress_user_id ON page_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_page_progress_page_number ON page_progress(page_number);

-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- Insert sample generated readings for different levels
INSERT OR IGNORE INTO generated_readings (id, language, level, title, topic, content, word_count, sentence_count, estimated_reading_time, generated_by) VALUES
('reading-1', 'English', 'beginner', 'Daily Morning Routine', 'daily life', 
'I wake up early every morning. The sun shines through my window. I brush my teeth and wash my face. Breakfast is the most important meal of the day. I eat cereal with milk and drink orange juice. Then I get dressed for school. My backpack is ready with all my books. I say goodbye to my family and leave the house. The walk to school is pleasant. I meet my friends along the way. We talk about our day ahead. School starts at eight o''clock. I learn many new things every day. My favorite subject is English. Reading books helps me improve. Writing is also very important. I practice speaking with my classmates. The teacher helps us learn better. After school, I go home. I do my homework before dinner. Dinner time is with my family. We share stories about our day. Then I prepare for bed. I read a book before sleeping. Good sleep is important for health. I feel ready for tomorrow.',
40, 20, 120, 'mock'),

('reading-2', 'English', 'intermediate', 'The Benefits of Regular Exercise', 'health',
'Regular exercise is essential for maintaining good health and overall well-being. Physical activity helps control weight and combats health conditions and diseases. Exercise improves mood and boosts energy levels significantly. It also promotes better sleep quality at night. Many people find that exercise is fun and social. You can join a sports team or go to the gym with friends. Setting realistic exercise goals is important for success. Starting with small steps makes it easier to build habits. Walking is a great form of low-impact exercise. Swimming works all the major muscle groups effectively. Cycling is excellent for cardiovascular health. Strength training builds muscle and increases metabolism. Flexibility exercises like yoga improve range of motion. Consistency is more important than intensity when beginning. Finding activities you enjoy makes exercise sustainable. Listening to music can make workouts more enjoyable. Tracking your progress helps maintain motivation. Remember to stay hydrated during exercise. Proper nutrition supports your fitness goals. Rest and recovery are equally important. Consult a doctor before starting new exercise programs. Your body will thank you for staying active.',
55, 18, 150, 'mock'),

('reading-3', 'English', 'advanced', 'The Impact of Artificial Intelligence on Modern Society', 'technology',
'Artificial intelligence has fundamentally transformed the way we live, work, and interact with technology. Machine learning algorithms power everything from recommendation systems to autonomous vehicles. Natural language processing enables computers to understand and generate human language with remarkable accuracy. Computer vision allows machines to interpret and analyze visual information from the world around us. These technologies are revolutionizing industries including healthcare, finance, transportation, and entertainment. In healthcare, AI assists doctors in diagnosing diseases and developing personalized treatment plans. Financial institutions use AI for fraud detection and algorithmic trading. Self-driving cars promise to reduce accidents and improve traffic efficiency. However, the rapid advancement of AI raises important ethical considerations. Questions about privacy, bias, and job displacement require careful thought and regulation. Ensuring AI systems are transparent and accountable is crucial for public trust. The future of AI holds both tremendous promise and significant challenges. Collaboration between technologists, policymakers, and society is essential. We must harness AI''s potential while mitigating its risks. Education systems need to adapt to prepare future generations. Lifelong learning will become increasingly important in an AI-driven world. The relationship between humans and machines will continue to evolve. Ultimately, AI should augment human capabilities rather than replace them.',
85, 28, 200, 'mock'),

('reading-4', 'Hindi', 'beginner', 'मेरा परिवार', 'family',
'मेरे परिवार में चार सदस्य हैं। मेरे पिताजी एक डॉक्टर हैं। मेरी मां एक शिक्षक हैं। मेरी एक बहन है जो स्कूल में पढ़ती है। हम सभी मिलकर खुश रहते हैं। हमारा घर बहुत सुंदर है। मैं अपने परिवार से बहुत प्यार करता हूं।',
35, 7, 60, 'mock'),

('reading-5', 'Spanish', 'beginner', 'Mi Familia', 'family',
'Mi familia es grande y amorosa. Tengo cuatro hermanos y dos padres. Vivimos en una casa bonita cerca del parque. Mi madre cocina comida deliciosa todos los días. Mi padre trabaja en una oficina importante. Mis hermanos van a la misma escuela que yo. Nos gusta jugar fútbol juntos los fines de semana. La abuela vive con nosotros también. Ella cuenta historias interesantes por las noches. Celebramos todos los cumpleaños juntos.',
45, 10, 90, 'mock');
