import fs from 'fs';
import { extractPDF } from './pdfExtractor.js';
import { extractDOCX } from './docxExtractor.js';
import { extractPPTX } from './pptxExtractor.js';
import { extractTextFromImage, extractTextFromHEIC } from './imageOCR.js';
import { getFileType } from '../utils/fileHelpers.js';

/**
 * Main content extraction orchestrator
 * Routes to appropriate extractor based on file type
 */
export async function extractContent(filePath, fileType) {
  try {
    let extractedData;

    switch (fileType) {
      case 'pdf':
        extractedData = await extractPDF(filePath);
        break;
      case 'docx':
        extractedData = await extractDOCX(filePath);
        break;
      case 'doc':
        // For DOC files, we might need a different approach
        extractedData = await extractDOCX(filePath); // Try DOCX extraction as fallback
        break;
      case 'pptx':
      case 'ppt':
        extractedData = await extractPPTX(filePath);
        break;
      case 'txt':
        extractedData = await extractTXT(filePath);
        break;
      case 'image':
        extractedData = await extractTextFromImage(filePath);
        break;
      case 'heic':
        extractedData = await extractTextFromHEIC(filePath);
        break;
      default:
        throw new Error(`Unsupported file type: ${fileType}`);
    }

    // Post-process extracted content
    return postProcessContent(extractedData);
  } catch (error) {
    console.error('Content extraction error:', error);
    throw error;
  }
}

/**
 * Extract content from plain text files
 */
async function extractTXT(filePath) {
  try {
    const text = fs.readFileSync(filePath, 'utf-8');
    return {
      text: text,
      wordCount: text.split(/\s+/).length,
      headings: extractHeadingsFromText(text),
      tables: []
    };
  } catch (error) {
    console.error('TXT extraction error:', error);
    throw new Error('Failed to extract TXT content');
  }
}

/**
 * Extract headings from plain text
 */
function extractHeadingsFromText(text) {
  const lines = text.split('\n');
  const headings = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.length > 0 && trimmed.length < 100) {
      if (trimmed === trimmed.toUpperCase() && trimmed.length < 50) {
        headings.push({ text: trimmed, level: 1, line: index });
      } else if (/^(Chapter|Section|Part|Unit)\s+\d+/i.test(trimmed)) {
        headings.push({ text: trimmed, level: 1, line: index });
      }
    }
  });

  return headings;
}

/**
 * Post-process extracted content
 */
function postProcessContent(data) {
  // Clean up text
  let cleanedText = data.text || '';
  
  // Remove excessive whitespace
  cleanedText = cleanedText.replace(/\s+/g, ' ').trim();
  
  // Remove page numbers and headers/footers (basic pattern)
  cleanedText = cleanedText.replace(/^\d+\s*$/gm, '');
  
  return {
    ...data,
    text: cleanedText,
    wordCount: cleanedText.split(/\s+/).length
  };
}

/**
 * Extract content from file (auto-detect type)
 */
export async function extractFromFile(filePath) {
  const fileType = getFileType(filePath);
  return await extractContent(filePath, fileType);
}
