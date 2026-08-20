import { BaseAIProvider } from './baseProvider.js';

/**
 * Mock AI Provider for testing and development
 * Simulates AI responses without requiring API keys
 */
export class MockProvider extends BaseAIProvider {
  constructor(config) {
    super(config);
    this.name = 'Mock';
  }

  isConfigured() {
    return true; // Always configured
  }

  async healthCheck() {
    return { healthy: true };
  }

  async validateEducationalContent(text, filename) {
    // Simulate validation based on content analysis
    const educationalKeywords = ['chapter', 'lesson', 'study', 'exam', 'test', 'question', 'answer', 'definition', 'formula', 'concept'];
    const lowerText = text.toLowerCase();
    
    const educationalCount = educationalKeywords.filter(keyword => lowerText.includes(keyword)).length;
    const educationalProbability = Math.min(100, educationalCount * 10 + 50);
    
    const isEducational = educationalProbability >= 70;

    return {
      valid: isEducational,
      content_type: isEducational ? 'lecture' : 'unknown',
      subject: this.detectSubject(text),
      confidence: educationalProbability,
      educational_probability: educationalProbability,
      lecture_probability: educationalProbability - 5,
      spam_probability: Math.max(0, 10 - educationalCount),
      nsfw_probability: 0,
      student_material_score: educationalProbability,
      reason: isEducational ? 'Content appears to be educational' : 'This file does not appear to be educational content.'
    };
  }

  detectSubject(text) {
    const subjects = {
      'biology': ['cell', 'organism', 'gene', 'protein', 'dna', 'ecosystem'],
      'physics': ['force', 'energy', 'motion', 'velocity', 'acceleration', 'quantum'],
      'chemistry': ['atom', 'molecule', 'reaction', 'element', 'compound', 'bond'],
      'mathematics': ['equation', 'function', 'derivative', 'integral', 'algebra', 'geometry'],
      'history': ['war', 'century', 'empire', 'revolution', 'ancient', 'modern'],
      'computer science': ['algorithm', 'programming', 'data', 'software', 'hardware', 'network']
    };

    const lowerText = text.toLowerCase();
    let maxMatches = 0;
    let detectedSubject = 'general';

    for (const [subject, keywords] of Object.entries(subjects)) {
      const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedSubject = subject;
      }
    }

    return detectedSubject;
  }

  async classifyLectureContent(text) {
    return {
      subject: this.detectSubject(text),
      topic: 'General Topic',
      chapter: 'Chapter 1',
      difficulty: 'intermediate',
      academic_level: 'undergraduate',
      subject_confidence: 85,
      topic_confidence: 75,
      overall_confidence: 80
    };
  }

  async detectQuestions(text) {
    const questionPatterns = [
      /\?/g,           // Question marks
      /what is/gi,     // What is questions
      /explain/gi,     // Explain questions
      /describe/gi,    // Describe questions
      /calculate/gi,   // Calculate questions
      /choose/gi,      // Multiple choice
      /\(a\)/gi,       // MCQ options
      /\(b\)/gi,
      /\(c\)/gi,
      /\(d\)/gi
    ];

    let totalQuestions = 0;
    questionPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        totalQuestions += matches.length;
      }
    });

    return {
      total_questions: Math.min(totalQuestions, 50),
      mcq_count: Math.floor(totalQuestions * 0.4),
      short_question_count: Math.floor(totalQuestions * 0.3),
      long_question_count: Math.floor(totalQuestions * 0.2),
      past_paper_count: Math.floor(totalQuestions * 0.05),
      assignment_count: Math.floor(totalQuestions * 0.05),
      exam_question_count: Math.floor(totalQuestions * 0.6),
      practice_question_count: Math.floor(totalQuestions * 0.4),
      question_types: ['MCQ', 'Short Answer', 'Long Answer'],
      show_page_selector: totalQuestions > 10
    };
  }

  async generateKnowledgeGraph(text) {
    return {
      nodes: [
        { id: '1', label: 'Main Concept', type: 'concept', description: 'Primary concept' },
        { id: '2', label: 'Sub Concept', type: 'subconcept', description: 'Secondary concept' }
      ],
      edges: [
        { source: '1', target: '2', relationship: 'includes' }
      ],
      concepts: ['Concept 1', 'Concept 2', 'Concept 3'],
      relationships: ['includes', 'relates to', 'depends on'],
      semantic_map: { main: 'Concept 1', related: ['Concept 2', 'Concept 3'] }
    };
  }

  async generateNotes(content, classification, mode = 'summary', pageCount = 0) {
    const modeContent = {
      summary: {
        title: `${classification.subject} - Summary Notes`,
        summary: 'Comprehensive summary of the content covering main concepts and key points.',
        content: `# ${classification.subject} - Summary Notes\n\n## Overview\nThis document provides a comprehensive summary of the key concepts in ${classification.subject}.\n\n## Key Concepts\n1. Main concept one\n2. Main concept two\n3. Main concept three\n\n## Important Points\n- Important point one\n- Important point two\n- Important point three\n\n## Summary\nThis summary covers the essential information needed for understanding the subject.`
      },
      exam: {
        title: `${classification.subject} - Exam Notes`,
        summary: 'Exam-focused notes with likely questions and test-taking strategies.',
        content: `# ${classification.subject} - Exam Notes\n\n## Exam Preparation\nKey concepts and likely exam questions for ${classification.subject}.\n\n## Important Topics\n1. Topic one (highly likely)\n2. Topic two (moderate)\n3. Topic three (review)\n\n## Likely Exam Questions\n1. Explain the main concept...\n2. Calculate the value of...\n3. Describe the relationship between...\n\n## Exam Tips\n- Focus on understanding concepts\n- Practice with past papers\n- Review formulas and definitions`
      },
      revision: {
        title: `${classification.subject} - Revision Notes`,
        summary: 'Quick revision notes with mnemonics and memory tricks.',
        content: `# ${classification.subject} - Revision Notes\n\n## Quick Revision\nEssential points for last-minute revision.\n\n## Memory Tricks\n- Mnemonic 1: Remember this way\n- Mnemonic 2: Easy to recall\n\n## Key Formulas\n- Formula 1\n- Formula 2\n\n## Must-Know Concepts\n1. Concept A\n2. Concept B\n3. Concept C`
      },
      detailed: {
        title: `${classification.subject} - Detailed Notes`,
        summary: 'Comprehensive detailed notes with in-depth explanations.',
        content: `# ${classification.subject} - Detailed Notes\n\n## Introduction\nComprehensive coverage of ${classification.subject} with detailed explanations.\n\n## Chapter 1: Overview\nDetailed explanation of the first chapter...\n\n## Chapter 2: Core Concepts\nIn-depth analysis of core concepts...\n\n## Chapter 3: Applications\nPractical applications and examples...\n\n## Summary\nComplete summary of all chapters.`
      },
      crash: {
        title: `${classification.subject} - Crash Notes`,
        summary: 'Ultra-condensed notes for 30-minute revision.',
        content: `# ${classification.subject} - CRASH NOTES\n\n## MUST KNOW\n• Concept 1\n• Concept 2\n• Concept 3\n\n## KEY FORMULAS\n• Formula 1 = ...\n• Formula 2 = ...\n\n## EXAM TIPS\n• Focus on X\n• Remember Y\n\n## LAST MINUTE\n• Review these 3 points\n• Memorize these formulas`
      }
    };

    const selected = modeContent[mode] || modeContent.summary;

    return {
      ...selected,
      important_concepts: ['Concept 1', 'Concept 2', 'Concept 3', 'Concept 4', 'Concept 5'],
      likely_exam_questions: ['Question 1', 'Question 2', 'Question 3', 'Question 4', 'Question 5'],
      revision_points: ['Point 1', 'Point 2', 'Point 3', 'Point 4', 'Point 5'],
      common_mistakes: ['Mistake 1', 'Mistake 2', 'Mistake 3'],
      memory_tricks: ['Trick 1', 'Trick 2'],
      flowcharts: [{ title: 'Process Flow', description: 'Step by step process' }],
      mind_maps: [{ title: 'Concept Map', description: 'Visual representation' }],
      tables: [{ title: 'Comparison Table', content: 'Table content' }],
      comparison_charts: [{ title: 'Comparison', content: 'Chart content' }],
      timelines: [{ title: 'Timeline', content: 'Timeline content' }],
      process_diagrams: [{ title: 'Process', description: 'Diagram description' }]
    };
  }

  async generateExplanation(topic, content) {
    return {
      definition: `Definition of ${topic}`,
      explanation: `Detailed explanation of ${topic} with examples and context.`,
      importance: `Why ${topic} is important in the context of the subject.`,
      real_world_example: `Real-world application of ${topic}.`,
      exam_perspective: `How ${topic} might appear in exams.`,
      common_mistakes: ['Mistake 1', 'Mistake 2']
    };
  }

  async generateLearningEnhancements(content, classification) {
    return {
      important_concepts: [
        { concept: 'Concept 1', importance: 'High', explanation: 'Explanation' },
        { concept: 'Concept 2', importance: 'Medium', explanation: 'Explanation' }
      ],
      likely_exam_questions: [
        { question: 'Question 1', answer: 'Answer 1', marks: 5 },
        { question: 'Question 2', answer: 'Answer 2', marks: 10 }
      ],
      revision_points: ['Point 1', 'Point 2', 'Point 3', 'Point 4', 'Point 5'],
      last_minute_revision: ['Key point 1', 'Key point 2', 'Key point 3'],
      common_mistakes: [
        { mistake: 'Mistake 1', correction: 'Correction 1' },
        { mistake: 'Mistake 2', correction: 'Correction 2' }
      ],
      memory_tricks: [
        { trick: 'Trick 1', concept: 'Concept 1' },
        { trick: 'Trick 2', concept: 'Concept 2' }
      ]
    };
  }

  async generateCrashNotes(content, classification) {
    return {
      title: `${classification.subject} - CRASH NOTES`,
      content: `# ${classification.subject} - CRASH NOTES\n\n## MUST KNOW\n• Concept 1\n• Concept 2\n• Concept 3\n\n## KEY FORMULAS\n• Formula 1\n• Formula 2\n\n## EXAM TIPS\n• Tip 1\n• Tip 2`,
      key_formulas: ['Formula 1', 'Formula 2', 'Formula 3'],
      critical_definitions: ['Definition 1', 'Definition 2'],
      exam_tips: ['Tip 1', 'Tip 2', 'Tip 3']
    };
  }

  async scoreNoteQuality(notes, originalContent) {
    return {
      coverage_score: 92,
      accuracy_score: 95,
      readability_score: 88,
      exam_readiness_score: 90,
      visual_quality_score: 85,
      compression_efficiency_score: 91,
      quality_score: 90,
      strengths: ['Good coverage', 'Clear structure', 'Exam-focused'],
      weaknesses: ['Could use more visuals', 'Some sections could be more concise'],
      suggestions: ['Add more diagrams', 'Include more examples']
    };
  }

  async checkHallucinations(generatedContent, originalContent) {
    return {
      has_hallucinations: false,
      hallucinated_items: [],
      confidence: 95,
      grounded_percentage: 98
    };
  }
}
