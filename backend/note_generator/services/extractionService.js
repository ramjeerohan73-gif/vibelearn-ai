import { extractFromFile } from '../processors/contentExtractor.js';
import { classifyLectureContent, detectQuestions, generateKnowledgeGraph } from '../ai/openaiService.js';
import { query, execute } from '../../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Extract content from uploaded file
 */
export async function extractFileContent(fileId, filePath) {
  try {
    // Update status to extracting
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
      ['extracting', fileId]
    );

    // Extract content
    const extractedData = await extractFromFile(filePath);

    // Store extracted content
    const contentId = uuidv4();
    await execute(
      `INSERT INTO extracted_content (id, file_id, raw_text, tables, headings, page_count, word_count, extracted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, datetime("now"))`,
      [
        contentId,
        fileId,
        extractedData.text || '',
        JSON.stringify(extractedData.tables || []),
        JSON.stringify(extractedData.headings || []),
        extractedData.pages || extractedData.wordCount > 0 ? 1 : 0,
        extractedData.wordCount || 0
      ]
    );

    // Update status to analyzing
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
      ['analyzing', fileId]
    );

    return {
      contentId,
      text: extractedData.text,
      wordCount: extractedData.wordCount,
      pageCount: extractedData.pages || 1
    };
  } catch (error) {
    console.error('Extraction service error:', error);
    
    // Update status to failed
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, error_message = $2, updated_at = datetime("now") WHERE id = $3',
      ['failed', error.message, fileId]
    );
    
    throw error;
  }
}

/**
 * Analyze extracted content (classification, question detection, knowledge graph)
 */
export async function analyzeContent(fileId, extractedText) {
  try {
    // Perform lecture intelligence classification
    const classification = await classifyLectureContent(extractedText);
    
    // Store lecture intelligence
    const intelligenceId = uuidv4();
    await execute(
      `INSERT INTO lecture_intelligence (id, file_id, subject, topic, chapter, difficulty, academic_level, subject_confidence, topic_confidence, overall_confidence, analyzed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, datetime("now"))`,
      [
        intelligenceId,
        fileId,
        classification.subject,
        classification.topic,
        classification.chapter,
        classification.difficulty,
        classification.academic_level,
        classification.subject_confidence,
        classification.topic_confidence,
        classification.overall_confidence
      ]
    );

    // Detect questions
    const questionDetection = await detectQuestions(extractedText);
    
    // Store question detection
    const questionId = uuidv4();
    await execute(
      `INSERT INTO question_detection (id, file_id, total_questions, mcq_count, short_question_count, long_question_count, past_paper_count, assignment_count, exam_question_count, practice_question_count, question_types, show_page_selector, detected_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, datetime("now"))`,
      [
        questionId,
        fileId,
        questionDetection.total_questions,
        questionDetection.mcq_count,
        questionDetection.short_question_count,
        questionDetection.long_question_count,
        questionDetection.past_paper_count,
        questionDetection.assignment_count,
        questionDetection.exam_question_count,
        questionDetection.practice_question_count,
        JSON.stringify(questionDetection.question_types),
        questionDetection.show_page_selector ? 1 : 0
      ]
    );

    // Generate knowledge graph
    const knowledgeGraph = await generateKnowledgeGraph(extractedText);
    
    // Store knowledge graph
    const graphId = uuidv4();
    await execute(
      `INSERT INTO knowledge_graph (id, file_id, nodes, edges, concepts, relationships, semantic_map)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        graphId,
        fileId,
        JSON.stringify(knowledgeGraph.nodes),
        JSON.stringify(knowledgeGraph.edges),
        JSON.stringify(knowledgeGraph.concepts),
        JSON.stringify(knowledgeGraph.relationships),
        JSON.stringify(knowledgeGraph.semantic_map)
      ]
    );

    // Update status to ready for generation
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
      ['generating', fileId]
    );

    return {
      classification,
      questionDetection,
      knowledgeGraph,
      showPageSelector: questionDetection.show_page_selector
    };
  } catch (error) {
    console.error('Content analysis error:', error);
    
    // Update status to failed
    await execute(
      'UPDATE uploaded_files SET processing_status = $1, error_message = $2, updated_at = datetime("now") WHERE id = $3',
      ['failed', error.message, fileId]
    );
    
    throw error;
  }
}

/**
 * Get analysis results for a file
 */
export async function getAnalysisResults(fileId) {
  try {
    const classificationResult = await query(
      'SELECT * FROM lecture_intelligence WHERE file_id = $1',
      [fileId]
    );

    const questionResult = await query(
      'SELECT * FROM question_detection WHERE file_id = $1',
      [fileId]
    );

    const graphResult = await query(
      'SELECT * FROM knowledge_graph WHERE file_id = $1',
      [fileId]
    );

    return {
      classification: classificationResult.rows[0] || null,
      questions: questionResult.rows[0] || null,
      knowledgeGraph: graphResult.rows[0] || null
    };
  } catch (error) {
    console.error('Get analysis results error:', error);
    throw error;
  }
}
