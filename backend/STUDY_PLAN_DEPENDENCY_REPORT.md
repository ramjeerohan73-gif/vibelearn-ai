# STUDY PLAN GENERATOR - PROJECT DISCOVERY REPORT

## EXECUTIVE SUMMARY

This report documents the complete project discovery for the Study Plan Generator feature implementation. The frontend UI is already complete, and this implementation focuses on building a production-ready backend system.

---

## 1. PROJECT STRUCTURE OVERVIEW

### Frontend Structure
```
vibelearn-ai/
├── src/
│   ├── components/
│   │   ├── student/
│   │   │   ├── study-plan/
│   │   │   │   ├── DocumentUploader.tsx          # Upload area for documents
│   │   │   │   └── StudyTimelineTable.tsx       # Timeline table showing tasks
│   │   │   ├── views/
│   │   │   │   └── StudentStudyPlanView.tsx     # Main study plan view
│   │   │   └── voice-tutor/
│   │   │       └── AIVoiceTutorInterface.tsx    # Voice tutor interface
│   │   └── dashboard/
│   │       └── StudentDashboard.tsx             # Main dashboard
│   ├── context/
│   │   ├── AuthContext.tsx                      # Firebase authentication
│   │   └── StudentDashboardContext.tsx         # Study plan state management
│   ├── types/
│   │   ├── student.ts                           # Study plan types
│   │   └── database.ts                          # Database types
│   ├── services/
│   │   ├── authService.ts                       # Authentication service
│   │   └── firestoreActivityService.ts         # Firestore integration
│   └── lib/
│       └── firebase.ts                          # Firebase configuration
```

### Backend Structure
```
vibelearn-ai/
├── backend/
│   ├── config/
│   │   └── database.js                          # SQLite database configuration
│   ├── controllers/
│   │   ├── authController.js                     # Authentication controller
│   │   ├── speakingController.js                # Speaking practice controller
│   │   └── userController.js                     # User controller
│   ├── routes/
│   │   ├── authRoutes.js                        # Authentication routes
│   │   ├── speakingRoutes.js                    # Speaking practice routes
│   │   └── userRoutes.js                        # User routes
│   ├── middleware/
│   │   ├── auth.js                              # Authentication middleware
│   │   ├── rateLimiter.js                       # Rate limiting
│   │   ├── validation.js                        # Input validation
│   │   └── audioUpload.js                       # File upload handling
│   ├── database/
│   │   ├── schema.sql                           # PostgreSQL schema
│   │   ├── schema.sqlite.sql                    # SQLite schema
│   │   └── schema.speaking.sql                   # Speaking practice schema
│   ├── note_generator/                          # Reference implementation
│   │   ├── ai/                                  # AI service layer
│   │   ├── processors/                          # Content processors
│   │   ├── services/                            # Business logic
│   │   └── routes/                              # API routes
│   └── server.js                                # Express server
```

---

## 2. EXISTING UI ELEMENTS IDENTIFIED

### 2.1 Study Plan Generator UI Components

| Component | File | Purpose | Status |
|-----------|------|---------|--------|
| DocumentUploader | `DocumentUploader.tsx` | Upload area for PDF, DOCX, TXT, Images | ✅ Complete |
| StudyTimelineTable | `StudyTimelineTable.tsx` | Display study tasks with status | ✅ Complete |
| StudentStudyPlanView | `StudentStudyPlanView.tsx` | Main study plan view container | ✅ Complete |
| Start Class Button | `StudyTimelineTable.tsx` | Button to start voice tutor session | ✅ Complete |

### 2.2 UI Actions and Events

| Action | Component | Current Implementation | Required Backend |
|--------|-----------|----------------------|------------------|
| Upload Document | DocumentUploader | Local state only | File upload API |
| Generate Plan | StudentStudyPlanView | Mock data | AI generation API |
| Start Class | StudyTimelineTable | Local state | Session creation API |
| Complete Task | StudyTimelineTable | Local state | Verification API |
| Progress Update | StudyTimelineTable | Local calculation | Progress tracking API |

### 2.3 Data Models (Frontend)

```typescript
// StudyPlanRow - Study task model
interface StudyPlanRow {
  id: string
  studentId: string
  date: string
  title: string
  slos: string
  targetTime: string
  status: 'pending' | 'completed' | 'missed'
  createdAt: string
  updatedAt: string
  pendingDays: number
  pendingHistory: string[]
  lastSessionId?: string
  interactionScore?: number
  attended?: boolean | null
  mergedWithToday?: boolean
}

// VoiceTutorSession - Tutor session model
interface VoiceTutorSession {
  id: string
  studentId: string
  taskId: string
  startTime: string
  endTime?: string
  interactionScore: number
  micActiveMs: number
  active: boolean
}

// ProgressReport - Progress tracking
interface ProgressReport {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  missedTasks: number
  completionRate: number
  streakDays: number
}
```

---

## 3. EXISTING BACKEND INFRASTRUCTURE

### 3.1 Database

**Current Setup:**
- Database: SQLite (production-ready)
- Location: `vibelearn_ai.db`
- Configuration: `backend/config/database.js`
- Schema files: PostgreSQL and SQLite schemas available

**Existing Tables:**
- users
- campuses
- classes
- sections
- teacher_assignments
- student_enrollments
- sessions
- audit_logs

### 3.2 Authentication

**Current Setup:**
- Firebase Authentication (frontend)
- JWT Authentication (backend)
- Middleware: `backend/middleware/auth.js`
- Context: `AuthContext.tsx`

**Firebase Configuration:**
```javascript
{
  apiKey: VITE_FIREBASE_API_KEY,
  authDomain: vibelearn-ai-5c56e.firebaseapp.com,
  projectId: vibelearn-ai-5c56e,
  storageBucket: vibelearn-ai-5c56e.firebasestorage.app,
  messagingSenderId: 250844479997,
  appId: 1:250844479997:web:8e60660153ed8fb2409994
}
```

### 3.3 Existing Middleware

| Middleware | File | Purpose |
|------------|------|---------|
| auth.js | `middleware/auth.js` | JWT authentication |
| rateLimiter.js | `middleware/rateLimiter.js` | Rate limiting |
| validation.js | `middleware/validation.js` | Input validation |
| audioUpload.js | `middleware/audioUpload.js` | File upload handling |
| csrf.js | `middleware/csrf.js` | CSRF protection |

### 3.4 Existing Services

| Service | File | Purpose |
|---------|------|---------|
| authService.ts | `services/authService.ts` | Firebase auth operations |
| firestoreActivityService.ts | `services/firestoreActivityService.ts` | Firestore logging |
| aiPipelineService.ts | `services/aiPipelineService.ts` | AI pipeline (reference) |

### 3.5 Existing Dependencies

```json
{
  "express": "^4.19.2",
  "sqlite3": "^5.1.7",
  "firebase": "^12.14.0",
  "multer": "^1.4.5-lts.1",
  "pdf-parse": "^1.1.1",
  "mammoth": "^1.6.0",
  "tesseract.js": "^5.0.4",
  "sharp": "^0.33.2",
  "openai": "^4.104.0",
  "express-rate-limit": "^7.5.1",
  "helmet": "^7.1.0",
  "jsonwebtoken": "^9.0.2",
  "bcryptjs": "^2.4.3",
  "uuid": "^9.0.1"
}
```

---

## 4. MISSING BACKEND COMPONENTS

### 4.1 Database Tables Required

| Table | Purpose | Status |
|-------|---------|--------|
| study_plans | Store study plans | ❌ Missing |
| study_tasks | Store individual tasks | ❌ Missing |
| task_attempts | Track task completion attempts | ❌ Missing |
| voice_sessions | Track voice tutor sessions | ❌ Missing |
| tutor_sessions | Track tutor interactions | ❌ Missing |
| ai_analysis | Store AI analysis results | ❌ Missing |
| plan_history | Track plan regeneration history | ❌ Missing |
| completion_logs | Track completion events | ❌ Missing |
| achievements | Store user achievements | ❌ Missing |
| progress_scores | Track progress metrics | ❌ Missing |
| content_uploads | Track uploaded content | ❌ Missing |

### 4.2 AI Service Layer Required

| Service | Purpose | Status |
|---------|---------|--------|
| validator.ts | Content verification engine | ❌ Missing |
| planner.ts | Study plan generation engine | ❌ Missing |
| difficulty.ts | Difficulty detection system | ❌ Missing |
| classifier.ts | Content categorization system | ❌ Missing |
| verifier.ts | Task completion verification | ❌ Missing |
| tutor.ts | Voice tutor integration | ❌ Missing |
| extractor.ts | Content extraction layer | ❌ Missing |

### 4.3 API Routes Required

| Route | Method | Purpose | Status |
|-------|--------|---------|--------|
| /api/study-plans | POST | Create study plan | ❌ Missing |
| /api/study-plans/:id | GET | Get study plan | ❌ Missing |
| /api/study-plans/:id | PUT | Update study plan | ❌ Missing |
| /api/study-plans/:id | DELETE | Delete study plan | ❌ Missing |
| /api/study-plans/:id/regenerate | POST | Regenerate plan | ❌ Missing |
| /api/study-plans/:id/tasks | GET | Get plan tasks | ❌ Missing |
| /api/tasks/:id/start | POST | Start task session | ❌ Missing |
| /api/tasks/:id/complete | POST | Complete task | ❌ Missing |
| /api/voice-sessions | POST | Create voice session | ❌ Missing |
| /api/voice-sessions/:id/end | POST | End voice session | ❌ Missing |
| /api/achievements | GET | Get user achievements | ❌ Missing |
| /api/progress/:userId | GET | Get user progress | ❌ Missing |
| /api/content/verify | POST | Verify educational content | ❌ Missing |
| /api/content/extract | POST | Extract content from files | ❌ Missing |

### 4.4 Controllers Required

| Controller | Purpose | Status |
|------------|---------|--------|
| studyPlanController.js | Study plan CRUD operations | ❌ Missing |
| taskController.js | Task lifecycle management | ❌ Missing |
| voiceSessionController.js | Voice session management | ❌ Missing |
| achievementController.js | Achievement tracking | ❌ Missing |
| progressController.js | Progress tracking | ❌ Missing |
| contentController.js | Content verification & extraction | ❌ Missing |

### 4.5 Security Controls Required

| Control | Purpose | Status |
|---------|---------|--------|
| Upload validation | Validate file types and sizes | ⚠️ Partial (audioUpload.js exists) |
| Content sanitization | Sanitize extracted content | ❌ Missing |
| Spam prevention | Prevent duplicate submissions | ❌ Missing |
| Abuse detection | Detect abusive content | ❌ Missing |
| Rate limiting (study plans) | Limit plan generation | ⚠️ Partial (rateLimiter.js exists) |
| Input validation | Validate all inputs | ⚠️ Partial (validation.js exists) |

---

## 5. INTEGRATION POINTS

### 5.1 Firebase Integration

**Required:**
- User authentication (already exists)
- Firestore for backup storage (already configured)
- Firebase Storage for file uploads (needs implementation)

### 5.2 Voice Tutor Integration

**Required:**
- Route: `/ai-tutor` (already exists in App.tsx)
- Session context passing (needs implementation)
- Task completion verification (needs implementation)
- Score calculation (needs implementation)

### 5.3 Dashboard Integration

**Required:**
- Progress bar updates (needs backend API)
- Achievement notifications (needs backend API)
- Study streak tracking (needs backend API)

---

## 6. DEPENDENCIES SUMMARY

### 6.1 Existing Dependencies (Can Use)

✅ **Frontend:**
- React, TypeScript
- Firebase Authentication
- Framer Motion
- Lucide Icons
- Recharts

✅ **Backend:**
- Express.js
- SQLite3
- Multer (file upload)
- PDF-parse (PDF extraction)
- Mammoth (DOCX extraction)
- Tesseract.js (OCR for images)
- Sharp (image processing)
- OpenAI SDK (for future AI integration)
- Express Rate Limit
- Helmet (security)
- JWT (authentication)
- UUID

### 6.2 Additional Dependencies Needed

❌ **Backend:**
- No additional dependencies required - all needed packages are already installed

---

## 7. IMPLEMENTATION PRIORITY

### Phase 1: Core Infrastructure (High Priority)
1. Database schema design
2. AI Service Layer with mock providers
3. Content Verification Engine
4. Content Extraction Layer

### Phase 2: Study Plan Generation (High Priority)
5. Intelligent Categorization System
6. Difficulty Detection System
7. Study Plan Generation Engine
8. Task Lifecycle Management

### Phase 3: API Layer (High Priority)
9. API Routes and Controllers
10. Voice Tutor Integration
11. Progress Tracking System
12. Achievement System

### Phase 4: Security & Performance (Medium Priority)
13. Security Controls and Validation
14. Rate Limiting and Abuse Prevention
15. Performance optimization

### Phase 5: Testing & Audits (High Priority)
16. Comprehensive test suite
17. Security Audit
18. Performance Audit
19. Launch Readiness Audit

---

## 8. RISKS AND MITIGATION

### Risk 1: File Upload Size
**Risk:** Large files may timeout during extraction
**Mitigation:** Implement chunked upload and async processing

### Risk 2: AI API Rate Limits
**Risk:** Mock providers may not simulate rate limits accurately
**Mitigation:** Implement rate limiting at application level

### Risk 3: Concurrent Plan Generation
**Risk:** Multiple users generating plans simultaneously
**Mitigation:** Implement queue system with BullMQ (already installed)

### Risk 4: Database Performance
**Risk:** Large number of tasks may slow queries
**Mitigation:** Implement proper indexing and pagination

---

## 9. SUCCESS CRITERIA

The implementation will be considered complete when:

✅ All database tables are created and indexed
✅ All AI services use mock providers
✅ All API routes are functional
✅ All UI actions are connected to backend
✅ All validations are in place
✅ All tests pass
✅ Security audit passes
✅ Performance audit passes
✅ Launch readiness audit passes
✅ Production readiness score ≥ 90
✅ Launch readiness score ≥ 90

---

## 10. NEXT STEPS

1. ✅ Complete project discovery (DONE)
2. ⏳ Create dependency report (IN PROGRESS)
3. ⏳ Design database schema
4. ⏳ Implement AI Service Layer
5. ⏳ Implement core engines
6. ⏳ Implement API layer
7. ⏳ Implement security controls
8. ⏳ Create test suite
9. ⏳ Perform audits
10. ⏳ Generate final delivery report

---

**Report Generated:** 2025-01-17
**Project:** VibeLearn AI - Study Plan Generator
**Status:** Discovery Complete, Ready for Implementation
