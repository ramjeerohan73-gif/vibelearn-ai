import { OpenAIProvider } from './providers/openaiProvider.js';
import { GeminiProvider } from './providers/geminiProvider.js';
import { ClaudeProvider } from './providers/claudeProvider.js';
import { MockProvider } from './providers/mockProvider.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * AI Manager - Manages AI provider selection and switching
 */
class AIManager {
  constructor() {
    this.providers = new Map();
    this.currentProvider = null;
    this.providerName = process.env.AI_PROVIDER || 'mock';
    this.initialize();
  }

  /**
   * Initialize AI providers (lazy - no client creation at startup)
   */
  initialize() {
    // Register providers with configuration but no eager client initialization
    this.providers.set('openai', new OpenAIProvider({
      apiKey: process.env.OPENROUTER_API_KEY,
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      baseURL: process.env.OPENROUTER_BASE_URL
    }));

    this.providers.set('gemini', new GeminiProvider({
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || 'gemini-pro'
    }));

    this.providers.set('claude', new ClaudeProvider({
      apiKey: process.env.CLAUDE_API_KEY,
      model: process.env.CLAUDE_MODEL || 'claude-3-opus-20240229'
    }));

    this.providers.set('mock', new MockProvider({}));

    // Set current provider
    this.setProvider(this.providerName);
  }

  /**
   * Set the active AI provider
   */
  setProvider(providerName) {
    const provider = this.providers.get(providerName.toLowerCase());
    
    if (!provider) {
      console.warn(`Provider "${providerName}" not found, falling back to mock`);
      this.currentProvider = this.providers.get('mock');
      this.providerName = 'mock';
      return;
    }

    if (!provider.isConfigured() && providerName !== 'mock') {
      console.warn(`Provider "${providerName}" not configured, falling back to mock`);
      this.currentProvider = this.providers.get('mock');
      this.providerName = 'mock';
      return;
    }

    this.currentProvider = provider;
    this.providerName = providerName.toLowerCase();
    console.log(`AI Provider set to: ${this.providerName}`);
  }

  /**
   * Get the current AI provider
   */
  getProvider() {
    if (!this.currentProvider) {
      this.setProvider('mock');
    }
    return this.currentProvider;
  }

  /**
   * Get provider name
   */
  getProviderName() {
    return this.providerName;
  }

  /**
   * Check if current provider is healthy
   */
  async healthCheck() {
    try {
      const result = await this.currentProvider.healthCheck();
      return {
        provider: this.providerName,
        ...result
      };
    } catch (error) {
      return {
        provider: this.providerName,
        healthy: false,
        error: error.message
      };
    }
  }

  /**
   * Get all available providers
   */
  getAvailableProviders() {
    return Array.from(this.providers.entries()).map(([name, provider]) => ({
      name,
      configured: provider.isConfigured(),
      healthy: false // Would need to check each provider
    }));
  }

  /**
   * Switch to a different provider
   */
  switchProvider(providerName) {
    this.setProvider(providerName);
  }

  /**
   * Validate educational content
   */
  async validateEducationalContent(text, filename) {
    return await this.currentProvider.validateEducationalContent(text, filename);
  }

  /**
   * Classify lecture content
   */
  async classifyLectureContent(text) {
    return await this.currentProvider.classifyLectureContent(text);
  }

  /**
   * Detect questions
   */
  async detectQuestions(text) {
    return await this.currentProvider.detectQuestions(text);
  }

  /**
   * Generate knowledge graph
   */
  async generateKnowledgeGraph(text) {
    return await this.currentProvider.generateKnowledgeGraph(text);
  }

  /**
   * Generate notes
   */
  async generateNotes(content, classification, mode, pageCount) {
    return await this.currentProvider.generateNotes(content, classification, mode, pageCount);
  }

  /**
   * Generate explanation
   */
  async generateExplanation(topic, content) {
    return await this.currentProvider.generateExplanation(topic, content);
  }

  /**
   * Generate learning enhancements
   */
  async generateLearningEnhancements(content, classification) {
    return await this.currentProvider.generateLearningEnhancements(content, classification);
  }

  /**
   * Generate crash notes
   */
  async generateCrashNotes(content, classification) {
    return await this.currentProvider.generateCrashNotes(content, classification);
  }

  /**
   * Score note quality
   */
  async scoreNoteQuality(notes, originalContent) {
    return await this.currentProvider.scoreNoteQuality(notes, originalContent);
  }

  /**
   * Check for hallucinations
   */
  async checkHallucinations(generatedContent, originalContent) {
    return await this.currentProvider.checkHallucinations(generatedContent, originalContent);
  }
}

// Export singleton instance
export const aiManager = new AIManager();

// Export class for testing
export default AIManager;
