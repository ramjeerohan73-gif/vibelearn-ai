/**
 * Large PDF Processor Service
 * Handles background processing of large PDFs with progress indicators
 */

import { extractTextFromFile, cleanText, extractQuestionsRegex } from './documentProcessor.js';

/**
 * Process large PDF with background processing and progress tracking
 * @param {File} file - The PDF file to process
 * @param {Function} onProgress - Callback function for progress updates
 * @returns {Promise<Object>} - Processing result with questions
 */
export async function processLargePDF(file, onProgress) {
  try {
    // Validate file size (max 50MB for large PDFs)
    if (file.size > 50 * 1024 * 1024) {
      throw new Error('File size exceeds 50MB limit for large PDF processing');
    }

    if (onProgress) {
      onProgress({
        stage: 'extracting',
        progress: 0,
        message: 'Extracting text from PDF...'
      });
    }

    const text = await extractTextFromFile(file);
    const totalLength = text.length;
    
    if (onProgress) {
      onProgress({
        stage: 'extracting',
        progress: 100,
        message: `Extracted ${totalLength.toLocaleString()} characters`
      });
    }

    // Process in chunks for better performance
    const chunkSize = 10000; // 10k characters per chunk
    const chunks = [];
    
    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.substring(i, i + chunkSize));
    }

    if (onProgress) {
      onProgress({
        stage: 'processing',
        progress: 0,
        message: `Processing ${chunks.length} chunks...`
      });
    }

    const results = [];
    for (let i = 0; i < chunks.length; i++) {
      const progress = ((i + 1) / chunks.length) * 100;
      
      if (onProgress) {
        onProgress({
          stage: 'processing',
          progress: Math.round(progress),
          message: `Processing chunk ${i + 1} of ${chunks.length}`
        });
      }

      // Process chunk with regex extraction (faster than AI for large files)
      const cleanedText = cleanText(chunks[i]);
      const chunkQuestions = extractQuestionsRegex(cleanedText);
      results.push(chunkQuestions);

      // Small delay to prevent blocking event loop
      await new Promise(resolve => setTimeout(resolve, 5));
    }

    // Merge results and remove duplicates
    const mergedQuestions = mergeQuestionResults(results);

    if (onProgress) {
      onProgress({
        stage: 'completed',
        progress: 100,
        message: `Processing complete. Found ${mergedQuestions.length} questions.`
      });
    }

    return {
      success: true,
      questions: mergedQuestions,
      totalQuestions: mergedQuestions.length,
      totalCharacters: totalLength,
      chunksProcessed: chunks.length
    };
  } catch (error) {
    console.error('Large PDF processing error:', error);
    
    if (onProgress) {
      onProgress({
        stage: 'error',
        progress: 0,
        message: `Error: ${error.message}`
      });
    }
    
    throw new Error(`Failed to process large PDF: ${error.message}`);
  }
}

/**
 * Process a single chunk of text
 */
async function processChunk(chunk) {
  const cleanedText = cleanText(chunk);
  const questions = extractQuestionsRegex(cleanedText);
  return questions;
}

/**
 * Merge question results from multiple chunks
 */
function mergeQuestionResults(results) {
  const allQuestions = [];
  let questionCounter = 1;
  
  results.forEach(chunkResult => {
    chunkResult.forEach(q => {
      allQuestions.push({
        ...q,
        questionNumber: questionCounter++
      });
    });
  });
  
  // Remove duplicates based on question text
  const uniqueQuestions = [];
  const seen = new Set();
  
  for (const question of allQuestions) {
    const normalized = question.question.toLowerCase().trim();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueQuestions.push(question);
    }
  }
  
  return uniqueQuestions;
}

/**
 * Estimate processing time for a file
 * @param {number} fileSize - File size in bytes
 * @returns {Object} - Estimated time in seconds and recommended approach
 */
export function estimateProcessingTime(fileSize) {
  const sizeMB = fileSize / (1024 * 1024);
  
  if (sizeMB < 1) {
    return {
      estimatedSeconds: 5,
      approach: 'standard',
      message: 'Standard processing recommended'
    };
  } else if (sizeMB < 5) {
    return {
      estimatedSeconds: 15,
      approach: 'standard',
      message: 'Standard processing with progress indicators'
    };
  } else if (sizeMB < 20) {
    return {
      estimatedSeconds: 45,
      approach: 'chunked',
      message: 'Chunked processing recommended'
    };
  } else {
    return {
      estimatedSeconds: 120,
      approach: 'background',
      message: 'Background processing recommended for large files'
    };
  }
}

/**
 * Validate if file should use large PDF processing
 * @param {File} file - The file to validate
 * @returns {boolean} - Whether to use large PDF processing
 */
export function shouldUseLargePDFProcessing(file) {
  const sizeMB = file.size / (1024 * 1024);
  return sizeMB > 2; // Use large PDF processing for files > 2MB
}
