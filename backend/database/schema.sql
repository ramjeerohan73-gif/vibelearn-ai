-- ============================================
-- VIBELEARN-AI DATABASE SCHEMA
-- Role-Based Authentication & Authorization System
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CAMPUSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS campuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Pakistan',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CLASSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL, -- e.g., "Grade 9", "Grade 10"
    grade_level INTEGER NOT NULL, -- e.g., 9, 10, 11, 12
    code VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(campus_id, code)
);

-- ============================================
-- SECTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    name VARCHAR(10) NOT NULL, -- e.g., "A", "B", "C", "D"
    capacity INTEGER DEFAULT 40,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(class_id, name)
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid VARCHAR(255) UNIQUE,
    full_name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255), -- For backend auth (optional if using Firebase)
    phone VARCHAR(20),
    
    -- Role and Account Type
    role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
    account_type VARCHAR(20) NOT NULL CHECK (account_type IN ('premium', 'institution')),
    
    -- Campus/Class/Section Assignment
    campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
    class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
    section_id UUID REFERENCES sections(id) ON DELETE SET NULL,
    
    -- Account Status
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending')),
    
    -- Timestamps
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CHECK (
        (account_type = 'premium') OR 
        (account_type = 'institution' AND campus_id IS NOT NULL AND class_id IS NOT NULL AND section_id IS NOT NULL)
    )
);

-- ============================================
-- TEACHER-CLASS ASSIGNMENTS TABLE
-- ============================================
-- Allows teachers to be assigned to multiple classes/sections
CREATE TABLE IF NOT EXISTS teacher_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    section_id UUID REFERENCES sections(id) ON DELETE SET NULL,
    is_primary BOOLEAN DEFAULT false,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(teacher_id, class_id, section_id)
);

-- ============================================
-- STUDENT-ENROLLMENT TABLE
-- ============================================
-- Tracks student enrollment history
CREATE TABLE IF NOT EXISTS student_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    enrollment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_active BOOLEAN DEFAULT true,
    withdrawal_date DATE,
    UNIQUE(student_id, class_id, section_id, is_active)
);

-- ============================================
-- SESSIONS TABLE
-- ============================================
-- For session management
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================
-- For security auditing
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_account_type ON users(account_type);
CREATE INDEX idx_users_campus_class_section ON users(campus_id, class_id, section_id);
CREATE INDEX idx_users_status ON users(status);

-- Teacher assignments indexes
CREATE INDEX idx_teacher_assignments_teacher_id ON teacher_assignments(teacher_id);
CREATE INDEX idx_teacher_assignments_class_section ON teacher_assignments(class_id, section_id);

-- Student enrollments indexes
CREATE INDEX idx_student_enrollments_student_id ON student_enrollments(student_id);
CREATE INDEX idx_student_enrollments_class_section ON student_enrollments(class_id, section_id);
CREATE INDEX idx_student_enrollments_active ON student_enrollments(is_active);

-- Sessions indexes
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- Audit logs indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_campuses_updated_at BEFORE UPDATE ON campuses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON classes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sections_updated_at BEFORE UPDATE ON sections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View for teacher's assigned students
CREATE OR REPLACE VIEW teacher_assigned_students AS
SELECT 
    ta.teacher_id,
    u.id AS student_id,
    u.full_name AS student_name,
    u.email AS student_email,
    c.name AS class_name,
    s.name AS section_name,
    camp.name AS campus_name,
    camp.id AS campus_id,
    c.id AS class_id,
    s.id AS section_id
FROM teacher_assignments ta
JOIN users u ON u.role = 'student' AND u.status = 'active'
JOIN student_enrollments se ON se.student_id = u.id AND se.is_active = true
JOIN classes c ON se.class_id = c.id
JOIN sections s ON se.section_id = s.id
JOIN campuses camp ON se.campus_id = camp.id
WHERE ta.class_id = c.id 
    AND (ta.section_id IS NULL OR ta.section_id = s.id);

-- View for student's class information
CREATE OR REPLACE VIEW student_class_info AS
SELECT 
    u.id AS student_id,
    u.full_name,
    u.email,
    u.role,
    u.account_type,
    camp.name AS campus_name,
    camp.id AS campus_id,
    c.name AS class_name,
    c.id AS class_id,
    c.grade_level,
    s.name AS section_name,
    s.id AS section_id,
    u.status
FROM users u
LEFT JOIN student_enrollments se ON u.id = se.student_id AND se.is_active = true
LEFT JOIN campuses camp ON se.campus_id = camp.id
LEFT JOIN classes c ON se.class_id = c.id
LEFT JOIN sections s ON se.section_id = s.id
WHERE u.role = 'student';

-- ============================================
-- SAMPLE DATA (FOR TESTING)
-- ============================================

-- Insert campuses
INSERT INTO campuses (name, code, city) VALUES
('Main Campus', 'MAIN', 'Karachi'),
('North Campus', 'NORTH', 'Lahore'),
('South Campus', 'SOUTH', 'Islamabad')
ON CONFLICT (code) DO NOTHING;

-- Insert classes
INSERT INTO classes (campus_id, name, grade_level, code) VALUES
((SELECT id FROM campuses WHERE code = 'MAIN'), 'Grade 9', 9, 'G9'),
((SELECT id FROM campuses WHERE code = 'MAIN'), 'Grade 10', 10, 'G10'),
((SELECT id FROM campuses WHERE code = 'MAIN'), 'Grade 11', 11, 'G11'),
((SELECT id FROM campuses WHERE code = 'MAIN'), 'Grade 12', 12, 'G12'),
((SELECT id FROM campuses WHERE code = 'NORTH'), 'Grade 9', 9, 'G9'),
((SELECT id FROM campuses WHERE code = 'NORTH'), 'Grade 10', 10, 'G10')
ON CONFLICT (campus_id, code) DO NOTHING;

-- Insert sections
INSERT INTO sections (class_id, name) VALUES
((SELECT id FROM classes WHERE code = 'G9' LIMIT 1), 'A'),
((SELECT id FROM classes WHERE code = 'G9' LIMIT 1), 'B'),
((SELECT id FROM classes WHERE code = 'G9' LIMIT 1), 'C'),
((SELECT id FROM classes WHERE code = 'G10' LIMIT 1), 'A'),
((SELECT id FROM classes WHERE code = 'G10' LIMIT 1), 'B'),
((SELECT id FROM classes WHERE code = 'G10' LIMIT 1), 'C')
ON CONFLICT (class_id, name) DO NOTHING;
