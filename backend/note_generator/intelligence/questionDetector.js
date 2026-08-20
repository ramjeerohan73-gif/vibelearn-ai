import { aiManager } from '../ai/aiManager.js';

/**
 * Question Detector - Detects and classifies questions in content
 */
export class QuestionDetector {
  constructor() {
    this.questionPatterns = {
      mcq: [
        /\([a-d]\)\s*/gi,           // (a), (b), (c), (d)
        /\s[a-d]\.\s/gi,            // a. b. c. d.
        /\s[a-d]\)\s/gi,            // a) b) c) d)
        /choose\s+the\s+correct/gi,  // "choose the correct"
        /select\s+the\s+best/gi,    // "select the best"
        /multiple\s+choice/gi        // "multiple choice"
      ],
      short: [
        /\bwhat\s+is\b/gi,          // "what is"
        /\bdefine\b/gi,             // "define"
        /\bexplain\s+briefly/gi,    // "explain briefly"
        /\blist\b/gi,               // "list"
        /\bstate\b/gi               // "state"
      ],
      long: [
        /\bexplain\s+in\s+detail/gi,  // "explain in detail"
        /\bdescribe\s+with\s+examples/gi,  // "describe with examples"
        /\bdiscuss\b/gi,                // "discuss"
        /\banalyze\b/gi,                // "analyze"
        /\bevaluate\b/gi                // "evaluate"
      ],
      past_paper: [
        /\bpast\s+paper\b/gi,        // "past paper"
        /\bprevious\s+year\b/gi,     // "previous year"
        /\b\d{4}\b/g,               // years like 2020, 2021
        /\bboard\s+exam\b/gi         // "board exam"
      ],
      assignment: [
        /\bassignment\b/gi,         // "assignment"
        /\bhomework\b/gi,           // "homework"
        /\bsubmit\s+by\b/gi,        // "submit by"
        /\bdue\s+date\b/gi          // "due date"
      ],
      exam: [
        /\bexam\s+question\b/gi,     // "exam question"
        /\btest\s+question\b/gi,     // "test question"
        /\bquiz\b/gi,                // "quiz"
        /\bmidterm\b/gi,             // "midterm"
        /\bfinal\s+exam\b/gi         // "final exam"
      ],
      practice: [
        /\bpractice\s+question\b/gi, // "practice question"
        /\bexercise\b/gi,            // "exercise"
        /\bdrill\b/gi,              // "drill"
        /\breview\s+question\b/gi    // "review question"
      ]
    };

    this.questionIndicators = [
      /\?/g,                        // Question marks
      /\bhow\b/gi,                  // "how"
      /\bwhy\b/gi,                  // "why"
      /\bwhen\b/gi,                 // "when"
      /\bwhere\b/gi,                // "where"
      /\bwho\b/gi,                  // "who"
      /\bwhich\b/gi                 // "which"
    ];
  }

  /**
   * Count questions by type
   */
  countQuestionsByType(text) {
    const lowerText = text.toLowerCase();
    const counts = {
      mcq: 0,
      short: 0,
      long: 0,
      past_paper: 0,
      assignment: 0,
      exam: 0,
      practice: 0,
      total: 0
    };

    // Count each type
    for (const [type, patterns] of Object.entries(this.questionPatterns)) {
      patterns.forEach(pattern => {
        const matches = lowerText.match(pattern);
        if (matches) {
          counts[type] += matches.length;
        }
      });
    }

    // Count total questions using indicators
    let totalIndicatorCount = 0;
    this.questionIndicators.forEach(pattern => {
      const matches = lowerText.match(pattern);
      if (matches) {
        totalIndicatorCount += matches.length;
      }
    });

    // Use the higher of type-specific counts or indicator count
    const typeSpecificTotal = Object.entries(counts)
      .filter(([key]) => key !== 'total')
      .reduce((sum, [, count]) => sum + count, 0);

    counts.total = Math.max(typeSpecificTotal, totalIndicatorCount);

    return counts;
  }

  /**
   * Detect MCQs specifically
   */
  detectMCQs(text) {
    const lowerText = text.toLowerCase();
    const mcqPatterns = this.questionPatterns.mcq;
    let count = 0;
    const questions = [];

    mcqPatterns.forEach(pattern => {
      const matches = lowerText.match(pattern);
      if (matches) {
        count += matches.length;
      }
    });

    // Extract actual MCQ text
    const lines = text.split('\n');
    let currentQuestion = null;
    let options = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      
      // Check if line is a question
      if (trimmed.endsWith('?') || /^\d+\./.test(trimmed)) {
        if (currentQuestion && options.length >= 2) {
          questions.push({ question: currentQuestion, options });
        }
        currentQuestion = trimmed;
        options = [];
      }
      
      // Check if line is an option
      if (/^\s*[a-d][.)]\s*/.test(trimmed)) {
        options.push(trimmed);
      }
    });

    // Don't forget the last question
    if (currentQuestion && options.length >= 2) {
      questions.push({ question: currentQuestion, options });
    }

    return {
      count,
      questions: questions.slice(0, 10) // Return first 10 for preview
    };
  }

  /**
   * Detect repeated questions
   */
  detectRepeatedQuestions(text) {
    const lines = text.split('\n');
    const questionHashes = new Map();
    const repeated = [];

    lines.forEach((line, index) => {
      if (line.includes('?') || /^\d+\./.test(line.trim())) {
        const hash = this.hashString(line.trim());
        
        if (questionHashes.has(hash)) {
          repeated.push({
            question: line.trim(),
            first_occurrence: questionHashes.get(hash),
            repeated_at: index
          });
        } else {
          questionHashes.set(hash, index);
        }
      }
    });

    return {
      count: repeated.length,
      questions: repeated.slice(0, 5) // Return first 5
    };
  }

  /**
   * Simple string hash for comparison
   */
  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash;
  }

  /**
   * Comprehensive question detection using AI
   */
  async detectWithAI(text) {
    try {
      const result = await aiManager.detectQuestions(text);
      return result;
    } catch (error) {
      console.error('AI question detection failed, using fallback:', error);
      return this.detectLocally(text);
    }
  }

  /**
   * Local detection fallback
   */
  detectLocally(text) {
    const counts = this.countQuestionsByType(text);
    const mcqDetails = this.detectMCQs(text);
    const repeated = this.detectRepeatedQuestions(text);

    return {
      total_questions: counts.total,
      mcq_count: counts.mcq,
      short_question_count: counts.short,
      long_question_count: counts.long,
      past_paper_count: counts.past_paper,
      assignment_count: counts.assignment,
      exam_question_count: counts.exam,
      practice_question_count: counts.practice,
      question_types: this.getDetectedTypes(counts),
      show_page_selector: counts.total > 10,
      mcq_details: mcqDetails,
      repeated_questions: repeated
    };
  }

  /**
   * Get detected question types based on counts
   */
  getDetectedTypes(counts) {
    const types = [];
    
    if (counts.mcq > 0) types.push('MCQ');
    if (counts.short > 0) types.push('Short Answer');
    if (counts.long > 0) types.push('Long Answer');
    if (counts.past_paper > 0) types.push('Past Paper');
    if (counts.assignment > 0) types.push('Assignment');
    if (counts.exam > 0) types.push('Exam');
    if (counts.practice > 0) types.push('Practice');

    return types.length > 0 ? types : ['Mixed'];
  }

  /**
   * Main detection method
   */
  async detect(text, useAI = true) {
    if (useAI) {
      return await this.detectWithAI(text);
    }
    return this.detectLocally(text);
  }
}

export default new QuestionDetector();
