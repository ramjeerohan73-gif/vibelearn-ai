import fs from 'fs';
import pdfParse from 'pdf-parse';

/**
 * Extract text and metadata from PDF files
 */
export async function extractPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);

    return {
      text: data.text,
      pages: data.numpages,
      info: data.info,
      metadata: data.metadata,
      version: data.version,
      wordCount: data.text.split(/\s+/).length,
      tables: [], // Will be enhanced with PDFPlumber if needed
      headings: extractHeadings(data.text)
    };
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('Failed to extract PDF content');
  }
}

/**
 * Extract headings from text based on font patterns and structure
 */
function extractHeadings(text) {
  const lines = text.split('\n');
  const headings = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    // Simple heading detection: all caps, short lines, numbered sections
    if (trimmed.length > 0 && trimmed.length < 100) {
      if (trimmed === trimmed.toUpperCase() && trimmed.length < 50) {
        headings.push({ text: trimmed, level: 1, line: index });
      } else if (/^(Chapter|Section|Part|Unit)\s+\d+/i.test(trimmed)) {
        headings.push({ text: trimmed, level: 1, line: index });
      } else if (/^\d+\.\s+/.test(trimmed)) {
        headings.push({ text: trimmed, level: 2, line: index });
      }
    }
  });

  return headings;
}
