# VibeLearn AI - Role-Based Authentication & Authorization System

Complete production-ready authentication and authorization system with role-based access control (RBAC), campus/class/section filtering, and support for both premium and institution users.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [User Types](#user-types)
- [Authentication Flow](#authentication-flow)
- [Authorization Rules](#authorization-rules)
- [Setup Instructions](#setup-instructions)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Security Features](#security-features)

## 🎯 Overview

This system provides:

- **Two-tier authentication**: Premium users (direct access) and Institution users (second verification)
- **Role-based access control**: Student, Teacher, Admin roles with granular permissions
- **Campus/Class/Section filtering**: Institution users are restricted to their assigned locations
- **Scalable architecture**: PostgreSQL backend with proper indexing for 100K+ users
- **Security**: JWT tokens, password hashing, audit logging, session management

## 🏗️ Architecture

### Backend (Node.js + Express + PostgreSQL)
- **Authentication**: JWT-based with bcrypt password hashing
- **Database**: PostgreSQL with optimized indexes
- **Middleware**: Role-based authorization, access control, validation
- **API**: RESTful endpoints for auth and user management

### Frontend (React + TypeScript)
- **Auth Flow**: Firebase Auth + Backend API integration
- **State Management**: React Context for auth state
- **Routing**: Role-based route protection
- **UI Components**: Institution verification page, auth screens

## 🗄️ Database Schema

### Core Tables

#### `users`
- User accounts with roles, account types, and campus/class/section assignments
- Supports both premium and institution users
- Password hashing with bcrypt

#### `campuses`
- Campus locations (Main Campus, North Campus, etc.)

#### `classes`
- Classes within campuses (Grade 9, Grade 10, etc.)

#### `sections`
- Sections within classes (A, B, C, D)

#### `teacher_assignments`
- Maps teachers to their assigned classes/sections

#### `student_enrollments`
- Tracks student enrollment history

#### `sessions`
- Session management for security

#### `audit_logs`
- Security audit trail

## 👥 User Types

### 1. Premium Users
- **Direct Access**: Email + Password → Dashboard
- **No Verification**: Skip campus/class/section verification
- **Full Access**: Can access all features based on role
- **Examples**: Individual subscribers, premium accounts

### 2. Institution Users
- **Two-Step Verification**:
  1. Email + Password + Role
  2. Campus + Class + Section verification
- **Restricted Access**: Limited to assigned campus/class/section
- **Examples**: School students, teachers

## 🔐 Authentication Flow

### Premium User Flow
```
1. User enters Email & Password
2. System checks database
3. If premium account → Direct login
4. Redirect to appropriate dashboard
   - Student → Student Dashboard
   - Teacher → Teacher Dashboard
```

### Institution User Flow
```
1. User selects role (Student/Teacher)
2. User enters Email & Password
3. System validates Email + Password + Role
4. If match → Redirect to verification page
5. User enters Campus + Class + Section
6. System validates against database
7. If match → Login successful
8. Redirect to appropriate dashboard
```

## 🛡️ Authorization Rules

### Student Access Rules
Students can ONLY access:
- ✅ Their own profile
- ✅ Their own progress
- ✅ Their own quizzes
- ✅ Their own activities
- ✅ Their own scores
- ✅ Their own achievements

Students CANNOT access:
- ❌ Other students' data
- ❌ Other classes' data
- ❌ Teacher management tools
- ❌ Administrative tools

### Teacher Access Rules
Teachers can ONLY view students assigned to their:
- ✅ Specific Campus
- ✅ Specific Class
- ✅ Specific Section

**Example**:
```
Teacher: teacher10a@school.com
Class: Grade 10
Section: A

Can view: Grade 10 Section A students
Cannot view: Grade 10 Section B/C, Grade 11, other sections
```

### Admin Access Rules
- ✅ Full system access
- ✅ Can view all users
- ✅ Can manage all data
- ✅ Can access administrative tools

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v14+)
- npm or yarn

### 1. Database Setup

```bash
# Create database
createdb vibelearn_ai

# Run schema
psql -d vibelearn_ai -f backend/database/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Start backend server
npm run dev
```

Backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
# Install dependencies
npm install

# Configure environment
# .env already configured with VITE_BACKEND_API_URL

# Start frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

### 4. Seed Test Data

```bash
# Run seed script
node scripts/seedDatabase.mjs
```

This creates test users:
- Premium Student: `premium@student.com` / `premium123`
- Premium Teacher: `premium@teacher.com` / `premium123`
- Institution Student (10A): `student10a1@school.com` / `student123`
- Institution Teacher (10A): `teacher10a@school.com` / `teacher123`
- Admin: `admin@vibelearn.com` / `admin123`

## 📡 API Endpoints

### Authentication

#### POST `/api/auth/register`
Register a new user

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "student",
  "accountType": "institution",
  "campus": "Main Campus",
  "class": "Grade 10",
  "section": "A"
}
```

#### POST `/api/auth/login`
Login user

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "student"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "jwt_token_here",
    "needsSecondVerification": true
  }
}
```

#### POST `/api/auth/verify-institution`
Second step verification for institution users

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "student",
  "campus": "Main Campus",
  "class": "Grade 10",
  "section": "A"
}
```

#### GET `/api/auth/profile`
Get current user profile (requires authentication)

#### POST `/api/auth/logout`
Logout user (requires authentication)

### User Management

#### GET `/api/users/students`
Get all students (filtered by access control)

**Query params:** `campus_id`, `class_id`, `section_id`

#### GET `/api/users/students/:student_id`
Get specific student (with access control)

#### GET `/api/users/teachers`
Get all teachers (admin only)

#### GET `/api/users/campuses`
Get all campuses

#### GET `/api/users/campuses/:campus_id/classes`
Get classes by campus

#### GET `/api/users/classes/:class_id/sections`
Get sections by class

#### GET `/api/users/teacher/classes`
Get teacher's assigned classes

## 🧪 Testing

### Test Premium User Login
1. Navigate to `http://localhost:5173`
2. Select "Student" or "Teacher"
3. Enter: `premium@student.com` / `premium123`
4. Should redirect directly to dashboard

### Test Institution User Login
1. Navigate to `http://localhost:5173`
2. Select "Student" or "Teacher"
3. Enter: `student10a1@school.com` / `student123`
4. Should redirect to institution verification page
5. Enter: Campus: "Main Campus", Class: "Grade 10", Section: "A"
6. Should redirect to dashboard

### Test Access Control
1. Login as teacher10a@school.com
2. Try to access Grade 10 Section B students
3. Should be denied (teacher only has access to Section A)

## 🔒 Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Authentication**: Secure token-based auth
- **Role-Based Authorization**: Middleware enforces role permissions
- **Access Control**: Campus/class/section filtering
- **Audit Logging**: All actions logged for security
- **Session Management**: Secure session handling
- **Input Validation**: Sanitization and validation on all inputs
- **SQL Injection Prevention**: Parameterized queries
- **CORS Protection**: Configured CORS policies

## 📊 Scalability

The database schema is designed for scale:
- **Indexes**: Optimized indexes on frequently queried fields
- **Partitioning**: Can be partitioned by campus for large deployments
- **Connection Pooling**: PostgreSQL connection pooling
- **Caching**: Can add Redis for session caching
- **Load Balancing**: Backend can be horizontally scaled

Supports:
- ✅ 100 students
- ✅ 1,000 students
- ✅ 10,000 students
- ✅ 100,000+ students

## 🎨 Frontend Components

### New Components
- `InstitutionVerification.tsx` - Second verification page
- `RoleBasedRoute.tsx` - Role-based route protection
- `useDashboardFilter.ts` - Dashboard filtering hook
- `dashboardFilterService.ts` - Filtering logic service

### Updated Components
- `AuthScreen.tsx` - Integrated backend auth
- `App.tsx` - Added institution verification route

## 📝 Environment Variables

### Backend (.env)
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=vibelearn_ai
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_BACKEND_API_URL=http://localhost:3001/api
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
```

## 🚦 Production Checklist

- [ ] Change JWT_SECRET to a secure random string
- [ ] Change database passwords
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up database backups
- [ ] Enable audit log monitoring
- [ ] Configure rate limiting
- [ ] Set up SSL certificates
- [ ] Configure firewall rules
- [ ] Enable database connection SSL
- [ ] Set up monitoring and alerting
- [ ] Review and update security headers

## 📞 Support

For issues or questions:
1. Check the API endpoints documentation
2. Review the database schema
3. Check the test credentials
4. Review the authorization rules

## 📄 License

Proprietary - All rights reserved
