import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { execute } from '../../config/database.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Export notes to PDF
 */
export async function exportToPDF(notesId, userId) {
  const startTime = Date.now();
  
  try {
    // Get notes from database
    const notes = await getNotesForExport(notesId);
    
    if (!notes) {
      throw new Error('Notes not found');
    }

    // Create PDF document
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      bufferPages: true
    });

    // Generate output path
    const outputDir = path.join(process.cwd(), 'exports');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filename = `notes_${notesId}_${Date.now()}.pdf`;
    const outputPath = path.join(outputDir, filename);
    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    // Add branding
    addBranding(doc);

    // Add title
    addTitle(doc, notes.title || 'Study Notes');

    // Add summary
    if (notes.summary) {
      addSection(doc, 'Summary', notes.summary);
    }

    // Add main content
    if (notes.content) {
      addSection(doc, 'Notes', notes.content);
    }

    // Add important concepts
    if (notes.important_concepts && notes.important_concepts.length > 0) {
      addListSection(doc, 'Important Concepts', notes.important_concepts);
    }

    // Add exam questions
    if (notes.likely_exam_questions && notes.likely_exam_questions.length > 0) {
      addListSection(doc, 'Likely Exam Questions', notes.likely_exam_questions);
    }

    // Add revision points
    if (notes.revision_points && notes.revision_points.length > 0) {
      addListSection(doc, 'Revision Points', notes.revision_points);
    }

    // Add memory tricks
    if (notes.memory_tricks && notes.memory_tricks.length > 0) {
      addListSection(doc, 'Memory Tricks', notes.memory_tricks);
    }

    // Add page numbers
    const range = doc.bufferedPageRange();
    for (let i = range.start; i <= range.end; i++) {
      doc.switchToPage(i);
      doc.fontSize(10).text(
        `Page ${i + 1} of ${range.count}`,
        50,
        doc.page.height - 30,
        { align: 'center' }
      );
    }

    // Finalize PDF
    doc.end();

    // Wait for stream to finish
    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    const exportTime = Date.now() - startTime;

    // Store export record
    const exportId = uuidv4();
    const stats = fs.statSync(outputPath);
    
    await execute(
      `INSERT INTO export_history (id, note_id, user_id, export_type, file_path, file_size, export_time_ms, exported_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, datetime("now"), datetime("now"))`,
      [exportId, notesId, userId, 'pdf', outputPath, stats.size, exportTime]
    );

    return {
      exportId,
      filePath: outputPath,
      fileSize: stats.size,
      exportTime
    };
  } catch (error) {
    console.error('PDF export error:', error);
    throw error;
  }
}

/**
 * Get notes for export
 */
async function getNotesForExport(notesId) {
  const { query } = await import('../../config/database.js');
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
    title: notes.title,
    summary: notes.summary,
    content: notes.content,
    important_concepts: JSON.parse(notes.important_concepts || '[]'),
    likely_exam_questions: JSON.parse(notes.likely_exam_questions || '[]'),
    revision_points: JSON.parse(notes.revision_points || '[]'),
    memory_tricks: JSON.parse(notes.memory_tricks || '[]')
  };
}

/**
 * Add branding to PDF
 */
function addBranding(doc) {
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#2563eb').text(
    'VibeLearn AI',
    50,
    30,
    { align: 'right' }
  );
  doc.fontSize(10).font('Helvetica').fillColor('#64748b').text(
    'Instant Note Generator',
    50,
    45,
    { align: 'right' }
  );
}

/**
 * Add title to PDF
 */
function addTitle(doc, title) {
  doc.addPage();
  doc.fontSize(24).font('Helvetica-Bold').fillColor('#1e293b').text(
    title,
    { align: 'center' }
  );
  doc.moveDown();
}

/**
 * Add section to PDF
 */
function addSection(doc, sectionTitle, content) {
  doc.addPage();
  doc.fontSize(16).font('Helvetica-Bold').fillColor('#334155').text(sectionTitle);
  doc.moveDown();
  doc.fontSize(11).font('Helvetica').fillColor('#475569').text(content, { align: 'justify' });
  doc.moveDown();
}

/**
 * Add list section to PDF
 */
function addListSection(doc, sectionTitle, items) {
  doc.addPage();
  doc.fontSize(16).font('Helvetica-Bold').fillColor('#334155').text(sectionTitle);
  doc.moveDown();
  
  items.forEach((item, index) => {
    doc.fontSize(11).font('Helvetica').fillColor('#475569').text(
      `${index + 1}. ${item}`,
      { continued: false }
    );
    doc.moveDown(0.5);
  });
}

/**
 * Copy notes to clipboard (returns formatted text)
 */
export function copyNotesToClipboard(notes) {
  let text = `# ${notes.title || 'Study Notes'}\n\n`;
  
  if (notes.summary) {
    text += `## Summary\n${notes.summary}\n\n`;
  }
  
  text += `## Notes\n${notes.content}\n\n`;
  
  if (notes.important_concepts && notes.important_concepts.length > 0) {
    text += `## Important Concepts\n`;
    notes.important_concepts.forEach((concept, i) => {
      text += `${i + 1}. ${concept}\n`;
    });
    text += '\n';
  }
  
  if (notes.likely_exam_questions && notes.likely_exam_questions.length > 0) {
    text += `## Likely Exam Questions\n`;
    notes.likely_exam_questions.forEach((question, i) => {
      text += `${i + 1}. ${question}\n`;
    });
    text += '\n';
  }
  
  if (notes.revision_points && notes.revision_points.length > 0) {
    text += `## Revision Points\n`;
    notes.revision_points.forEach((point, i) => {
      text += `${i + 1}. ${point}\n`;
    });
    text += '\n';
  }
  
  if (notes.memory_tricks && notes.memory_tricks.length > 0) {
    text += `## Memory Tricks\n`;
    notes.memory_tricks.forEach((trick, i) => {
      text += `${i + 1}. ${trick}\n`;
    });
  }
  
  return text;
}

/**
 * Get export history for a user
 */
export async function getExportHistory(userId) {
  const { query } = await import('../../config/database.js');
  const result = await query(
    `SELECT eh.*, gn.title, gn.note_mode 
     FROM export_history eh
     JOIN generated_notes gn ON eh.note_id = gn.id
     WHERE eh.user_id = $1
     ORDER BY eh.exported_at DESC
     LIMIT 50`,
    [userId]
  );

  return result.rows;
}
