import { generateNotes, generateCrashNotes, generateLearningEnhancements } from '../ai/noteGenerator.js';
import { scoreNoteQuality, checkHallucinations, needsRegeneration } from '../ai/qualityScorer.js';
import { query, execute } from '../../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generate study notes
 */
export async function generateStudyNotes(fileId, userId, mode = 'summary', pageCount = 0) {
  const startTime = Date.now();
  let regenerationCount = 0;
  const maxRegenerations = 3;

  try {
    // Get extracted content
    const contentResult = await query(
      'SELECT * FROM extracted_content WHERE file_id = $1',
      [fileId]
    );

    if (contentResult.rows.length === 0) {
      throw new Error('No extracted content found for this file');
    }

    const extractedContent = contentResult.rows[0];

    // Get classification
    const classificationResult = await query(
      'SELECT * FROM lecture_intelligence WHERE file_id = $1',
      [fileId]
    );

    if (classificationResult.rows.length === 0) {
      throw new Error('No classification found for this file');
    }

    const classification = classificationResult.rows[0];

    // Generate notes with quality loop
    let notes;
    let qualityScore;
    let qualityAssessment;

    do {
      // Generate notes
      if (mode === 'crash') {
        notes = await generateCrashNotes(extractedContent.raw_text, classification);
      } else {
        notes = await generateNotes(extractedContent.raw_text, classification, mode, pageCount);
      }

      // Score quality
      qualityAssessment = await scoreNoteQuality(notes, extractedContent.raw_text);
      qualityScore = qualityAssessment.quality_score;

      // Check for hallucinations
      const hallucinationCheck = await checkHallucinations(
        JSON.stringify(notes),
        extractedContent.raw_text
      );

      // If hallucinations detected or quality too low, regenerate
      if (hallucinationCheck.has_hallucinations || needsRegeneration(qualityScore)) {
        regenerationCount++;
        if (regenerationCount >= maxRegenerations) {
          console.warn(`Max regeneration attempts reached for file ${fileId}`);
          break;
        }
      }
    } while (needsRegeneration(qualityScore) && regenerationCount < maxRegenerations);

    // Generate learning enhancements
    const learningEnhancements = await generateLearningEnhancements(
      extractedContent.raw_text,
      classification
    );

    // Store generated notes
    const notesId = uuidv4();
    const generationTime = Date.now() - startTime;

    await execute(
      `INSERT INTO generated_notes (
        id, file_id, user_id, note_mode, page_count, title, summary, content, html_content,
        flowcharts, mind_maps, tables, comparison_charts, timelines, process_diagrams,
        important_concepts, likely_exam_questions, revision_points, common_mistakes, memory_tricks,
        quality_score, coverage_score, accuracy_score, readability_score, exam_readiness_score,
        visual_quality_score, compression_efficiency_score, regeneration_count, generation_time_ms,
        status, generated_at, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9,
        $10, $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25,
        $26, $27, $28, $29,
        $30, datetime("now"), datetime("now"), datetime("now")
      )`,
      [
        notesId,
        fileId,
        userId,
        mode,
        pageCount,
        notes.title || '',
        notes.summary || '',
        notes.content || '',
        notes.content || '', // Will be converted to HTML properly
        JSON.stringify(notes.flowcharts || []),
        JSON.stringify(notes.mind_maps || []),
        JSON.stringify(notes.tables || []),
        JSON.stringify(notes.comparison_charts || []),
        JSON.stringify(notes.timelines || []),
        JSON.stringify(notes.process_diagrams || []),
        JSON.stringify(notes.important_concepts || []),
        JSON.stringify(notes.likely_exam_questions || []),
        JSON.stringify(notes.revision_points || []),
        JSON.stringify(notes.common_mistakes || []),
        JSON.stringify(notes.memory_tricks || []),
        qualityScore,
        qualityAssessment.coverage_score,
        qualityAssessment.accuracy_score,
        qualityAssessment.readability_score,
        qualityAssessment.exam_readiness_score,
        qualityAssessment.visual_quality_score,
        qualityAssessment.compression_efficiency_score,
        regenerationCount,
        generationTime,
        'completed'
      ]
    );

    // Update file status to completed
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, processed_at = datetime("now"), updated_at = datetime("now") WHERE id = $2',
      ['completed', fileId]
    );

    return {
      notesId,
      notes,
      qualityScore,
      qualityAssessment,
      learningEnhancements,
      regenerationCount,
      generationTime
    };
  } catch (error) {
    console.error('Note generation service error:', error);
    
    // Update status to failed
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, error_message = $2, updated_at = datetime("now") WHERE id = $3',
      ['failed', error.message, fileId]
    );
    
    throw error;
  }
}

/**
 * Get generated notes
 */
export async function getGeneratedNotes(notesId) {
  try {
    const result = await query(
      'SELECT * FROM generated_notes WHERE id = $1',
      [notesId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const notes = result.rows[0];

    return {
      id: notes.id,
      file_id: notes.file_id,
      user_id: notes.user_id,
      note_mode: notes.note_mode,
      page_count: notes.page_count,
      title: notes.title,
      summary: notes.summary,
      content: notes.content,
      html_content: notes.html_content,
      flowcharts: JSON.parse(notes.flowcharts || '[]'),
      mind_maps: JSON.parse(notes.mind_maps || '[]'),
      tables: JSON.parse(notes.tables || '[]'),
      comparison_charts: JSON.parse(notes.comparison_charts || '[]'),
      timelines: JSON.parse(notes.timelines || '[]'),
      process_diagrams: JSON.parse(notes.process_diagrams || '[]'),
      important_concepts: JSON.parse(notes.important_concepts || '[]'),
      likely_exam_questions: JSON.parse(notes.likely_exam_questions || '[]'),
      revision_points: JSON.parse(notes.revision_points || '[]'),
      common_mistakes: JSON.parse(notes.common_mistakes || '[]'),
      memory_tricks: JSON.parse(notes.memory_tricks || '[]'),
      quality_score: notes.quality_score,
      coverage_score: notes.coverage_score,
      accuracy_score: notes.accuracy_score,
      readability_score: notes.readability_score,
      exam_readiness_score: notes.exam_readiness_score,
      visual_quality_score: notes.visual_quality_score,
      compression_efficiency_score: notes.compression_efficiency_score,
      regeneration_count: notes.regeneration_count,
      generation_time_ms: notes.generation_time_ms,
      status: notes.status,
      generated_at: notes.generated_at
    };
  } catch (error) {
    console.error('Get generated notes error:', error);
    throw error;
  }
}

/**
 * Get all notes for a file
 */
export async function getNotesByFile(fileId) {
  try {
    const result = await query(
      'SELECT * FROM generated_notes WHERE file_id = $1 ORDER BY created_at DESC',
      [fileId]
    );

    return result.rows.map(notes => ({
      id: notes.id,
      note_mode: notes.note_mode,
      page_count: notes.page_count,
      title: notes.title,
      summary: notes.summary,
      quality_score: notes.quality_score,
      status: notes.status,
      generated_at: notes.generated_at
    }));
  } catch (error) {
    console.error('Get notes by file error:', error);
    throw error;
  }
}

/**
 * Regenerate notes with different mode
 */
export async function regenerateNotes(notesId, newMode, newPageCount) {
  try {
    const notesResult = await query(
      'SELECT * FROM generated_notes WHERE id = $1',
      [notesId]
    );

    if (notesResult.rows.length === 0) {
      throw new Error('Notes not found');
    }

    const notes = notesResult.rows[0];

    // Generate new notes
    return await generateStudyNotes(
      notes.file_id,
      notes.user_id,
      newMode,
      newPageCount
    );
  } catch (error) {
    console.error('Regenerate notes error:', error);
    throw error;
  }
}
