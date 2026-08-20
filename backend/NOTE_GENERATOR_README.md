# Instant Note Generator - Backend Documentation

## Overview

The Instant Note Generator is a production-grade backend system that converts educational documents (PDF, DOCX, PPT, Images) into high-quality study notes using AI. The system features a multi-stage pipeline including content validation, extraction, AI-powered analysis, note generation, and quality assurance.

## Architecture

### Technology Stack

- **Backend Framework**: Express.js
- **Database**: SQLite
- **AI/LLM**: OpenAI GPT-4 Turbo
- **File Processing**: 
  - PDF: pdf-parse
  - DOCX: mammoth
  - PPTX: pptx-parser
  - OCR: Tesseract.js
- **PDF Export**: PDFKit
- **Security**: 
  - Rate limiting (express-rate-limit)
  - Encryption (crypto-js)
  - File validation (multer)
- **Authentication**: JWT

### System Architecture

```
┌─────────────────┐
│   Frontend      │
│   (React)       │
└────────┬────────┘
         │
         │ HTTP/REST
         │
┌────────▼────────┐
│   API Layer     │
│  (Controllers)  │
└────────┬────────┘
         │
┌────────▼────────┐
│  Middleware     │
│  - Auth         │
│  - Rate Limit   │
│  - Validation   │
└────────┬────────┘
         │
┌────────▼────────┐
│  Services       │
│  - Validation   │
│  - Extraction   │
│  - Generation   │
└────────┬────────┘
         │
┌────────▼────────┐
│  AI Layer       │
│  - OpenAI       │
│  - Classification│
│  - Generation   │
└────────┬────────┘
         │
┌────────▼────────┐
│  Processors     │
│  - PDF          │
│  - DOCX         │
│  - PPTX         │
│  - OCR          │
└────────┬────────┘
         │
┌────────▼────────┐
│  Database       │
│  (SQLite)       │
└─────────────────┘
```

## Features

### 1. Upload Validation System

**Purpose**: Validate that uploaded files contain educational content

**Process**:
- File type validation (PDF, DOCX, PPT, TXT, Images)
- File size validation (max 50MB)
- AI-powered content validation using OpenAI
- Study Material Authenticity Score calculation
- Rejection of non-educational content

**Validation Metrics**:
- Educational probability (0-100)
- Lecture probability (0-100)
- Spam probability (0-100)
- NSFW probability (0-100)
- Student material score (0-100)

**Rejection Threshold**: student_material_score < 70

### 2. Content Extraction Pipeline

**Supported Formats**:
- PDF: Text, tables, headings, page structure
- DOCX: Text, headings, tables, HTML conversion
- PPTX: Slide content extraction
- TXT: Plain text extraction
- Images (JPG, PNG, WEBP, HEIC): OCR text extraction

**Extraction Features**:
- Text extraction with preprocessing
- Table detection and extraction
- Heading structure analysis
- Word count and page count
- Image preprocessing for OCR

### 3. Lecture Intelligence Engine

**Classification**:
- Subject detection (Biology, Physics, Chemistry, etc.)
- Topic identification
- Chapter detection
- Difficulty level (beginner to expert)
- Academic level (elementary to professional)

**Confidence Scoring**:
- Subject confidence (0-100)
- Topic confidence (0-100)
- Overall confidence (0-100)

### 4. Question Detection Engine

**Detection Types**:
- MCQs (Multiple Choice Questions)
- Short Questions
- Long Questions
- Past Papers
- Assignments
- Exam Questions
- Practice Questions

**Page Control System**:
- If questions_found <= 10: Auto-generate notes
- If questions_found > 10: Show page selector (2, 5, 10, 15, 20 pages)

### 5. AI Content Understanding

**Knowledge Graph Generation**:
- Main concepts identification
- Sub-concepts mapping
- Relationship detection
- Semantic map creation
- Concept hierarchy

### 6. Smart Note Generation Engine

**Note Modes**:
1. **Summary Notes**: Concise overview with main concepts
2. **Exam Notes**: Exam-focused with likely questions and tips
3. **Revision Notes**: Quick review with mnemonics and memory tricks
4. **Detailed Notes**: Comprehensive in-depth explanations
5. **Crash Notes**: Ultra-condensed 1-page for 30-minute revision

**Note Features**:
- Clear headings and subheadings
- Key points and important facts
- Examples and case studies
- Exam tips and common mistakes
- Memory tricks and mnemonics
- Visual learning elements (tables, charts, diagrams)

### 7. Quality Scoring System

**Scoring Criteria** (0-100 each):
- Coverage: How well source material is covered
- Accuracy: Factual correctness
- Readability: Ease of understanding
- Exam Readiness: Usefulness for exam preparation
- Visual Quality: Quality of visual elements
- Compression Efficiency: Conciseness vs completeness

**Quality Threshold**: 90+ (auto-regenerate if lower)

**Regeneration**: Up to 3 attempts to achieve quality threshold

### 8. Anti-Hallucination System

**Features**:
- Grounding all statements in source material
- Fact-checking against original content
- Detection of invented information
- Source reference tracking
- Hallucination probability calculation

### 9. Student Learning Enhancer

**Generated Content**:
- Most Important Concepts (top 5-10)
- Likely Exam Questions (5-10 questions with answers)
- Top 10 Revision Points
- Last Minute Revision Sheet
- Common Mistakes to Avoid
- Memory Tricks and Mnemonics

### 10. PDF Export System

**Export Features**:
- Professional PDF generation with branding
- Table of contents
- Page numbers
- Formatted headings and sections
- Visual elements (tables, charts)
- Downloadable PDF files

## API Endpoints

### Authentication

All endpoints require JWT authentication (except where noted).

### File Operations

#### Upload File
```
POST /api/note-generator/upload
Content-Type: multipart/form-data
Body: file (binary)
```

**Response**:
```json
{
  "success": true,
  "data": {
    "fileId": "uuid",
    "filename": "document.pdf",
    "fileSize": 1234567,
    "fileType": "pdf",
    "status": "validating"
  }
}
```

#### Get File Status
```
GET /api/note-generator/file/:fileId/status
```

**Response**:
```json
{
  "success": true,
  "data": {
    "fileId": "uuid",
    "filename": "document.pdf",
    "fileType": "pdf",
    "processingStatus": "completed",
    "isValid": true,
    "contentType": "lecture",
    "subject": "biology",
    "confidenceScore": 97,
    "studentMaterialScore": 96
  }
}
```

#### Get Analysis Results
```
GET /api/note-generator/file/:fileId/analysis
```

**Response**:
```json
{
  "success": true,
  "data": {
    "classification": {
      "subject": "biology",
      "topic": "cell structure",
      "difficulty": "intermediate",
      "academicLevel": "high_school",
      "overallConfidence": 95
    },
    "questions": {
      "totalQuestions": 25,
      "mcqCount": 15,
      "shortQuestionCount": 8,
      "longQuestionCount": 2,
      "showPageSelector": true
    },
    "knowledgeGraph": {
      "concepts": ["cell", "nucleus", "mitochondria"],
      "relationships": ["contains", "part of"]
    }
  }
}
```

### Note Generation

#### Generate Notes
```
POST /api/note-generator/file/:fileId/generate
Body: {
  "mode": "summary",  // summary, exam, revision, detailed, crash
  "pageCount": 0      // 0, 2, 5, 10, 15, 20
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "notesId": "uuid",
    "notes": {
      "title": "Cell Structure Study Notes",
      "summary": "Comprehensive overview...",
      "content": "Full notes in markdown...",
      "important_concepts": [...],
      "likely_exam_questions": [...],
      "revision_points": [...],
      "memory_tricks": [...]
    },
    "qualityScore": 96,
    "generationTime": 15000
  }
}
```

#### Get Notes
```
GET /api/note-generator/notes/:notesId
```

#### Get Notes by File
```
GET /api/note-generator/file/:fileId/notes
```

#### Regenerate Notes
```
POST /api/note-generator/notes/:notesId/regenerate
Body: {
  "mode": "exam",
  "pageCount": 5
}
```

### Export Operations

#### Export to PDF
```
GET /api/note-generator/notes/:notesId/export/pdf
```

**Response**: PDF file download

#### Copy Notes
```
GET /api/note-generator/notes/:notesId/copy
```

**Response**:
```json
{
  "success": true,
  "data": {
    "text": "Formatted notes text...",
    "message": "Notes copied to clipboard"
  }
}
```

#### Get Export History
```
GET /api/note-generator/export/history
```

### User Operations

#### Get User Files
```
GET /api/note-generator/files
```

## Database Schema

### Tables

1. **uploaded_files**: File metadata and validation results
2. **extracted_content**: Raw extracted text and structure
3. **lecture_intelligence**: Classification results
4. **question_detection**: Question counts and types
5. **generated_notes**: Generated notes and quality metrics
6. **knowledge_graph**: Semantic mapping data
7. **export_history**: Export tracking
8. **note_generator_analytics**: Usage analytics

See `backend/database/note_generator_schema.sql` for complete schema.

## Configuration

### Environment Variables

```env
# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview

# File Upload Configuration
MAX_FILE_SIZE=52428800  # 50MB
UPLOAD_DIR=./uploads
ALLOWED_FILE_TYPES=pdf,doc,docx,txt,ppt,pptx,jpg,png,webp,heic

# Security Configuration
ENCRYPTION_KEY=your-32-character-encryption-key-here
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# OCR Configuration
GOOGLE_VISION_API_KEY=your-google-vision-api-key-here
```

## Performance Requirements

- **First Response**: < 3 seconds (validation status)
- **Full Notes Generation**: < 20 seconds
- **PDF Export**: < 5 seconds
- **Concurrent Users**: Support for thousands of concurrent students

## Security Features

1. **Rate Limiting**:
   - Upload: 10 requests per 15 minutes
   - Generation: 20 requests per 15 minutes
   - General: 100 requests per 15 minutes

2. **File Security**:
   - File type validation
   - File size limits
   - Malicious pattern detection
   - Encrypted storage

3. **Authentication**:
   - JWT token validation
   - User role verification
   - Account status checks

4. **Content Security**:
   - NSFW content detection
   - Spam detection
   - Educational content validation

## Deployment

### Prerequisites

- Node.js 18+
- SQLite3
- OpenAI API key

### Installation

```bash
cd backend
npm install
```

### Configuration

1. Copy `.env.example` to `.env`
2. Set environment variables
3. Add OpenAI API key

### Running

```bash
# Development
npm run dev

# Production
npm start
```

### Database Initialization

Database is automatically initialized on first run. Schema is in `backend/database/schema.sqlite.sql`.

## Monitoring

### Health Check

```
GET /health
```

### Logging

All requests are logged with timestamp and method.

### Error Handling

Comprehensive error handling with appropriate HTTP status codes and error messages.

## Troubleshooting

### Common Issues

1. **File Upload Fails**:
   - Check file size (< 50MB)
   - Verify file type is supported
   - Check upload directory permissions

2. **Validation Fails**:
   - Ensure content is educational
   - Check OpenAI API key
   - Verify internet connection

3. **Generation Fails**:
   - Check OpenAI API quota
   - Verify content extraction completed
   - Check database connection

4. **PDF Export Fails**:
   - Check export directory permissions
   - Verify notes exist in database
   - Check PDFKit installation

## Future Enhancements

- [ ] Add support for more file formats
- [ ] Implement caching for frequently accessed notes
- [ ] Add real-time progress updates via WebSocket
- [ ] Implement batch processing
- [ ] Add collaborative note editing
- [ ] Integrate with learning management systems
- [ ] Add analytics dashboard
- [ ] Implement A/B testing for note quality
- [ ] Add multi-language support
- [ ] Implement version control for notes

## Support

For issues or questions, contact the development team.
