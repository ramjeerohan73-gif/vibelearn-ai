/**
 * Base AI Provider Interface
 * All AI providers must implement this interface
 */
export class BaseAIProvider {
  constructor(config) {
    this.config = config;
    this.name = 'BaseProvider';
  }

  /**
   * Validate if content is educational material
   */
  async validateEducationalContent(text, filename) {
    throw new Error('validateEducationalContent must be implemented');
  }

  /**
   * Classify lecture content (subject, topic, difficulty, academic level)
   */
  async classifyLectureContent(text) {
    throw new Error('classifyLectureContent must be implemented');
  }

  /**
   * Detect questions in the content
   */
  async detectQuestions(text) {
    throw new Error('detectQuestions must be implemented');
  }

  /**
   * Generate knowledge graph and semantic map
   */
  async generateKnowledgeGraph(text) {
    throw new Error('generateKnowledgeGraph must be implemented');
  }

  /**
   * Generate study notes
   */
  async generateNotes(content, classification, mode, pageCount) {
    throw new Error('generateNotes must be implemented');
  }

  /**
   * Generate AI explanations
   */
  async generateExplanation(topic, content) {
    throw new Error('generateExplanation must be implemented');
  }

  /**
   * Generate learning enhancements
   */
  async generateLearningEnhancements(content, classification) {
    throw new Error('generateLearningEnhancements must be implemented');
  }

  /**
   * Generate crash notes
   */
  async generateCrashNotes(content, classification) {
    throw new Error('generateCrashNotes must be implemented');
  }

  /**
   * Score note quality
   */
  async scoreNoteQuality(notes, originalContent) {
    throw new Error('scoreNoteQuality must be implemented');
  }

  /**
   * Check for hallucinations
   */
  async checkHallucinations(generatedContent, originalContent) {
    throw new Error('checkHallucinations must be implemented');
  }

  /**
   * Health check for the provider
   */
  async healthCheck() {
    throw new Error('healthCheck must be implemented');
  }

  /**
   * Get provider name
   */
  getName() {
    return this.name;
  }

  /**
   * Check if provider is configured
   */
  isConfigured() {
    return false;
  }
}
