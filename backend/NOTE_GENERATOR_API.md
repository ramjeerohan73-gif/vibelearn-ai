# Instant Note Generator - API Reference

## Base URL

```
Production: https://api.vibelearn.ai
Development: http://localhost:3001
```

## Authentication

All endpoints require JWT authentication in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message"
}
```

## Endpoints

### 1. Upload File

Upload a file for note generation.

**Endpoint**: `POST /api/note-generator/upload`

**Headers**:
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body**:
- `file` (required): File to upload (PDF, DOCX, PPT, TXT, JPG, PNG, WEBP, HEIC)

**Rate Limit**: 10 requests per 15 minutes

**Example Request**:
```bash
curl -X POST https://api.vibelearn.ai/api/note-generator/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "filename": "document.pdf",
    "fileSize": 1234567,
    "fileType": "pdf",
    "status": "validating"
  }
}
```

**Error Responses**:
- 400: No file uploaded
- 400: File type not allowed
- 400: File size exceeds limit
- 401: Authentication required
- 429: Too many requests

---

### 2. Get File Status

Check the processing status of an uploaded file.

**Endpoint**: `GET /api/note-generator/file/:fileId/status`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `fileId` (required): File UUID

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/file/550e8400-e29b-41d4-a716-446655440000/status \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "fileId": "550e8400-e29b-41d4-a716-446655440000",
    "filename": "document.pdf",
    "fileType": "pdf",
    "processingStatus": "completed",
    "isValid": true,
    "validationReason": "",
    "contentType": "lecture",
    "subject": "biology",
    "confidenceScore": 97,
    "studentMaterialScore": 96,
    "uploadedAt": "2024-01-15T10:30:00Z",
    "processedAt": "2024-01-15T10:30:15Z"
  }
}
```

**Processing Status Values**:
- `pending`: File uploaded, waiting for validation
- `validating`: AI validation in progress
- `extracting`: Content extraction in progress
- `analyzing`: Content analysis in progress
- `generating`: Note generation in progress
- `completed`: All processing complete
- `failed`: Processing failed
- `rejected`: File rejected (non-educational content)

**Error Responses**:
- 401: Authentication required
- 404: File not found
- 429: Too many requests

---

### 3. Get Analysis Results

Get detailed analysis results for a file.

**Endpoint**: `GET /api/note-generator/file/:fileId/analysis`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `fileId` (required): File UUID

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/file/550e8400-e29b-41d4-a716-446655440000/analysis \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "classification": {
      "subject": "biology",
      "topic": "cell structure",
      "chapter": "Chapter 3",
      "difficulty": "intermediate",
      "academicLevel": "high_school",
      "overallConfidence": 95
    },
    "questions": {
      "totalQuestions": 25,
      "mcqCount": 15,
      "shortQuestionCount": 8,
      "longQuestionCount": 2,
      "pastPaperCount": 0,
      "assignmentCount": 0,
      "examQuestionCount": 20,
      "practiceQuestionCount": 5,
      "showPageSelector": true
    },
    "knowledgeGraph": {
      "concepts": ["cell", "nucleus", "mitochondria", "ribosome"],
      "relationships": ["contains", "part of", "produces energy for"]
    }
  }
}
```

**Error Responses**:
- 401: Authentication required
- 404: Analysis not found or not completed
- 429: Too many requests

---

### 4. Generate Notes

Generate study notes from a file.

**Endpoint**: `POST /api/note-generator/file/:fileId/generate`

**Headers**:
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Parameters**:
- `fileId` (required): File UUID

**Body**:
```json
{
  "mode": "summary",
  "pageCount": 0
}
```

**Mode Options**:
- `summary`: Concise summary notes
- `exam`: Exam-focused notes
- `revision`: Quick revision notes
- `detailed`: Comprehensive detailed notes
- `crash`: Ultra-condensed crash notes

**Page Count Options** (only if showPageSelector is true):
- `0`: Auto (default)
- `2`: 2 pages
- `5`: 5 pages
- `10`: 10 pages
- `15`: 15 pages
- `20`: 20 pages

**Rate Limit**: 20 requests per 15 minutes

**Example Request**:
```bash
curl -X POST https://api.vibelearn.ai/api/note-generator/file/550e8400-e29b-41d4-a716-446655440000/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"mode":"summary","pageCount":0}'
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "notesId": "660e8400-e29b-41d4-a716-446655440001",
    "notes": {
      "title": "Cell Structure Study Notes",
      "summary": "Comprehensive overview of cell structure and function...",
      "content": "# Cell Structure\n\n## Overview\nCells are the basic building blocks...",
      "important_concepts": [
        "Cell membrane controls what enters and exits",
        "Nucleus contains genetic material",
        "Mitochondria produce energy"
      ],
      "likely_exam_questions": [
        "What is the function of the cell membrane?",
        "Describe the structure of the nucleus"
      ],
      "revision_points": [
        "Cell theory: All living things are made of cells",
        "Prokaryotes vs Eukaryotes key differences"
      ],
      "common_mistakes": [
        "Confusing cell wall with cell membrane",
        "Thinking all cells have a nucleus"
      ],
      "memory_tricks": [
        "Mighty Mitochondria - power house of cell",
        "Nucleus = Nucleus of the operation"
      ],
      "flowcharts": [],
      "mind_maps": [],
      "tables": [
        {
          "title": "Cell Organelles Comparison",
          "content": "..."
        }
      ]
    },
    "qualityScore": 96,
    "qualityAssessment": {
      "coverage_score": 95,
      "accuracy_score": 97,
      "readability_score": 94,
      "exam_readiness_score": 96,
      "visual_quality_score": 92,
      "compression_efficiency_score": 95,
      "strengths": [
        "Comprehensive coverage",
        "Clear explanations",
        "Good exam focus"
      ],
      "weaknesses": [
        "Could use more diagrams"
      ],
      "suggestions": [
        "Add more visual elements",
        "Include more examples"
      ]
    },
    "learningEnhancements": {
      "important_concepts": [...],
      "likely_exam_questions": [...],
      "revision_points": [...],
      "last_minute_revision": [...],
      "common_mistakes": [...],
      "memory_tricks": [...]
    },
    "regenerationCount": 0,
    "generationTime": 15000
  }
}
```

**Error Responses**:
- 400: Invalid note mode
- 400: Invalid page count
- 401: Authentication required
- 404: File not found
- 500: Generation failed
- 429: Too many requests

---

### 5. Get Notes

Get specific notes by ID.

**Endpoint**: `GET /api/note-generator/notes/:notesId`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `notesId` (required): Notes UUID

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/notes/660e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "file_id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "770e8400-e29b-41d4-a716-446655440002",
    "note_mode": "summary",
    "page_count": 0,
    "title": "Cell Structure Study Notes",
    "summary": "Comprehensive overview...",
    "content": "# Cell Structure\n\n...",
    "html_content": "<h1>Cell Structure</h1>...",
    "flowcharts": [],
    "mind_maps": [],
    "tables": [...],
    "comparison_charts": [],
    "timelines": [],
    "process_diagrams": [],
    "important_concepts": [...],
    "likely_exam_questions": [...],
    "revision_points": [...],
    "common_mistakes": [...],
    "memory_tricks": [...],
    "quality_score": 96,
    "coverage_score": 95,
    "accuracy_score": 97,
    "readability_score": 94,
    "exam_readiness_score": 96,
    "visual_quality_score": 92,
    "compression_efficiency_score": 95,
    "regeneration_count": 0,
    "generation_time_ms": 15000,
    "status": "completed",
    "generated_at": "2024-01-15T10:30:20Z"
  }
}
```

**Error Responses**:
- 401: Authentication required
- 404: Notes not found
- 429: Too many requests

---

### 6. Get Notes by File

Get all notes generated for a specific file.

**Endpoint**: `GET /api/note-generator/file/:fileId/notes`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `fileId` (required): File UUID

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/file/550e8400-e29b-41d4-a716-446655440000/notes \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "note_mode": "summary",
      "page_count": 0,
      "title": "Cell Structure Study Notes",
      "summary": "Comprehensive overview...",
      "quality_score": 96,
      "status": "completed",
      "generated_at": "2024-01-15T10:30:20Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "note_mode": "exam",
      "page_count": 5,
      "title": "Cell Structure Exam Notes",
      "summary": "Exam-focused notes...",
      "quality_score": 94,
      "status": "completed",
      "generated_at": "2024-01-15T10:35:00Z"
    }
  ]
}
```

**Error Responses**:
- 401: Authentication required
- 429: Too many requests

---

### 7. Regenerate Notes

Regenerate notes with different settings.

**Endpoint**: `POST /api/note-generator/notes/:notesId/regenerate`

**Headers**:
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Parameters**:
- `notesId` (required): Notes UUID

**Body**:
```json
{
  "mode": "exam",
  "pageCount": 5
}
```

**Rate Limit**: 20 requests per 15 minutes

**Example Request**:
```bash
curl -X POST https://api.vibelearn.ai/api/note-generator/notes/660e8400-e29b-41d4-a716-446655440001/regenerate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"mode":"exam","pageCount":5}'
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "notesId": "660e8400-e29b-41d4-a716-446655440003",
    "notes": { ... },
    "qualityScore": 94,
    "generationTime": 18000
  }
}
```

**Error Responses**:
- 400: Invalid parameters
- 401: Authentication required
- 404: Notes not found
- 500: Regeneration failed
- 429: Too many requests

---

### 8. Export to PDF

Export notes to PDF file.

**Endpoint**: `GET /api/note-generator/notes/:notesId/export/pdf`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `notesId` (required): Notes UUID

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/notes/660e8400-e29b-41d4-a716-446655440001/export/pdf \
  -H "Authorization: Bearer <token>" \
  -o notes.pdf
```

**Response**: PDF file download

**Error Responses**:
- 401: Authentication required
- 404: Notes not found
- 500: Export failed
- 429: Too many requests

---

### 9. Copy Notes

Copy notes to clipboard (returns formatted text).

**Endpoint**: `GET /api/note-generator/notes/:notesId/copy`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `notesId` (required): Notes UUID

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/notes/660e8400-e29b-41d4-a716-446655440001/copy \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "text": "# Cell Structure Study Notes\n\n## Summary\nComprehensive overview...",
    "message": "Notes copied to clipboard"
  }
}
```

**Error Responses**:
- 401: Authentication required
- 404: Notes not found
- 429: Too many requests

---

### 10. Get Export History

Get export history for the authenticated user.

**Endpoint**: `GET /api/note-generator/export/history`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/export/history \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "880e8400-e29b-41d4-a716-446655440004",
      "note_id": "660e8400-e29b-41d4-a716-446655440001",
      "user_id": "770e8400-e29b-41d4-a716-446655440002",
      "export_type": "pdf",
      "file_path": "/exports/notes_660e8400.pdf",
      "file_size": 123456,
      "export_time_ms": 3000,
      "exported_at": "2024-01-15T10:40:00Z"
    }
  ]
}
```

**Error Responses**:
- 401: Authentication required
- 429: Too many requests

---

### 11. Get User Files

Get all uploaded files for the authenticated user.

**Endpoint**: `GET /api/note-generator/files`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/files \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "original_filename": "document.pdf",
      "file_type": "pdf",
      "file_size": 1234567,
      "processing_status": "completed",
      "is_valid": 1,
      "content_type": "lecture",
      "subject": "biology",
      "confidence_score": 97,
      "uploaded_at": "2024-01-15T10:30:00Z",
      "processed_at": "2024-01-15T10:30:20Z"
    }
  ]
}
```

**Error Responses**:
- 401: Authentication required
- 429: Too many requests

---

## Rate Limiting

### Rate Limits by Endpoint

| Endpoint | Limit | Window |
|----------|-------|--------|
| Upload | 10 requests | 15 minutes |
| Generate Notes | 20 requests | 15 minutes |
| General Endpoints | 100 requests | 15 minutes |

### Rate Limit Headers

Rate limit information is included in response headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642234567
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## Enterprise Features

### 12. AI Provider Management

Manage AI provider settings and switching.

**Endpoint**: `GET /api/note-generator/ai/providers`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 50 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/ai/providers \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "currentProvider": "openai",
    "availableProviders": [
      {
        "name": "openai",
        "configured": true,
        "healthy": true
      },
      {
        "name": "gemini",
        "configured": false,
        "healthy": false
      },
      {
        "name": "claude",
        "configured": false,
        "healthy": false
      },
      {
        "name": "mock",
        "configured": true,
        "healthy": true
      }
    ]
  }
}
```

---

### 13. Switch AI Provider

Switch to a different AI provider.

**Endpoint**: `POST /api/note-generator/ai/providers/switch`

**Headers**:
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Body**:
```json
{
  "provider": "openai"
}
```

**Rate Limit**: 20 requests per 15 minutes

**Example Request**:
```bash
curl -X POST https://api.vibelearn.ai/api/note-generator/ai/providers/switch \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"provider":"openai"}'
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "previousProvider": "mock",
    "currentProvider": "openai",
    "message": "Provider switched successfully"
  }
}
```

---

### 14. Generate Visual Learning Elements

Generate mind maps, flowcharts, diagrams, and tables.

**Endpoint**: `POST /api/note-generator/file/:fileId/visuals`

**Headers**:
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Parameters**:
- `fileId` (required): File UUID

**Body**:
```json
{
  "visualTypes": ["mindMap", "flowchart", "diagram", "table"],
  "format": "json"
}
```

**Visual Types**:
- `mindMap`: Concept mind map
- `flowchart`: Process flowchart
- `diagram`: Various diagrams (timeline, comparison, etc.)
- `table`: Data tables

**Format Options**:
- `json`: JSON format
- `mermaid`: Mermaid format
- `html`: HTML format
- `svg`: SVG format

**Rate Limit**: 30 requests per 15 minutes

**Example Request**:
```bash
curl -X POST https://api.vibelearn.ai/api/note-generator/file/550e8400-e29b-41d4-a716-446655440000/visuals \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"visualTypes":["mindMap","flowchart"],"format":"mermaid"}'
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "visuals": [
      {
        "type": "mindMap",
        "data": {
          "id": "mindmap_123",
          "structure": "hierarchical",
          "centralNode": { ... },
          "branches": [ ... ]
        },
        "format": "mermaid",
        "mermaid": "mindmap\n  root((Central Concept))\n    Branch 1\n    Branch 2"
      },
      {
        "type": "flowchart",
        "data": {
          "id": "flowchart_456",
          "type": "flowchart",
          "nodes": [ ... ],
          "edges": [ ... ]
        },
        "format": "mermaid",
        "mermaid": "flowchart TD\n  A[Start] --> B[Process]"
      }
    ],
    "statistics": {
      "total": 2,
      "byType": {
        "mindMap": 1,
        "flowchart": 1
      },
      "averageConfidence": 85
    }
  }
}
```

---

### 15. Get Job Status

Check the status of background jobs.

**Endpoint**: `GET /api/note-generator/jobs/:jobId/status`

**Headers**:
- `Authorization: Bearer <token>`

**Parameters**:
- `jobId` (required): Job ID from queue system

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/jobs/123456/status \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "123456",
    "state": "completed",
    "progress": 100,
    "data": {
      "fileId": "550e8400-e29b-41d4-a716-446655440000",
      "type": "note-generation"
    },
    "processedOn": "2024-01-15T10:30:00Z",
    "finishedOn": "2024-01-15T10:30:20Z"
  }
}
```

**Job States**:
- `waiting`: Job waiting in queue
- `active`: Job currently processing
- `completed`: Job completed successfully
- `failed`: Job failed

---

### 16. Get Queue Statistics

Get statistics for background job queues.

**Endpoint**: `GET /api/note-generator/queues/stats`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 50 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/queues/stats \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "processing": {
      "waiting": 5,
      "active": 2,
      "completed": 150,
      "failed": 3,
      "delayed": 0,
      "total": 160
    },
    "noteGeneration": {
      "waiting": 3,
      "active": 1,
      "completed": 200,
      "failed": 5,
      "delayed": 0,
      "total": 209
    },
    "export": {
      "waiting": 1,
      "active": 0,
      "completed": 300,
      "failed": 2,
      "delayed": 0,
      "total": 303
    }
  }
}
```

---

### 17. Get Storage Statistics

Get statistics for file storage systems.

**Endpoint**: `GET /api/note-generator/storage/stats`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 50 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/storage/stats \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "primary": "local",
    "backends": {
      "local": {
        "type": "local",
        "uploadCount": 150,
        "exportCount": 300,
        "uploadSize": 524288000,
        "exportSize": 1048576000,
        "totalSize": 1572864000,
        "baseDir": "./storage"
      },
      "cloud": {
        "type": "s3",
        "uploadCount": 0,
        "exportCount": 0,
        "totalSize": 0,
        "bucket": "vibelearn-storage",
        "region": "us-east-1"
      }
    }
  }
}
```

---

### 18. Security Health Check

Check the health status of security systems.

**Endpoint**: `GET /api/note-generator/security/health`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/security/health \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "initialized": true,
    "scanners": {
      "virus": {
        "enabled": true,
        "scannerType": "clamav",
        "status": "healthy",
        "version": "ClamAV 0.103.0"
      },
      "promptInjection": {
        "enabled": true,
        "confidenceThreshold": 70,
        "patternCount": 16,
        "status": "healthy"
      },
      "abuse": {
        "enabled": true,
        "activeUsers": 25,
        "thresholds": {
          "maxRequestsPerMinute": 30,
          "maxFilesPerHour": 20
        },
        "status": "healthy"
      }
    },
    "overall": "healthy"
  }
}
```

---

### 19. Cache Statistics

Get Redis cache statistics.

**Endpoint**: `GET /api/note-generator/cache/stats`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 100 requests per 15 minutes

**Example Request**:
```bash
curl https://api.vibelearn.ai/api/note-generator/cache/stats \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "enabled": true,
    "initialized": true,
    "dbSize": 1523,
    "info": {
      "keyspace_hits": "4521",
      "keyspace_misses": "234",
      "used_memory_human": "45.23M",
      "used_memory_peak_human": "52.10M"
    }
  }
}
```

---

### 20. Flush Cache

Flush all cached data (admin only).

**Endpoint**: `POST /api/note-generator/cache/flush`

**Headers**:
- `Authorization: Bearer <token>`

**Rate Limit**: 5 requests per hour

**Example Request**:
```bash
curl -X POST https://api.vibelearn.ai/api/note-generator/cache/flush \
  -H "Authorization: Bearer <token>"
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "Cache flushed successfully"
  }
}
```

---

## Webhooks (Future)

Webhook notifications for:
- File processing completed
- Notes generation completed
- Export completed
- Job status changes

---

## SDK Integration

### JavaScript/TypeScript

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://api.vibelearn.ai',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// Upload file
const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/api/note-generator/upload', formData);
  return response.data;
};

// Generate notes
const generateNotes = async (fileId: string, mode: string) => {
  const response = await api.post(`/api/note-generator/file/${fileId}/generate`, {
    mode,
    pageCount: 0
  });
  return response.data;
};
```

### Python

```python
import requests

API_BASE = 'https://api.vibelearn.ai'
headers = {'Authorization': f'Bearer {token}'}

# Upload file
def upload_file(file_path):
    with open(file_path, 'rb') as f:
        response = requests.post(
            f'{API_BASE}/api/note-generator/upload',
            headers=headers,
            files={'file': f}
        )
    return response.json()

# Generate notes
def generate_notes(file_id, mode='summary'):
    response = requests.post(
        f'{API_BASE}/api/note-generator/file/{file_id}/generate',
        headers=headers,
        json={'mode': mode, 'pageCount': 0}
    )
    return response.json()
```

---

## Support

For API support, contact: api-support@vibelearn.ai
