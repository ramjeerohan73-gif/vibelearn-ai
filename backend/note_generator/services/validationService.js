import { validateEducationalContent } from '../ai/openaiService.js';
import { query, execute } from '../../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Validate uploaded file for educational content
 */
export async function validateUploadedFile(fileId, filePath, filename, userId) {
  try {
    // Update status to validating
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
      ['validating', fileId]
    );

    // Read file content for validation
    const fs = await import('fs');
    let content = '';
    
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch (error) {
      // If file is binary, use a placeholder
      content = '[Binary file content]';
    }

    // Validate using AI
    const validationResult = await validateEducationalContent(content, filename);

    // Update file record with validation results
    await execute(
      `UPDATE uploaded_files SET 
        is_valid = $1,
        validation_reason = $2,
        content_type = $3,
        subject = $4,
        confidence_score = $5,
        educational_probability = $6,
        lecture_probability = $7,
        spam_probability = $8,
        nsfw_probability = $9,
        student_material_score = $10,
        processing_status = $11,
        updated_at = datetime("now")
       WHERE id = $12`,
      [
        validationResult.valid ? 1 : 0,
        validationResult.reason || '',
        validationResult.content_type || '',
        validationResult.subject || '',
        validationResult.confidence || 0,
        validationResult.educational_probability || 0,
        validationResult.lecture_probability || 0,
        validationResult.spam_probability || 0,
        validationResult.nsfw_probability || 0,
        validationResult.student_material_score || 0,
        validationResult.valid ? 'extracting' : 'rejected',
        fileId
      ]
    );

    return validationResult;
  } catch (error) {
    console.error('Validation service error:', error);
    
    // Update status to failed
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, error_message = $2, updated_at = datetime("now") WHERE id = $3',
      ['failed', error.message, fileId]
    );
    
    throw error;
  }
}

/**
 * Get validation result for a file
 */
export async function getValidationResult(fileId) {
  try {
    const result = await query(
      'SELECT * FROM uploaded_files WHERE id = $1',
      [fileId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const file = result.rows[0];

    return {
      valid: file.is_valid === 1,
      content_type: file.content_type,
      subject: file.subject,
      confidence: file.confidence_score,
      educational_probability: file.educational_probability,
      lecture_probability: file.lecture_probability,
      spam_probability: file.spam_probability,
      nsfw_probability: file.nsfw_probability,
      student_material_score: file.student_material_score,
      reason: file.validation_reason,
      processing_status: file.processing_status
    };
  } catch (error) {
    console.error('Get validation result error:', error);
    throw error;
  }
}
