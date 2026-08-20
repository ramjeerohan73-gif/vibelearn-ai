import { aiManager } from '../ai/aiManager.js';

/**
 * Subject Detector - Detects subject, academic level, and chapter/topic from content
 */
export class SubjectDetector {
  constructor() {
    this.subjects = {
      biology: ['cell', 'organism', 'gene', 'protein', 'dna', 'ecosystem', 'photosynthesis', 'respiration', 'mitosis', 'meiosis'],
      physics: ['force', 'energy', 'motion', 'velocity', 'acceleration', 'quantum', 'wave', 'electricity', 'magnetism', 'thermodynamics'],
      chemistry: ['atom', 'molecule', 'reaction', 'element', 'compound', 'bond', 'periodic', 'solution', 'acid', 'base'],
      mathematics: ['equation', 'function', 'derivative', 'integral', 'algebra', 'geometry', 'calculus', 'statistics', 'probability', 'matrix'],
      computer_science: ['algorithm', 'programming', 'data', 'software', 'hardware', 'network', 'database', 'artificial', 'intelligence', 'machine'],
      economics: ['supply', 'demand', 'market', 'price', 'inflation', 'gdp', 'recession', 'trade', 'currency', 'investment'],
      history: ['war', 'century', 'empire', 'revolution', 'ancient', 'modern', 'civilization', 'colony', 'independence', 'democracy'],
      literature: ['novel', 'poem', 'author', 'character', 'theme', 'symbolism', 'metaphor', 'narrative', 'genre', 'criticism'],
      geography: ['climate', 'terrain', 'population', 'urban', 'rural', 'migration', 'resource', 'boundary', 'region', 'cartography']
    };

    this.academicLevels = {
      elementary: ['grade', 'primary', 'elementary', 'basic', 'simple', 'introduction'],
      middle: ['middle school', 'junior', 'intermediate basic'],
      high_school: ['high school', 'secondary', 'gcse', 'igcse', 'o-level', 'matric'],
      undergraduate: ['university', 'college', 'bachelor', 'undergraduate', 'degree'],
      graduate: ['master', 'graduate', 'phd', 'doctoral', 'research', 'thesis'],
      professional: ['professional', 'certification', 'licensure', 'industry', 'workplace']
    };

    this.difficulties = {
      beginner: ['basic', 'introduction', 'fundamental', 'beginner', 'elementary'],
      intermediate: ['intermediate', 'moderate', 'standard'],
      advanced: ['advanced', 'complex', 'sophisticated'],
      expert: ['expert', 'specialized', 'research', 'doctoral']
    };
  }

  /**
   * Detect subject from text using keyword matching
   */
  detectSubject(text) {
    const lowerText = text.toLowerCase();
    let maxMatches = 0;
    let detectedSubject = 'general';
    let confidence = 0;

    for (const [subject, keywords] of Object.entries(this.subjects)) {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedSubject = subject;
        confidence = Math.min(100, (matches / keywords.length) * 100);
      }
    }

    return {
      subject: detectedSubject,
      confidence: Math.round(confidence)
    };
  }

  /**
   * Detect academic level from text
   */
  detectAcademicLevel(text) {
    const lowerText = text.toLowerCase();
    let maxMatches = 0;
    let detectedLevel = 'undergraduate';
    let confidence = 0;

    for (const [level, keywords] of Object.entries(this.academicLevels)) {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedLevel = level;
        confidence = Math.min(100, (matches / keywords.length) * 100);
      }
    }

    return {
      academic_level: detectedLevel,
      confidence: Math.round(confidence)
    };
  }

  /**
   * Detect difficulty level from text
   */
  detectDifficulty(text) {
    const lowerText = text.toLowerCase();
    let maxMatches = 0;
    let detectedDifficulty = 'intermediate';
    let confidence = 0;

    for (const [difficulty, keywords] of Object.entries(this.difficulties)) {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedDifficulty = difficulty;
        confidence = Math.min(100, (matches / keywords.length) * 100);
      }
    }

    return {
      difficulty: detectedDifficulty,
      confidence: Math.round(confidence)
    };
  }

  /**
   * Detect topic/chapter from text
   */
  detectTopic(text) {
    const lines = text.split('\n');
    const potentialTopics = [];

    // Look for headings and chapter markers
    const chapterPatterns = [
      /^chapter\s+\d+/i,
      /^unit\s+\d+/i,
      /^section\s+\d+/i,
      /^part\s+\d+/i,
      /^lesson\s+\d+/i
    ];

    const headingPatterns = [
      /^#+\s+.+$/,  // Markdown headings
      /^[A-Z][^.]+$/,  // All caps short lines
      /^\d+\.\s+.+$/  // Numbered sections
    ];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Check for chapter markers
      for (const pattern of chapterPatterns) {
        if (pattern.test(trimmed)) {
          potentialTopics.push({
            text: trimmed,
            type: 'chapter',
            line: index
          });
        }
      }

      // Check for headings
      for (const pattern of headingPatterns) {
        if (pattern.test(trimmed) && trimmed.length < 100) {
          potentialTopics.push({
            text: trimmed,
            type: 'heading',
            line: index
          });
        }
      }
    });

    // Return the most likely topic
    if (potentialTopics.length > 0) {
      return potentialTopics[0].text.replace(/^#+\s*/, '').replace(/^\d+\.\s*/, '');
    }

    // Fallback: extract from first meaningful paragraph
    const firstParagraph = lines.find(line => line.trim().length > 50);
    if (firstParagraph) {
      const words = firstParagraph.split(' ').slice(0, 5);
      return words.join(' ');
    }

    return 'General Topic';
  }

  /**
   * Comprehensive subject detection using AI
   */
  async detectWithAI(text) {
    try {
      const result = await aiManager.classifyLectureContent(text);
      return result;
    } catch (error) {
      console.error('AI subject detection failed, using fallback:', error);
      return this.detectLocally(text);
    }
  }

  /**
   * Local detection fallback
   */
  detectLocally(text) {
    const subject = this.detectSubject(text);
    const academicLevel = this.detectAcademicLevel(text);
    const difficulty = this.detectDifficulty(text);
    const topic = this.detectTopic(text);

    return {
      subject: subject.subject,
      topic: topic,
      chapter: topic,
      difficulty: difficulty.difficulty,
      academic_level: academicLevel.academic_level,
      subject_confidence: subject.confidence,
      topic_confidence: 70,
      overall_confidence: Math.round((subject.confidence + academicLevel.confidence + difficulty.confidence) / 3)
    };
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

export default new SubjectDetector();
