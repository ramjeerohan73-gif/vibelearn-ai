import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { generateUniqueFilename, getFileType, getMimeType, ensureUploadDir, deleteFile } from '../utils/fileHelpers.js';
import { validateUploadedFile, getValidationResult } from '../services/validationService.js';
import { extractFileContent, analyzeContent, getAnalysisResults } from '../services/extractionService.js';
import { generateStudyNotes, getGeneratedNotes, getNotesByFile, regenerateNotes } from '../services/generationService.js';
import { exportToPDF, copyNotesToClipboard, getExportHistory } from '../export/pdfExporter.js';
import { query, execute } from '../../config/database.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    ensureUploadDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = generateUniqueFilename(file.originalname);
    cb(null, uniqueFilename);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 // 50MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || 
      ['pdf', 'doc', 'docx', 'txt', 'ppt', 'pptx', 'jpg', 'png', 'webp', 'heic'];
    const fileType = getFileType(file.originalname);
    
    if (allowedTypes.includes(fileType)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  }
});

/**
 * Upload file endpoint
 */
export async function uploadFile(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const fileId = uuidv4();
    const fileType = getFileType(req.file.originalname);
    const mimeType = getMimeType(req.file.originalname);

    // Store file record in database
    await execute(
      `INSERT INTO uploaded_files (
        id, user_id, original_filename, stored_filename, file_path, file_size, 
        file_type, mime_type, processing_status, uploaded_at, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, datetime("now"), datetime("now"), datetime("now"))`,
      [
        fileId,
        req.user.id,
        req.file.originalname,
        req.file.filename,
        req.file.path,
        req.file.size,
        fileType,
        mimeType,
        'pending'
      ]
    );

    // Start validation process asynchronously
    validateUploadedFile(fileId, req.file.path, req.file.originalname, req.user.id)
      .then(async (validationResult) => {
        if (validationResult.valid) {
          // Continue with extraction
          try {
            await extractFileContent(fileId, req.file.path);
          } catch (error) {
            console.error('Extraction error:', error);
          }
        } else {
          // Delete invalid file
          deleteFile(req.file.path);
        }
      })
      .catch(error => {
        console.error('Validation error:', error);
      });

    res.status(200).json({
      success: true,
      data: {
        fileId,
        filename: req.file.originalname,
        fileSize: req.file.size,
        fileType,
        status: 'validating'
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: 'File upload failed'
    });
  }
}

/**
 * Get file status endpoint
 */
export async function getFileStatus(req, res) {
  try {
    const { fileId } = req.params;

    const result = await query(
      'SELECT * FROM uploaded_files WHERE id = $1',
      [fileId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    const file = result.rows[0];

    res.status(200).json({
      success: true,
      data: {
        fileId: file.id,
        filename: file.original_filename,
        fileType: file.file_type,
        processingStatus: file.processing_status,
        isValid: file.is_valid === 1,
        validationReason: file.validation_reason,
        contentType: file.content_type,
        subject: file.subject,
        confidenceScore: file.confidence_score,
        studentMaterialScore: file.student_material_score,
        uploadedAt: file.uploaded_at,
        processedAt: file.processed_at
      }
    });
  } catch (error) {
    console.error('Get file status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get file status'
    });
  }
}

/**
 * Get analysis results endpoint
 */
export async function getAnalysis(req, res) {
  try {
    const { fileId } = req.params;

    const analysis = await getAnalysisResults(fileId);

    if (!analysis.classification) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found or not completed'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        classification: {
          subject: analysis.classification.subject,
          topic: analysis.classification.topic,
          chapter: analysis.classification.chapter,
          difficulty: analysis.classification.difficulty,
          academicLevel: analysis.classification.academic_level,
          overallConfidence: analysis.classification.overall_confidence
        },
        questions: {
          totalQuestions: analysis.questions.total_questions,
          mcqCount: analysis.questions.mcq_count,
          shortQuestionCount: analysis.questions.short_question_count,
          longQuestionCount: analysis.questions.long_question_count,
          showPageSelector: analysis.questions.show_page_selector === 1
        },
        knowledgeGraph: {
          concepts: JSON.parse(analysis.knowledgeGraph.concepts || '[]'),
          relationships: JSON.parse(analysis.knowledgeGraph.relationships || '[]')
        }
      }
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get analysis results'
    });
  }
}

/**
 * Generate notes endpoint
 */
export async function generateNotes(req, res) {
  try {
    const { fileId } = req.params;
    const { mode = 'summary', pageCount = 0 } = req.body;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Validate mode
    const validModes = ['summary', 'exam', 'revision', 'detailed', 'crash'];
    if (!validModes.includes(mode)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid note mode'
      });
    }

    // Validate page count if provided
    if (pageCount > 0 && ![2, 5, 10, 15, 20].includes(pageCount)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid page count. Must be 2, 5, 10, 15, or 20'
      });
    }

    // Generate notes
    const result = await generateStudyNotes(fileId, req.user.id, mode, pageCount);

    res.status(200).json({
      success: true,
      data: {
        notesId: result.notesId,
        notes: result.notes,
        qualityScore: result.qualityScore,
        qualityAssessment: result.qualityAssessment,
        learningEnhancements: result.learningEnhancements,
        regenerationCount: result.regenerationCount,
        generationTime: result.generationTime
      }
    });
  } catch (error) {
    console.error('Generate notes error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate notes'
    });
  }
}

/**
 * Get notes endpoint
 */
export async function getNotes(req, res) {
  try {
    const { notesId } = req.params;

    const notes = await getGeneratedNotes(notesId);

    if (!notes) {
      return res.status(404).json({
        success: false,
        error: 'Notes not found'
      });
    }

    res.status(200).json({
      success: true,
      data: notes
    });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get notes'
    });
  }
}

/**
 * Get notes by file endpoint
 */
export async function getNotesByFileId(req, res) {
  try {
    const { fileId } = req.params;

    const notes = await getNotesByFile(fileId);

    res.status(200).json({
      success: true,
      data: notes
    });
  } catch (error) {
    console.error('Get notes by file error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get notes'
    });
  }
}

/**
 * Regenerate notes endpoint
 */
export async function regenerateNotesEndpoint(req, res) {
  try {
    const { notesId } = req.params;
    const { mode, pageCount } = req.body;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const result = await regenerateNotes(notesId, mode, pageCount);

    res.status(200).json({
      success: true,
      data: {
        notesId: result.notesId,
        notes: result.notes,
        qualityScore: result.qualityScore,
        generationTime: result.generationTime
      }
    });
  } catch (error) {
    console.error('Regenerate notes error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to regenerate notes'
    });
  }
}

/**
 * Export to PDF endpoint
 */
export async function exportPDF(req, res) {
  try {
    const { notesId } = req.params;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const result = await exportToPDF(notesId, req.user.id);

    // Send file
    res.download(result.filePath, `vibelearn_notes_${notesId}.pdf`, (err) => {
      if (err) {
        console.error('PDF download error:', err);
      }
      // Clean up file after download
      setTimeout(() => {
        deleteFile(result.filePath);
      }, 60000); // Delete after 1 minute
    });
  } catch (error) {
    console.error('Export PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export PDF'
    });
  }
}

/**
 * Copy notes endpoint
 */
export async function copyNotes(req, res) {
  try {
    const { notesId } = req.params;

    const notes = await getGeneratedNotes(notesId);

    if (!notes) {
      return res.status(404).json({
        success: false,
        error: 'Notes not found'
      });
    }

    const formattedText = copyNotesToClipboard(notes);

    res.status(200).json({
      success: true,
      data: {
        text: formattedText,
        message: 'Notes copied to clipboard'
      }
    });
  } catch (error) {
    console.error('Copy notes error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to copy notes'
    });
  }
}

/**
 * Get export history endpoint
 */
export async function getExportHistoryEndpoint(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const history = await getExportHistory(req.user.id);

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Get export history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get export history'
    });
  }
}

/**
 * Get user's uploaded files endpoint
 */
export async function getUserFiles(req, res) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const result = await query(
      `SELECT id, original_filename, file_type, file_size, processing_status, 
              is_valid, content_type, subject, confidence_score, uploaded_at, processed_at
       FROM uploaded_files 
       WHERE user_id = $1 
       ORDER BY uploaded_at DESC 
       LIMIT 50`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user files'
    });
  }
}

// Export upload middleware
export const uploadMiddleware = upload.single('file');
