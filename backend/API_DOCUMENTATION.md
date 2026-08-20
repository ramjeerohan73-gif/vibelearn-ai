# AI Speaking Practice System - API Documentation

## Overview

This document describes the REST API for the AI Speaking Practice System. The API allows users to practice speaking various languages through AI-generated reading material, voice analysis, and personalized feedback.

**Base URL:** `http://localhost:3001/api/speaking`

**Authentication:** All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

---

## Endpoints

### 1. Get Speaking Subjects

Get all available speaking subjects (languages with difficulty levels).

**Endpoint:** `GET /api/speaking/subjects`

**Authentication:** Required

**Rate Limiting:** General (100 requests per 15 minutes)

**Request:**
```http
GET /api/speaking/subjects
Authorization: Bearer <jwt_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "English": [
      {
        "id": "subject-1",
        "difficulty": "beginner",
        "description": "Basic English vocabulary and simple sentences for beginners",
        "practice_goals": "Learn basic pronunciation, common words, and simple sentence structures"
      },
      {
        "id": "subject-2",
        "difficulty": "intermediate",
        "description": "Intermediate English conversation and grammar",
        "practice_goals": "Improve fluency, expand vocabulary, and practice complex sentences"
      }
    ],
    "Hindi": [...],
    "Spanish": [...]
  }
}
```

---

### 2. Generate AI Content

Generate AI reading content based on language, difficulty, and mode.

**Endpoint:** `POST /api/speaking/content`

**Authentication:** Required

**Rate Limiting:** Content Generation (15 requests per 5 minutes)

**Request:**
```http
POST /api/speaking/content
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "language": "English",
  "difficulty": "beginner",
  "mode": "basic",
  "topic": "daily life"
}
```

**Request Parameters:**
- `language` (string, required): Language to practice (e.g., "English", "Hindi", "Spanish")
- `difficulty` (string, required): Difficulty level ("beginner", "intermediate", "advanced")
- `mode` (string, required): Practice mode ("basic", "intermediate", "advanced")
- `topic` (string, optional): Specific topic for content generation

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "content-uuid",
    "title": "Basic English Practice",
    "content": "I am a student. I like learning new things. I practice speaking every day.",
    "topic": "daily life",
    "word_count": 15,
    "generated_by": "openai"
  }
}
```

---

### 3. Create Practice Session

Create a new practice session for the user.

**Endpoint:** `POST /api/speaking/sessions`

**Authentication:** Required

**Rate Limiting:** Speaking Practice (50 sessions per hour per user)

**Request:**
```http
POST /api/speaking/sessions
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "language": "English",
  "difficulty": "beginner",
  "mode": "basic"
}
```

**Request Parameters:**
- `language` (string, required): Language to practice
- `difficulty` (string, required): Difficulty level
- `mode` (string, required): Practice mode

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "session-uuid",
    "language": "English",
    "difficulty": "beginner",
    "mode": "basic",
    "status": "in_progress"
  }
}
```

---

### 4. Get User Sessions

Get all practice sessions for the authenticated user.

**Endpoint:** `GET /api/speaking/sessions`

**Authentication:** Required

**Rate Limiting:** General (100 requests per 15 minutes)

**Request:**
```http
GET /api/speaking/sessions?limit=20&offset=0
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `limit` (integer, optional): Number of sessions to return (default: 20)
- `offset` (integer, optional): Number of sessions to skip (default: 0)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "session-uuid",
      "language": "English",
      "difficulty": "beginner",
      "mode": "basic",
      "total_pages": 3,
      "current_page": 2,
      "duration_seconds": 120,
      "status": "in_progress",
      "overall_score": null,
      "started_at": "2024-01-15T10:30:00.000Z",
      "completed_at": null
    }
  ]
}
```

---

### 5. Get Session Details

Get detailed information about a specific practice session including results.

**Endpoint:** `GET /api/speaking/sessions/:sessionId`

**Authentication:** Required

**Rate Limiting:** General (100 requests per 15 minutes)

**Request:**
```http
GET /api/speaking/sessions/session-uuid
Authorization: Bearer <jwt_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "session-uuid",
      "language": "English",
      "difficulty": "beginner",
      "mode": "basic",
      "status": "completed",
      "overall_score": 85
    },
    "results": [
      {
        "id": "result-uuid",
        "pronunciation_score": 86,
        "fluency_score": 82,
        "confidence_score": 78,
        "grammar_score": 90,
        "overall_score": 85,
        "ai_feedback": "Your pronunciation is improving..."
      }
    ]
  }
}
```

---

### 6. Update Session

Update a practice session (progress, duration, status).

**Endpoint:** `PUT /api/speaking/sessions/:sessionId`

**Authentication:** Required

**Rate Limiting:** Speaking Practice (50 requests per hour per user)

**Request:**
```http
PUT /api/speaking/sessions/session-uuid
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "current_page": 2,
  "total_pages": 3,
  "duration_seconds": 120,
  "status": "in_progress"
}
```

**Request Parameters:**
- `current_page` (integer, optional): Current page number
- `total_pages` (integer, optional): Total pages in session
- `duration_seconds` (integer, optional): Session duration in seconds
- `status` (string, optional): Session status ("in_progress", "completed", "abandoned")
- `overall_score` (number, optional): Overall session score (0-100)

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Session updated successfully"
}
```

---

### 7. Analyze Audio

Upload and analyze audio recording using OpenAI Whisper for transcription.

**Endpoint:** `POST /api/speaking/sessions/:sessionId/analyze`

**Authentication:** Required

**Rate Limiting:** Upload (10 uploads per minute)

**Request:**
```http
POST /api/speaking/sessions/session-uuid/analyze
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

audio: <audio_file>
```

**Request Parameters:**
- `audio` (file, required): Audio file (MP3, WAV, WebM, OGG, M4A, AAC)
- Maximum file size: 10MB

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "result-uuid",
    "transcription": "I am a student. I like learning new things.",
    "audio_file_path": "/uploads/audio/user-id/file-uuid.mp3"
  }
}
```

**Error Responses:**
- `413 Payload Too Large`: File size exceeds 10MB limit
- `400 Bad Request`: Invalid file type or no file provided

---

### 8. Generate Feedback

Generate AI feedback based on speech analysis results.

**Endpoint:** `POST /api/speaking/sessions/:sessionId/feedback`

**Authentication:** Required

**Rate Limiting:** AI (20 requests per minute)

**Request:**
```http
POST /api/speaking/sessions/session-uuid/feedback
Authorization: Bearer <jwt_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "pronunciation_score": 86,
    "fluency_score": 82,
    "confidence_score": 78,
    "grammar_score": 90,
    "overall_score": 85,
    "mispronounced_words": ["learning", "things"],
    "accent_clarity": 85,
    "speaking_speed": 120,
    "pause_count": 3,
    "hesitation_count": 1,
    "voice_stability": 80,
    "volume_level": 75,
    "grammar_mistakes": [],
    "sentence_accuracy": 95,
    "naturalness_score": 82,
    "expression_score": 80,
    "tone_analysis": {
      "tone": "casual",
      "emotion": "neutral"
    },
    "ai_feedback": "Your pronunciation is improving. Focus more on: TH sound, word endings, speaking speed.",
    "practice_recommendations": "Read 10 minutes daily to improve fluency."
  }
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Access denied. No token provided."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Insufficient permissions."
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later."
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Rate Limiting

The API implements multiple rate limiting strategies:

1. **General Rate Limiter**: 100 requests per 15 minutes per IP
2. **AI Rate Limiter**: 20 AI requests per minute per IP
3. **Upload Rate Limiter**: 10 uploads per minute per IP
4. **Content Generation Rate Limiter**: 15 content generation requests per 5 minutes per IP
5. **Speaking Practice Rate Limiter**: 50 practice sessions per hour per user

Rate limit headers are included in responses:
- `RateLimit-Limit`: Maximum requests per window
- `RateLimit-Remaining`: Remaining requests in current window
- `RateLimit-Reset`: Unix timestamp when rate limit resets

---

## File Upload Security

- **Maximum file size**: 10MB
- **Allowed formats**: MP3, WAV, WebM, OGG, M4A, AAC
- **Validation**: MIME type and file extension validation
- **Storage**: Files stored in user-specific directories
- **Cleanup**: Automatic cleanup of files older than 7 days (via cron job)

---

## Database Schema

### speaking_subjects
Available languages and difficulty levels

### practice_sessions
User practice sessions with progress tracking

### speech_results
Detailed speech analysis results with scores and feedback

### reading_content
AI-generated reading materials with caching

### page_progress
User progress through reading pages

---

## Environment Variables

Required environment variables in `backend/.env`:

```env
# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_WHISPER_MODEL=whisper-1

# File Upload Configuration
MAX_AUDIO_FILE_SIZE=10485760
ALLOWED_AUDIO_FORMATS=audio/mpeg,audio/wav,audio/webm,audio/ogg
AUDIO_UPLOAD_DIR=uploads/audio

# Rate Limiting Configuration
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# JWT Configuration
JWT_SECRET=vibelearn-super-secret-jwt-key-change-in-production-2024
JWT_EXPIRES_IN=7d
```

---

## Testing

### Test with cURL

**Get Subjects:**
```bash
curl -X GET http://localhost:3001/api/speaking/subjects \
  -H "Authorization: Bearer <your-jwt-token>"
```

**Generate Content:**
```bash
curl -X POST http://localhost:3001/api/speaking/content \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"language":"English","difficulty":"beginner","mode":"basic"}'
```

**Create Session:**
```bash
curl -X POST http://localhost:3001/api/speaking/sessions \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"language":"English","difficulty":"beginner","mode":"basic"}'
```

**Upload Audio:**
```bash
curl -X POST http://localhost:3001/api/speaking/sessions/<session-id>/analyze \
  -H "Authorization: Bearer <your-jwt-token>" \
  -F "audio=@/path/to/audio.mp3"
```

**Generate Feedback:**
```bash
curl -X POST http://localhost:3001/api/speaking/sessions/<session-id>/feedback \
  -H "Authorization: Bearer <your-jwt-token>"
```

---

## Security Features

1. **JWT Authentication**: All endpoints require valid JWT token
2. **Rate Limiting**: Multiple rate limiting strategies to prevent abuse
3. **File Upload Security**: MIME type validation, size limits, format restrictions
4. **Input Validation**: All inputs are validated and sanitized
5. **SQL Injection Protection**: Parameterized queries
6. **Error Handling**: Comprehensive error handling with logging
7. **CORS**: Configured for specific frontend origin
8. **API Key Protection**: OpenAI API keys stored in environment variables

---

## Logging

The system implements comprehensive logging:

- **Error logs**: `backend/logs/error.log`
- **Access logs**: `backend/logs/access.log`
- **API logs**: `backend/logs/api.log`

All logs include timestamps and relevant context for debugging and monitoring.

---

## Support

For issues or questions, contact the development team or check the main project documentation.
