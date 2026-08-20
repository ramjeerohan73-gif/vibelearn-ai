import fs from 'fs';
import mammoth from 'mammoth';

/**
 * Extract text and structure from DOCX files
 */
export async function extractDOCX(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const result = await mammoth.extractRawText({ buffer: dataBuffer });
    const htmlResult = await mammoth.convertToHtml({ buffer: dataBuffer });

    return {
      text: result.value,
      html: htmlResult.value,
      wordCount: result.value.split(/\s+/).length,
      headings: extractHeadingsFromHTML(htmlResult.value),
      tables: extractTablesFromHTML(htmlResult.value)
    };
  } catch (error) {
    console.error('DOCX extraction error:', error);
    throw new Error('Failed to extract DOCX content');
  }
}

/**
 * Extract headings from HTML content
 */
function extractHeadingsFromHTML(html) {
  const headingRegex = /<h([1-6])[^>]*>(.*?)<\/h\1>/gi;
  const headings = [];
  let match;

  while ((match = headingRegex.exec(html)) !== null) {
    headings.push({
      text: match[2].replace(/<[^>]*>/g, '').trim(),
      level: parseInt(match[1])
    });
  }

  return headings;
}

/**
 * Extract tables from HTML content
 */
function extractTablesFromHTML(html) {
  const tableRegex = /<table[^>]*>(.*?)<\/table>/gis;
  const tables = [];
  let match;

  while ((match = tableRegex.exec(html)) !== null) {
    tables.push(match[0]);
  }

  return tables;
}
