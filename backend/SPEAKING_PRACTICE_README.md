# AI Speaking Practice System - Backend Implementation

## Overview

This is a production-level backend implementation for the AI Speaking Practice System. The system allows users to practice speaking various languages through AI-generated reading material, voice analysis, and personalized feedback.

## Architecture

### Tech Stack
- **Runtime**: Node.js with ES Modules
- **Framework**: Express.js
- **Database**: SQLite with custom query helpers
- **AI Services**: OpenAI (GPT-4 for content generation, Whisper for speech-to-text)
- **Authentication**: JWT with role-based access control
- **File Upload**: Multer with security validation
- **Rate Limiting**: express-rate-limit with multiple strategies

### Project Structure
```
backend/
├── config/
│   └── database.js              # Database configuration and query helpers
├── controllers/
│   ├── authController.js        # Authentication logic
│   ├── userController.js        # User management
│   └── speakingController.js    # Speaking practice logic
├── database/
│   ├── schema.sqlite.sql        # Main database schema
│   └── schema.speaking.sql      # Speaking practice schema
├── middleware/
│   ├── auth.js                  # JWT authentication & authorization
│   ├── validation.js            # Input validation
│   ├── rateLimiter.js           # Rate limiting strategies
│   └── audioUpload.js           # Audio file upload security
├── routes/
│   ├── authRoutes.js            # Authentication endpoints
│   ├── userRoutes.js            # User management endpoints
│   └── speakingRoutes.js        # Speaking practice endpoints
├── scripts/
│   └── setupStorage.js          # Storage directory setup
├── utils/
│   ├── password.js              # Password hashing utilities
│   └── logger.js                # Error handling and logging
├── uploads/
│   └── audio/                   # Audio file storage
├── logs/                        # Application logs
├── server.js                    # Main application entry point
├── package.json                 # Dependencies
└── .env                         # Environment variables
```

## Database Schema

### New Tables for Speaking Practice

#### speaking_subjects
Available languages and difficulty levels
- id, language, difficulty, description, practice_goals, is_active

#### practice_sessions
User practice sessions with progress tracking
- id, user_id, language, difficulty, mode, total_pages, current_page, duration_seconds, status, overall_score, timestamps

#### speech_results
Detailed speech analysis results
- id, session_id, user_id, audio_file_path, transcription, pronunciation_score, fluency_score, confidence_score, grammar_score, overall_score, detailed metrics, ai_feedback

#### reading_content
AI-generated reading materials with caching
- id, language, difficulty, mode, title, content, topic, word_count, generated_by, usage_count

#### page_progress
User progress through reading pages
- id, session_id, content_id, page_number, is_completed, audio_file_path

## API Endpoints

### Speaking Practice Routes

All endpoints are prefixed with `/api/speaking` and require JWT authentication.

#### GET /api/speaking/subjects
Get all available speaking subjects (languages with difficulty levels)

#### POST /api/speaking/content
Generate AI reading content based on language, difficulty, and mode

#### POST /api/speaking/sessions
Create a new practice session

#### GET /api/speaking/sessions
Get all practice sessions for the authenticated user

#### GET /api/speaking/sessions/:sessionId
Get detailed information about a specific practice session

#### PUT /api/speaking/sessions/:sessionId
Update a practice session (progress, duration, status)

#### POST /api/speaking/sessions/:sessionId/analyze
Upload and analyze audio recording using OpenAI Whisper

#### POST /api/speaking/sessions/:sessionId/feedback
Generate AI feedback based on speech analysis results

See `API_DOCUMENTATION.md` for detailed API documentation.

## Security Features

### Authentication
- JWT-based authentication with configurable expiration
- Role-based authorization (student, teacher, admin)
- Account type validation (premium, institution)
- Campus/class/section access control for institution users

### Rate Limiting
Multiple rate limiting strategies to prevent abuse:
- General: 100 requests per 15 minutes per IP
- AI: 20 AI requests per minute per IP
- Upload: 10 uploads per minute per IP
- Content Generation: 15 requests per 5 minutes per IP
- Speaking Practice: 50 sessions per hour per user

### File Upload Security
- Maximum file size: 10MB
- Allowed formats: MP3, WAV, WebM, OGG, M4A, AAC
- MIME type validation
- File extension validation
- User-specific directory storage
- Automatic cleanup of old files (7 days)

### Input Validation
- All inputs are validated and sanitized
- SQL injection protection via parameterized queries
- Type checking for all request parameters

### Error Handling
- Comprehensive error handling with custom error classes
- Detailed logging for debugging and monitoring
- User-friendly error messages
- Proper HTTP status codes

## Environment Configuration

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

# Server Configuration
PORT=3001
FRONTEND_URL=http://localhost:5173
```

## Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- OpenAI API key

### Setup Steps

1. **Install dependencies**
```bash
cd backend
npm install
```

2. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Set up storage directories**
```bash
node scripts/setupStorage.js
```

4. **Initialize database**
The database is automatically initialized when the server starts.

5. **Start the server**
```bash
npm run dev
```

The server will start on `http://localhost:3001`

## Usage

### Starting the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### Testing the API

See `API_DOCUMENTATION.md` for detailed API testing examples with cURL.

## Feature Flow

### Complete User Journey

1. **Subject Selection**
   - User calls `GET /api/speaking/subjects`
   - Receives available languages with difficulty levels
   - Selects language and difficulty

2. **Mode Selection**
   - User selects practice mode (basic, intermediate, advanced)
   - Mode determines content complexity

3. **Content Generation**
   - User calls `POST /api/speaking/content`
   - AI generates reading material based on selection
   - Content is cached for reuse

4. **Session Creation**
   - User calls `POST /api/speaking/sessions`
   - New practice session is created
   - Session tracks progress and results

5. **Reading Practice**
   - User reads the AI-generated content aloud
   - Microphone records user's voice
   - User can navigate through multiple pages

6. **Audio Upload**
   - User calls `POST /api/speaking/sessions/:sessionId/analyze`
   - Audio file is uploaded with security validation
   - OpenAI Whisper transcribes the audio

7. **Analysis & Feedback**
   - User calls `POST /api/speaking/sessions/:sessionId/feedback`
   - AI analyzes pronunciation, fluency, confidence, grammar
   - Detailed feedback and scores are generated
   - Practice recommendations are provided

8. **Session Completion**
   - Session is marked as completed
   - Overall score is calculated
   - Results are saved for future reference

## AI Integration

### OpenAI GPT-4
- **Content Generation**: Creates reading passages tailored to language, difficulty, and mode
- **Feedback Generation**: Provides detailed analysis and personalized recommendations
- **Configurable**: Model can be changed via environment variables

### OpenAI Whisper
- **Speech-to-Text**: Transcribes user audio recordings
- **Language Support**: Supports multiple languages
- **High Accuracy**: Provides accurate transcriptions for analysis

## Logging

The system implements comprehensive logging:

- **Error logs**: `backend/logs/error.log` - Errors and exceptions
- **Access logs**: `backend/logs/access.log` - General access information
- **API logs**: `backend/logs/api.log` - API request/response details

All logs include timestamps and relevant context for debugging and monitoring.

## Monitoring & Maintenance

### File Cleanup
Run the cleanup function periodically to remove old audio files:
```javascript
import { cleanupOldAudioFiles } from './middleware/audioUpload.js';
cleanupOldAudioFiles(7); // Remove files older than 7 days
```

### Database Maintenance
- SQLite database file: `vibelearn_ai.db` (in project root)
- Regular backups recommended
- Indexes are created for performance

### Performance Monitoring
- API response times are logged
- Rate limit headers included in responses
- Database query performance tracked

## Scalability Considerations

### Current Implementation
- SQLite database (suitable for small to medium scale)
- File-based audio storage
- Single server deployment

### Future Scaling Options
- Migrate to PostgreSQL for larger scale
- Implement cloud storage (AWS S3, Google Cloud Storage)
- Add load balancer for multiple server instances
- Implement Redis for distributed rate limiting
- Add message queue for async AI processing

## Error Handling

### Custom Error Classes
- `APIError`: Base error class for API errors
- `ValidationError`: Input validation errors (400)
- `AuthenticationError`: Authentication failures (401)
- `AuthorizationError`: Permission errors (403)
- `NotFoundError`: Resource not found (404)
- `RateLimitError`: Rate limit exceeded (429)

### Error Response Format
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

## Development Guidelines

### Code Style
- Use ES Modules (import/export)
- Follow existing code structure
- Add comments for complex logic
- Use async/await for asynchronous operations

### Adding New Features
1. Update database schema if needed
2. Create controller functions
3. Add routes with appropriate middleware
4. Update API documentation
5. Add error handling and logging
6. Test thoroughly

### Security Best Practices
- Never commit API keys
- Always validate user input
- Use parameterized queries
- Implement rate limiting
- Log security events
- Keep dependencies updated

## Troubleshooting

### Common Issues

**Server won't start**
- Check if port 3001 is available
- Verify environment variables are set
- Check database file permissions

**Database errors**
- Ensure `vibelearn_ai.db` exists
- Check database schema is initialized
- Verify file permissions

**OpenAI API errors**
- Verify API key is valid
- Check API quota/credits
- Ensure correct model names

**File upload failures**
- Check file size limits
- Verify file format is allowed
- Check storage directory permissions

## Support

For issues or questions:
1. Check `API_DOCUMENTATION.md` for API details
2. Review logs in `backend/logs/` directory
3. Check environment variables configuration
4. Contact development team

## License

Proprietary - All rights reserved

## Version History

### v1.0.0 (Current)
- Initial production-level implementation
- Complete AI Speaking Practice System
- Full security and rate limiting
- Comprehensive logging and error handling
- Production-ready architecture
