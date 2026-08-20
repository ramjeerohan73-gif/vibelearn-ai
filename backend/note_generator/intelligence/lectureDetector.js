import { aiManager } from '../ai/aiManager.js';

/**
 * Lecture Detector - Determines content type (lecture, textbook, assignment, exam, random)
 */
export class LectureDetector {
  constructor() {
    this.contentTypes = {
      lecture: {
        keywords: ['lecture', 'class', 'teacher', 'professor', 'slides', 'presentation', 'lesson', 'teaching', 'instructor'],
        patterns: [/lecture\s+\d+/i, /class\s+\d+/i, /lesson\s+\d+/i]
      },
      textbook: {
        keywords: ['chapter', 'section', 'textbook', 'publication', 'edition', 'author', 'publisher', 'isbn', 'curriculum'],
        patterns: [/chapter\s+\d+/i, /section\s+\d+/i, /^unit\s+\d+/i]
      },
      assignment: {
        keywords: ['assignment', 'homework', 'submit', 'deadline', 'due date', 'instructions', 'requirements', 'rubric'],
        patterns: [/assignment\s+\d+/i, /homework\s+\d+/i, /task\s+\d+/i]
      },
      exam: {
        keywords: ['exam', 'test', 'quiz', 'midterm', 'final', 'question', 'answer', 'mark', 'grade', 'pass', 'fail'],
        patterns: [/exam\s+\d+/i, /test\s+\d+/i, /quiz\s+\d+/i, /midterm/i, /final\s+exam/i]
      },
      random: {
        keywords: ['meme', 'joke', 'funny', 'entertainment', 'social media', 'personal', 'selfie', 'family', 'vacation'],
        patterns: [/https?:\/\/.+/i, /www\..+/i, /@.+/i]  // URLs, mentions
      }
    };
  }

  /**
   * Detect content type from text
   */
  detectContentType(text) {
    const lowerText = text.toLowerCase();
    let maxScore = 0;
    let detectedType = 'unknown';
    let confidence = 0;

    for (const [type, data] of Object.entries(this.contentTypes)) {
      let score = 0;

      // Keyword matching
      data.keywords.forEach(keyword => {
        if (lowerText.includes(keyword)) {
          score += 10;
        }
      });

      // Pattern matching
      data.patterns.forEach(pattern => {
        const matches = lowerText.match(pattern);
        if (matches) {
          score += matches.length * 15;
        }
      });

      if (score > maxScore) {
        maxScore = score;
        detectedType = type;
        confidence = Math.min(100, score);
      }
    }

    return {
      content_type: detectedType,
      confidence: Math.round(confidence),
      is_educational: ['lecture', 'textbook', 'assignment', 'exam'].includes(detectedType)
    };
  }

  /**
   * Detect if content is lecture material
   */
  isLectureMaterial(text) {
    const result = this.detectContentType(text);
    return result.content_type === 'lecture' && result.confidence > 50;
  }

  /**
   * Detect if content is textbook
   */
  isTextbook(text) {
    const result = this.detectContentType(text);
    return result.content_type === 'textbook' && result.confidence > 50;
  }

  /**
   * Detect if content is assignment
   */
  isAssignment(text) {
    const result = this.detectContentType(text);
    return result.content_type === 'assignment' && result.confidence > 50;
  }

  /**
   * Detect if content is exam paper
   */
  isExamPaper(text) {
    const result = this.detectContentType(text);
    return result.content_type === 'exam' && result.confidence > 50;
  }

  /**
   * Detect if content is random/non-educational
   */
  isRandomContent(text) {
    const result = this.detectContentType(text);
    return result.content_type === 'random' || result.confidence < 30;
  }

  /**
   * Comprehensive content type detection using AI
   */
  async detectWithAI(text, filename) {
    try {
      const result = await aiManager.validateEducationalContent(text, filename);
      return {
        content_type: result.content_type || 'unknown',
        confidence: result.confidence || 0,
        is_educational: result.valid || false,
        student_material_score: result.student_material_score || 0,
        educational_probability: result.educational_probability || 0,
        lecture_probability: result.lecture_probability || 0,
        spam_probability: result.spam_probability || 0,
        nsfw_probability: result.nsfw_probability || 0
      };
    } catch (error) {
      console.error('AI content type detection failed, using fallback:', error);
      return this.detectLocally(text);
    }
  }

  /**
   * Local detection fallback
   */
  detectLocally(text) {
    const result = this.detectContentType(text);
    return {
      content_type: result.content_type,
      confidence: result.confidence,
      is_educational: result.is_educational,
      student_material_score: result.is_educational ? 75 : 25,
      educational_probability: result.is_educational ? 80 : 20,
      lecture_probability: result.content_type === 'lecture' ? 75 : 25,
      spam_probability: result.content_type === 'random' ? 70 : 10,
      nsfw_probability: 0
    };
  }

  /**
   * Main detection method
   */
  async detect(text, filename, useAI = true) {
    if (useAI) {
      return await this.detectWithAI(text, filename);
    }
    return this.detectLocally(text);
  }
}

export default new LectureDetector();
