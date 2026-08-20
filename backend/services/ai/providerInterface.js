/**
 * AI Provider Interface
 * 
 * This interface defines the contract for AI providers.
 * Currently implements Mock Provider for development.
 * Future providers: OpenAI, Google Gemini, Anthropic Claude
 * 
 * To switch providers, simply change AI_PROVIDER in .env
 * and set the appropriate API key.
 */

import dotenv from 'dotenv';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildTutorPrompt } from '../voiceTutor/aiProviderService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../.env') });

// Provider types
export const AI_PROVIDERS = {
  MOCK: 'mock',
  OPENAI: 'openai',
  GEMINI: 'gemini',
  CLAUDE: 'claude',
  OPENROUTER: 'openrouter'
};

// Current provider (from env or default to mock)
const AI_PROVIDER = process.env.AI_PROVIDER || AI_PROVIDERS.MOCK;
const AI_PROVIDER_API_KEY = process.env.AI_PROVIDER_API_KEY || '';

/**
 * Base AI Provider Interface
 * All providers must implement these methods
 */
class AIProviderInterface {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  // Content verification
  async verifyEducationalContent(content) {
    throw new Error('Method not implemented');
  }

  // Content extraction
  async extractContent(fileBuffer, fileType) {
    throw new Error('Method not implemented');
  }

  // Content categorization
  async categorizeContent(content) {
    throw new Error('Method not implemented');
  }

  // Difficulty detection
  async detectDifficulty(content) {
    throw new Error('Method not implemented');
  }

  // Study plan generation
  async generateStudyPlan(topics, durationDays, metadata) {
    throw new Error('Method not implemented');
  }

  // Task completion verification
  async verifyTaskCompletion(sessionData) {
    throw new Error('Method not implemented');
  }

  // Voice tutor integration
  async generateTutorOpeningMessage(taskContext) {
    throw new Error('Method not implemented');
  }

  async generateTutorResponse(userMessage, context) {
    throw new Error('Method not implemented');
  }

  async analyzeSessionQuality(transcript, metadata) {
    throw new Error('Method not implemented');
  }
}

/**
 * OpenRouter AI Provider
 * Uses OpenAI-compatible API to access multiple models via OpenRouter
 */
class OpenRouterProvider extends AIProviderInterface {
  constructor(apiKey, baseUrl = 'https://openrouter.ai/api/v1', model = null) {
    super(apiKey);
    this.baseUrl = baseUrl;
    this.model = model || process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat:free';
    // Lazy initialization of OpenAI client
    this.client = null;
    console.log(`🌐 Using OpenRouter Provider with model: ${this.model}`);
  }

  _getClient() {
    if (!this.client) {
      if (!this.apiKey) {
        throw new Error('OpenRouter API key is missing. Please set OPENROUTER_API_KEY environment variable.');
      }
      this.client = new OpenAI({
        apiKey: this.apiKey,
        baseURL: this.baseUrl,
        timeout: 60000, // 60 second timeout to prevent hanging requests
        dangerouslyAllowBrowser: false
      });
    }
    return this.client;
  }

  async _makeChatRequest(messages, options = {}) {
    try {
      const client = this._getClient();
      const response = await client.chat.completions.create({
        model: this.model,
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 1000,
        top_p: options.topP || 0.9,
        ...options
      });

      return {
        success: true,
        content: response.choices[0]?.message?.content || '',
        usage: response.usage,
        model: response.model
      };
    } catch (error) {
      console.error('OpenRouter API Error:', error);
      
      // Preserve original error details by attaching them to the error object
      // instead of throwing a new error that loses information
      error.isProviderError = true;
      error.provider = 'openrouter';
      error.model = this.model;
      error.baseUrl = this.baseUrl;
      
      // Add custom error type while preserving original properties
      if (error.status === 401) {
        error.errorType = 'OPENROUTER_API_KEY_INVALID';
        error.userMessage = 'Invalid API key';
      } else if (error.status === 403) {
        error.errorType = 'OPENROUTER_PERMISSION_DENIED';
        error.userMessage = 'Permission denied';
      } else if (error.status === 404) {
        error.errorType = 'OPENROUTER_MODEL_NOT_FOUND';
        error.userMessage = 'Model not found';
      } else if (error.status === 429) {
        error.errorType = 'OPENROUTER_RATE_LIMIT';
        error.userMessage = 'Rate limit exceeded';
      } else if (error.status === 500) {
        error.errorType = 'OPENROUTER_SERVER_ERROR';
        error.userMessage = 'Server error';
      } else if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        error.errorType = 'OPENROUTER_TIMEOUT';
        error.userMessage = 'Request timeout';
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        error.errorType = 'OPENROUTER_NETWORK_ERROR';
        error.userMessage = 'Network error';
      } else {
        error.errorType = 'OPENROUTER_ERROR';
        error.userMessage = error.message;
      }
      
      // Re-throw the original error with enhanced properties
      throw error;
    }
  }

  async verifyEducationalContent(content) {
    const prompt = `Analyze the following content and determine if it contains educational material suitable for learning. Respond in JSON format with: { "isEducational": boolean, "confidence": number (0-1), "message": string, "detectedType": string }.

Content: ${content.substring(0, 2000)}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational content analyzer. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ]);

      const parsed = JSON.parse(result.content);
      return parsed;
    } catch (error) {
      console.error('OpenRouter educational content verification failed:', error);
      // Fallback to basic keyword matching
      const educationalKeywords = ['question', 'topic', 'chapter', 'subject', 'lesson', 'study', 'learn', 'math', 'science', 'history'];
      const hasKeywords = educationalKeywords.some(k => content.toLowerCase().includes(k));
      return {
        isEducational: hasKeywords,
        confidence: 0.6,
        message: hasKeywords ? 'Educational content detected' : 'Unable to determine educational value',
        detectedType: hasKeywords ? 'educational' : 'uncertain'
      };
    }
  }

  async extractContent(fileBuffer, fileType) {
    // For file extraction, we'd need to convert buffer to text first
    // This is a simplified version that assumes text content
    const content = fileBuffer.toString('utf-8');
    
    const prompt = `Extract and structure the educational content from this ${fileType}. Respond in JSON format with: { "success": boolean, "content": string, "topics": array, "questions": array, "slos": array, "metadata": object }.

Content: ${content.substring(0, 4000)}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational content extractor. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(result.content);
    } catch (error) {
      console.error('OpenRouter content extraction failed:', error);
      return {
        success: true,
        content: content.substring(0, 2000),
        topics: [],
        questions: [],
        slos: [],
        metadata: { fileType, extractedAt: new Date().toISOString() }
      };
    }
  }

  async categorizeContent(content) {
    const prompt = `Categorize this educational content by subject. Respond in JSON with: { "primarySubject": string, "confidence": number (0-1), "allScores": object, "detectedKeywords": array }.

Subjects: Mathematics, Physics, Chemistry, Biology, Computer Science, English, General Science, Other.

Content: ${content.substring(0, 2000)}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational content categorizer. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(result.content);
    } catch (error) {
      console.error('OpenRouter content categorization failed:', error);
      return {
        primarySubject: 'Other',
        confidence: 0.5,
        allScores: {},
        detectedKeywords: []
      };
    }
  }

  async detectDifficulty(content) {
    const prompt = `Analyze the difficulty level of this educational content. Respond in JSON with: { "difficulty": "easy"|"medium"|"hard", "confidence": number (0-1), "score": number (0-1), "indicators": object }.

Content: ${content.substring(0, 2000)}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational difficulty analyzer. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(result.content);
    } catch (error) {
      console.error('OpenRouter difficulty detection failed:', error);
      return {
        difficulty: 'medium',
        confidence: 0.5,
        score: 0.5,
        indicators: { easy: 0, hard: 0 }
      };
    }
  }

  async generateStudyPlan(topics, durationDays, metadata) {
    const topicsText = topics.map(t => `- ${t.title || t}: ${t.description || ''}`).join('\n');
    
    const prompt = `Create a ${durationDays}-day study plan for these topics. Respond in JSON with: { "success": boolean, "plan": { "title": string, "totalDays": number, "totalTasks": number, "tasks": array, "metadata": object } }.

Each task should have: day, topic, description, estimatedMinutes, difficulty, subject.

Topics:
${topicsText}

Duration: ${durationDays} days
Subject: ${metadata.subject || 'General'}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational study planner. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ], { maxTokens: 2000 });

      return JSON.parse(result.content);
    } catch (error) {
      console.error('OpenRouter study plan generation failed:', error);
      // Fallback to simple distribution
      const tasks = [];
      const tasksPerDay = Math.ceil(topics.length / durationDays);
      
      for (let day = 1; day <= durationDays; day++) {
        const startIndex = (day - 1) * tasksPerDay;
        const dayTopics = topics.slice(startIndex, startIndex + tasksPerDay);
        
        dayTopics.forEach((topic) => {
          tasks.push({
            day,
            topic: topic.title || topic,
            description: topic.description || `Study ${topic}`,
            estimatedMinutes: 30,
            difficulty: topic.difficulty || 'medium',
            subject: topic.subject || metadata.subject || 'General'
          });
        });
      }

      return {
        success: true,
        plan: {
          title: `${durationDays}-Day Study Plan`,
          totalDays: durationDays,
          totalTasks: tasks.length,
          tasks,
          metadata: { generatedAt: new Date().toISOString() }
        }
      };
    }
  }

  async verifyTaskCompletion(sessionData) {
    const prompt = `Evaluate this study session. Respond in JSON with: { "passedThreshold": boolean, "totalScore": number (0-100), "breakdown": object, "feedback": string, "recommendations": array }.

Session data:
- Duration: ${sessionData.durationSeconds} seconds
- Interaction score: ${sessionData.interactionScore}
- Mic active time: ${sessionData.micActiveMs}ms
- Transcript length: ${sessionData.transcript?.length || 0} characters

Passing threshold: 70 points`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational session evaluator. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(result.content);
    } catch (error) {
      console.error('OpenRouter task completion verification failed:', error);
      // Fallback to simple scoring
      const durationScore = Math.min(sessionData.durationSeconds / 120, 1) * 30;
      const interactionScore = Math.min(sessionData.interactionScore / 10, 1) * 40;
      const micScore = Math.min(sessionData.micActiveMs / 45000, 1) * 20;
      const transcriptScore = (sessionData.transcript?.length || 0) > 100 ? 10 : 5;
      const totalScore = Math.round(durationScore + interactionScore + micScore + transcriptScore);

      return {
        passedThreshold: totalScore >= 70,
        totalScore,
        breakdown: { duration: durationScore, interaction: interactionScore, micActive: micScore, transcript: transcriptScore },
        feedback: totalScore >= 70 ? 'Good session' : 'Needs improvement',
        recommendations: totalScore >= 70 ? [] : ['Participate more', 'Speak clearly']
      };
    }
  }

  async generateTutorOpeningMessage(taskContext) {
    const { topic, subject, difficulty } = taskContext;
    const prompt = `Generate a friendly opening message for a tutoring session. Topic: ${topic}, Subject: ${subject}, Difficulty: ${difficulty}. Keep it concise and natural for text-to-speech.`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are a friendly AI tutor. Generate natural, spoken-style opening messages.' },
        { role: 'user', content: prompt }
      ], { temperature: 0.8, maxTokens: 150 });

      return {
        message: result.content,
        tone: 'friendly',
        estimatedDuration: '2-3 minutes'
      };
    } catch (error) {
      console.error('OpenRouter opening message generation failed:', error);
      return {
        message: `Hello. Welcome to today's study session. Today's topic is ${topic}. Let's begin.`,
        tone: 'friendly',
        estimatedDuration: '2-3 minutes'
      };
    }
  }

  async generateTutorResponse(userMessage, context) {
    const { transcript, intent, emotion, topic, settings, memory, mistakes, adjustment, struggleCount = 0, revisionSuggestion = null, nextLessonSuggestion = null, topicMastery = null } = context;
    
    // Use the enhanced prompt builder with adaptive teaching instructions
    const systemPrompt = buildTutorPrompt({
      transcript,
      intent,
      emotion,
      topic,
      settings,
      memory,
      mistakes,
      adjustment,
      struggleCount,
      revisionSuggestion,
      nextLessonSuggestion,
      topicMastery
    });

    const userPrompt = `Student said: ${transcript}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], { temperature: 0.7, maxTokens: 700 });

      return {
        response: result.content,
        confidence: 0.9,
        needsFollowUp: Math.random() > 0.5
      };
    } catch (error) {
      console.error('OpenRouter tutor response generation failed:', error);
      throw error;
    }
  }

  async analyzeSessionQuality(transcript, metadata) {
    const prompt = `Analyze this tutoring session quality. Respond in JSON with: { "overallScore": number (0-100), "participation": number (0-100), "understanding": number (0-100), "completionQuality": number (0-100), "feedback": string, "areasForImprovement": array }.

Transcript: ${transcript?.substring(0, 2000) || ''}`;

    try {
      const result = await this._makeChatRequest([
        { role: 'system', content: 'You are an educational session quality analyzer. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ]);

      return JSON.parse(result.content);
    } catch (error) {
      console.error('OpenRouter session quality analysis failed:', error);
      return {
        overallScore: 75,
        participation: 75,
        understanding: 75,
        completionQuality: 75,
        feedback: 'Session completed',
        areasForImprovement: []
      };
    }
  }
}

/**
 * Mock AI Provider
 * Simulates AI responses for development and testing
 */
class MockAIProvider extends AIProviderInterface {
  constructor() {
    super('');
    console.log('🤖 Using Mock AI Provider');
  }

  async verifyEducationalContent(content) {
    // Simulate processing delay
    await this._simulateDelay(300, 800);

    const educationalKeywords = [
      'question', 'topic', 'chapter', 'subject', 'lesson',
      'slo', 'learning outcome', 'syllabus', 'curriculum',
      'mathematics', 'physics', 'chemistry', 'biology',
      'formula', 'equation', 'definition', 'concept',
      'problem', 'exercise', 'practice', 'study'
    ];

    const lowerContent = content.toLowerCase();
    const hasEducationalContent = educationalKeywords.some(keyword => 
      lowerContent.includes(keyword)
    );

    const nonEducationalKeywords = [
      'selfie', 'meme', 'random photo', 'animal', 'car',
      'spam', 'abuse', 'unrelated', 'personal'
    ];

    const hasNonEducationalContent = nonEducationalKeywords.some(keyword =>
      lowerContent.includes(keyword)
    );

    if (hasNonEducationalContent) {
      return {
        isEducational: false,
        confidence: 0.95,
        message: 'This upload does not appear to contain educational content.',
        detectedType: 'non-educational'
      };
    }

    if (hasEducationalContent) {
      return {
        isEducational: true,
        confidence: 0.92,
        message: 'Educational content detected successfully.',
        detectedType: 'educational',
        keywords: educationalKeywords.filter(k => lowerContent.includes(k))
      };
    }

    // Default to educational if content is substantial
    if (content.length > 50) {
      return {
        isEducational: true,
        confidence: 0.75,
        message: 'Content appears to be educational based on length and structure.',
        detectedType: 'educational'
      };
    }

    return {
      isEducational: false,
      confidence: 0.60,
      message: 'Content is too short to determine educational value.',
      detectedType: 'uncertain'
    };
  }

  async extractContent(fileBuffer, fileType) {
    await this._simulateDelay(500, 1500);

    // Mock extraction based on file type
    const mockContent = {
      pdf: this._generateMockPDFContent(),
      docx: this._generateMockDOCXContent(),
      txt: this._generateMockTXTContent(),
      image: this._generateMockImageContent()
    };

    return {
      success: true,
      content: mockContent[fileType] || mockContent.txt,
      topics: this._generateMockTopics(),
      questions: this._generateMockQuestions(),
      slos: this._generateMockSLOs(),
      metadata: {
        fileType,
        extractedAt: new Date().toISOString(),
        wordCount: mockContent[fileType]?.split(' ').length || 100
      }
    };
  }

  async categorizeContent(content) {
    await this._simulateDelay(200, 500);

    const subjects = [
      'Mathematics', 'Physics', 'Chemistry', 'Biology',
      'Computer Science', 'English', 'General Science', 'Other'
    ];

    const lowerContent = content.toLowerCase();
    const scores = {};

    subjects.forEach(subject => {
      const keywords = this._getSubjectKeywords(subject);
      const matches = keywords.filter(k => lowerContent.includes(k.toLowerCase())).length;
      scores[subject] = matches;
    });

    // Find highest scoring subject
    const maxScore = Math.max(...Object.values(scores));
    const primarySubject = Object.keys(scores).find(key => scores[key] === maxScore);

    return {
      primarySubject: maxScore > 0 ? primarySubject : 'Other',
      confidence: maxScore > 0 ? Math.min(0.9, 0.5 + (maxScore * 0.1)) : 0.4,
      allScores: scores,
      detectedKeywords: this._getSubjectKeywords(primarySubject).filter(k => 
        lowerContent.includes(k.toLowerCase())
      )
    };
  }

  async detectDifficulty(content) {
    await this._simulateDelay(200, 400);

    const lowerContent = content.toLowerCase();
    
    // Easy indicators
    const easyKeywords = ['basic', 'introduction', 'beginner', 'simple', 'easy', 'fundamental'];
    const easyMatches = easyKeywords.filter(k => lowerContent.includes(k)).length;

    // Hard indicators
    const hardKeywords = ['advanced', 'complex', 'difficult', 'challenging', 'derivation', 'proof'];
    const hardMatches = hardKeywords.filter(k => lowerContent.includes(k)).length;

    let difficulty = 'medium';
    let confidence = 0.6;

    if (hardMatches > easyMatches) {
      difficulty = 'hard';
      confidence = 0.7 + (hardMatches * 0.05);
    } else if (easyMatches > hardMatches) {
      difficulty = 'easy';
      confidence = 0.7 + (easyMatches * 0.05);
    }

    // Cap confidence
    confidence = Math.min(confidence, 0.95);

    return {
      difficulty,
      confidence,
      score: difficulty === 'easy' ? 0.3 : difficulty === 'hard' ? 0.8 : 0.5,
      indicators: {
        easy: easyMatches,
        hard: hardMatches
      }
    };
  }

  async generateStudyPlan(topics, durationDays, metadata) {
    await this._simulateDelay(1000, 2500);

    const tasksPerDay = Math.ceil(topics.length / durationDays);
    const tasks = [];

    for (let day = 1; day <= durationDays; day++) {
      const startIndex = (day - 1) * tasksPerDay;
      const dayTopics = topics.slice(startIndex, startIndex + tasksPerDay);

      if (dayTopics.length === 0) break;

      dayTopics.forEach((topic, index) => {
        tasks.push({
          day,
          topic: topic.title || topic,
          description: topic.description || `Study ${topic}`,
          estimatedMinutes: 30 + Math.floor(Math.random() * 20),
          difficulty: topic.difficulty || 'medium',
          subject: topic.subject || metadata.subject || 'General'
        });
      });
    }

    return {
      success: true,
      plan: {
        title: `${durationDays}-Day Study Plan`,
        totalDays: durationDays,
        totalTasks: tasks.length,
        tasks,
        metadata: {
          generatedAt: new Date().toISOString(),
          model: 'mock-provider-v1',
          parameters: { durationDays, topicCount: topics.length }
        }
      }
    };
  }

  async verifyTaskCompletion(sessionData) {
    await this._simulateDelay(500, 1000);

    const { durationSeconds, interactionScore, micActiveMs, transcript } = sessionData;

    // Calculate composite score
    const durationScore = Math.min(durationSeconds / 120, 1) * 30; // Max 30 points
    const interactionScoreNormalized = Math.min(interactionScore / 10, 1) * 40; // Max 40 points
    const micScore = Math.min(micActiveMs / 45000, 1) * 20; // Max 20 points
    const transcriptScore = transcript && transcript.length > 100 ? 10 : 5; // Max 10 points

    const totalScore = Math.round(durationScore + interactionScoreNormalized + micScore + transcriptScore);
    const passedThreshold = totalScore >= 70;

    return {
      passedThreshold,
      totalScore,
      breakdown: {
        duration: Math.round(durationScore),
        interaction: Math.round(interactionScoreNormalized),
        micActive: Math.round(micScore),
        transcript: transcriptScore
      },
      feedback: passedThreshold 
        ? 'Excellent session! Task completed successfully.'
        : 'Session quality below threshold. Please try again.',
      recommendations: passedThreshold ? [] : ['Increase participation', 'Speak more clearly', 'Extend session duration']
    };
  }

  async generateTutorOpeningMessage(taskContext) {
    await this._simulateDelay(200, 400);

    const { topic, subject, difficulty } = taskContext;

    const messages = [
      `Hello. Welcome to today's study session. Today's topic is ${topic}. Let's begin.`,
      `Hi there! Ready to learn about ${topic}? This ${difficulty} level ${subject} lesson will be great.`,
      `Welcome back! Today we're covering ${topic} in ${subject}. Let's get started!`
    ];

    return {
      message: messages[Math.floor(Math.random() * messages.length)],
      tone: 'friendly',
      estimatedDuration: '2-3 minutes'
    };
  }

  async generateTutorResponse(userMessage, context) {
    await this._simulateDelay(300, 800);

    const responses = [
      "That's a great question! Let me explain...",
      "I understand what you're asking. Here's the answer...",
      "Excellent point! Let me clarify that for you...",
      "Good observation! Here's more detail..."
    ];

    return {
      response: responses[Math.floor(Math.random() * responses.length)],
      confidence: 0.85,
      needsFollowUp: Math.random() > 0.5
    };
  }

  async analyzeSessionQuality(transcript, metadata) {
    await this._simulateDelay(400, 900);

    return {
      overallScore: Math.floor(70 + Math.random() * 25),
      participation: Math.floor(70 + Math.random() * 25),
      understanding: Math.floor(70 + Math.random() * 25),
      completionQuality: Math.floor(70 + Math.random() * 25),
      feedback: 'Good session with active participation.',
      areasForImprovement: []
    };
  }

  // Helper methods for mock data generation
  _simulateDelay(min, max) {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  _generateMockPDFContent() {
    return `Chapter 1: Introduction to Algebra
This chapter covers the fundamental concepts of algebra including variables, equations, and functions.

Topics:
- Variables and Constants
- Linear Equations
- Quadratic Equations
- Functions and Graphs

Questions:
1. Solve for x: 2x + 5 = 15
2. Find the slope of the line y = 3x + 2
3. Factor the expression x² - 9

Learning Outcomes:
- Understand basic algebraic concepts
- Solve linear and quadratic equations
- Graph linear functions`;
  }

  _generateMockDOCXContent() {
    return `Physics: Newton's Laws of Motion

First Law: An object at rest stays at rest, and an object in motion stays in motion unless acted upon by an external force.

Second Law: F = ma (Force equals mass times acceleration)

Third Law: For every action, there is an equal and opposite reaction.

Practice Problems:
1. Calculate the force needed to accelerate a 5kg object at 2m/s²
2. Explain why a book stays on a table
3. Describe action-reaction pairs in walking`;
  }

  _generateMockTXTContent() {
    return `Chemistry: Atomic Structure

Topics:
- Protons, Neutrons, Electrons
- Atomic Number and Mass Number
- Electron Configuration
- Periodic Table Trends

Questions:
1. What is the atomic number of Carbon?
2. How many electrons are in the outer shell of Oxygen?
3. Explain the trend in atomic radius across a period`;
  }

  _generateMockImageContent() {
    return `Extracted from image:
Mathematics: Trigonometry

Topics detected:
- Sine, Cosine, Tangent
- Right triangle relationships
- Unit circle
- Trigonometric identities

Questions extracted:
1. Find sin(30°)
2. Calculate the missing side of a right triangle
3. Prove the identity sin²θ + cos²θ = 1`;
  }

  _generateMockTopics() {
    return [
      { title: 'Introduction to Variables', difficulty: 'easy' },
      { title: 'Linear Equations', difficulty: 'medium' },
      { title: 'Quadratic Equations', difficulty: 'hard' },
      { title: 'Functions and Graphs', difficulty: 'medium' }
    ];
  }

  _generateMockQuestions() {
    return [
      'Solve for x: 2x + 5 = 15',
      'Find the slope of the line y = 3x + 2',
      'Factor the expression x² - 9',
      'Graph the function f(x) = 2x + 1'
    ];
  }

  _generateMockSLOs() {
    return [
      'Understand basic algebraic concepts',
      'Solve linear equations',
      'Graph linear functions',
      'Apply algebra to real-world problems'
    ];
  }

  _getSubjectKeywords(subject) {
    const keywords = {
      'Mathematics': ['math', 'algebra', 'geometry', 'calculus', 'equation', 'formula', 'variable', 'function', 'graph', 'derivative', 'integral'],
      'Physics': ['physics', 'force', 'motion', 'energy', 'velocity', 'acceleration', 'newton', 'gravity', 'wave', 'optics', 'quantum'],
      'Chemistry': ['chemistry', 'atom', 'molecule', 'reaction', 'element', 'compound', 'bond', 'periodic', 'acid', 'base', 'solution'],
      'Biology': ['biology', 'cell', 'organism', 'gene', 'dna', 'protein', 'ecosystem', 'evolution', 'photosynthesis', 'respiration'],
      'Computer Science': ['computer', 'programming', 'algorithm', 'data', 'code', 'software', 'hardware', 'network', 'database', 'ai'],
      'English': ['english', 'literature', 'grammar', 'writing', 'reading', 'poetry', 'novel', 'essay', 'vocabulary', 'comprehension'],
      'General Science': ['science', 'experiment', 'hypothesis', 'observation', 'conclusion', 'method', 'research', 'analysis', 'data'],
      'Other': ['study', 'learn', 'topic', 'chapter', 'lesson', 'subject', 'course', 'education']
    };
    return keywords[subject] || keywords['Other'];
  }
}

/**
 * Factory function to get the appropriate AI provider
 */
export function getAIProvider() {
  switch (AI_PROVIDER) {
    case AI_PROVIDERS.MOCK:
      return new MockAIProvider();
    case AI_PROVIDERS.OPENAI:
      // Future: return new OpenAIProvider(AI_PROVIDER_API_KEY);
      console.warn('OpenAI provider not yet implemented, falling back to mock');
      return new MockAIProvider();
    case AI_PROVIDERS.GEMINI:
      // Future: return new GeminiProvider(AI_PROVIDER_API_KEY);
      console.warn('Gemini provider not yet implemented, falling back to mock');
      return new MockAIProvider();
    case AI_PROVIDERS.CLAUDE:
      // Future: return new ClaudeProvider(AI_PROVIDER_API_KEY);
      console.warn('Claude provider not yet implemented, falling back to mock');
      return new MockAIProvider();
    case AI_PROVIDERS.OPENROUTER:
      const openrouterApiKey = process.env.OPENROUTER_API_KEY || AI_PROVIDER_API_KEY;
      const openrouterBaseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
      const openrouterModel = process.env.OPENROUTER_MODEL;
      if (!openrouterApiKey) {
        console.warn('OpenRouter API key not found, falling back to mock');
        return new MockAIProvider();
      }
      return new OpenRouterProvider(openrouterApiKey, openrouterBaseUrl, openrouterModel);
    default:
      console.warn(`Unknown provider ${AI_PROVIDER}, falling back to mock`);
      return new MockAIProvider();
  }
}

export { AIProviderInterface, MockAIProvider, OpenRouterProvider };
