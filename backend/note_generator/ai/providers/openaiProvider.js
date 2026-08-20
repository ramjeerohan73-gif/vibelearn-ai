import OpenAI from 'openai';
import { BaseAIProvider } from './baseProvider.js';

/**
 * OpenAI AI Provider Implementation
 */
export class OpenAIProvider extends BaseAIProvider {
  constructor(config) {
    super(config);
    this.name = 'OpenAI';
    this.client = null;
    this.apiKey = config.apiKey;
    this.baseURL = config.baseURL;
    // Lazy initialization - client will be created on first use
  }

  _getClient() {
    if (!this.client) {
      if (!this.apiKey) {
        throw new Error('OpenAI/OpenRouter API key is missing. Please set OPENROUTER_API_KEY environment variable.');
      }
      this.client = new OpenAI({
        apiKey: this.apiKey,
        baseURL: this.baseURL || 'https://openrouter.ai/api/v1',
        timeout: 60000
      });
    }
    return this.client;
  }

  isConfigured() {
    return !!this.apiKey;
  }

  async healthCheck() {
    try {
      if (!this.apiKey) {
        return { healthy: false, error: 'API key not configured' };
      }
      
      const client = this._getClient();
      // Simple health check by making a minimal API call
      await client.chat.completions.create({
        model: this.config.model || 'deepseek/deepseek-chat',
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 1
      });
      
      return { healthy: true };
    } catch (error) {
      return { healthy: false, error: error.message };
    }
  }

  async chatCompletion(messages, options = {}) {
    try {
      const client = this._getClient();
      const response = await client.chat.completions.create({
        model: options.model || this.config.model || 'deepseek/deepseek-chat',
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.maxTokens || 2000,
        top_p: options.topP || 1,
        frequency_penalty: options.frequencyPenalty || 0,
        presence_penalty: options.presencePenalty || 0
      });

      return {
        content: response.choices[0].message.content,
        usage: response.usage,
        model: response.model
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('OpenAI service unavailable');
    }
  }

  async validateEducationalContent(text, filename) {
    const systemPrompt = `You are an expert content classifier. Analyze the uploaded content and determine if it is educational material.

Evaluate the content for:
1. Educational content (textbooks, lecture notes, study materials)
2. Lecture content (classroom materials, presentations)
3. Study material (summaries, guides, tutorials)
4. Textbook content (formal educational publications)
5. Class notes (student or teacher notes)
6. Assignment content (homework, projects)
7. Exam papers (tests, quizzes)
8. Random content (non-educational)
9. Personal photos (selfies, family photos)
10. Memes or entertainment content
11. NSFW content
12. Illegal content

Return a JSON response with:
{
  "valid": boolean,
  "content_type": string,
  "subject": string,
  "confidence": number (0-100),
  "educational_probability": number (0-100),
  "lecture_probability": number (0-100),
  "spam_probability": number (0-100),
  "nsfw_probability": number (0-100),
  "student_material_score": number (0-100),
  "reason": string
}`;

    const userPrompt = `Filename: ${filename}\n\nContent preview (first 2000 characters):\n${text.substring(0, 2000)}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.3 });

    const result = JSON.parse(response.content);
    
    if (result.student_material_score < 70) {
      return {
        valid: false,
        reason: 'This file does not appear to be educational content.',
        ...result
      };
    }

    return result;
  }

  async classifyLectureContent(text) {
    const systemPrompt = `You are an expert academic classifier. Analyze the educational content and classify it.

Determine:
1. Subject (Biology, Physics, Chemistry, Mathematics, Computer Science, Economics, History, Law, etc.)
2. Topic (specific subject area)
3. Chapter (if applicable)
4. Difficulty (beginner, intermediate, advanced, expert)
5. Academic level (elementary, middle, high_school, undergraduate, graduate, professional)

Return a JSON response with:
{
  "subject": string,
  "topic": string,
  "chapter": string,
  "difficulty": string,
  "academic_level": string,
  "subject_confidence": number (0-100),
  "topic_confidence": number (0-100),
  "overall_confidence": number (0-100)
}`;

    const userPrompt = `Content:\n${text.substring(0, 3000)}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.3 });

    return JSON.parse(response.content);
  }

  async detectQuestions(text) {
    const systemPrompt = `You are an expert question detector. Analyze the content and count different types of questions.

Detect and count:
1. MCQs (Multiple Choice Questions)
2. Short Questions
3. Long Questions
4. Past Papers
5. Assignments
6. Exam Questions
7. Practice Questions

Return a JSON response with:
{
  "total_questions": number,
  "mcq_count": number,
  "short_question_count": number,
  "long_question_count": number,
  "past_paper_count": number,
  "assignment_count": number,
  "exam_question_count": number,
  "practice_question_count": number,
  "question_types": array of strings,
  "show_page_selector": boolean
}`;

    const userPrompt = `Content:\n${text}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.2 });

    const result = JSON.parse(response.content);
    result.show_page_selector = result.total_questions > 10;
    
    return result;
  }

  async generateKnowledgeGraph(text) {
    const systemPrompt = `You are an expert knowledge graph builder. Analyze the content and create a semantic map.

Identify:
1. Main concepts
2. Sub-concepts
3. Relationships between concepts
4. Definitions
5. Formulas
6. Examples
7. Case studies
8. Processes
9. Timelines
10. Diagrams

Return a JSON response with:
{
  "nodes": array of {id, label, type, description},
  "edges": array of {source, target, relationship},
  "concepts": array of strings,
  "relationships": array of strings,
  "semantic_map": object
}`;

    const userPrompt = `Content:\n${text.substring(0, 4000)}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.4 });

    return JSON.parse(response.content);
  }

  async generateNotes(content, classification, mode = 'summary', pageCount = 0) {
    const modePrompts = {
      summary: 'Generate concise summary notes that capture the main concepts and key points.',
      exam: 'Generate exam-focused notes with emphasis on important concepts, likely exam questions, and test-taking tips.',
      revision: 'Generate revision notes optimized for quick review before exams with mnemonics and memory tricks.',
      detailed: 'Generate comprehensive detailed notes with in-depth explanations, examples, and complete coverage.',
      crash: 'Generate ultra-condensed 1-page crash notes for 30-minute revision before exam.'
    };

    const systemPrompt = `You are a world-class professor, examiner, curriculum designer, memory expert, visual educator, and academic note-taking specialist.

Transform the uploaded content into the highest-quality study notes possible.

${modePrompts[mode]}

Your notes must include:
- Clear headings and subheadings
- Key points and important facts
- Examples and case studies
- Exam tips and common mistakes
- Memory tricks and mnemonics
- Concept maps and visual learning elements
- Tables, comparison charts, and timelines where helpful

${pageCount > 0 ? `Target length: Approximately ${pageCount} pages.` : 'Target length: Comprehensive but concise.'}

CRITICAL RULES:
- Never hallucinate or invent information
- Base everything only on the uploaded content
- Use source references internally
- If information is missing, state it clearly
- Maintain academic accuracy
- Target quality score above 95/100

Return a JSON response with:
{
  "title": string,
  "summary": string (200-300 words),
  "content": string (main notes in markdown format),
  "important_concepts": array of strings,
  "likely_exam_questions": array of strings,
  "revision_points": array of strings,
  "common_mistakes": array of strings,
  "memory_tricks": array of strings,
  "flowcharts": array of {title, description},
  "mind_maps": array of {title, description},
  "tables": array of {title, content},
  "comparison_charts": array of {title, content},
  "timelines": array of {title, content},
  "process_diagrams": array of {title, description}
}`;

    const userPrompt = `Subject: ${classification.subject}
Topic: ${classification.topic}
Difficulty: ${classification.difficulty}
Academic Level: ${classification.academic_level}

Content:
${content}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { 
      temperature: 0.7,
      maxTokens: mode === 'crash' ? 1500 : 3000
    });

    return JSON.parse(response.content);
  }

  async generateExplanation(topic, content) {
    const systemPrompt = `You are an expert educator. For the given topic, provide a comprehensive explanation that includes:

1. Definition
2. Detailed explanation
3. Why it matters
4. Real-world example
5. Exam perspective
6. Common mistakes students make

Return a JSON response with:
{
  "definition": string,
  "explanation": string,
  "importance": string,
  "real_world_example": string,
  "exam_perspective": string,
  "common_mistakes": array of strings
}`;

    const userPrompt = `Topic: ${topic}\n\nContext from content:\n${content.substring(0, 2000)}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.6 });

    return JSON.parse(response.content);
  }

  async generateLearningEnhancements(content, classification) {
    const systemPrompt = `You are a learning expert. Analyze the content and generate student learning enhancements.

Generate:
1. Most Important Concepts (top 5-10)
2. Likely Exam Questions (5-10 questions)
3. Top 10 Revision Points
4. Last Minute Revision Sheet (key points for quick review)
5. Common Mistakes to Avoid
6. Memory Tricks and Mnemonics

Return a JSON response with:
{
  "important_concepts": array of {concept, importance, explanation},
  "likely_exam_questions": array of {question, answer, marks},
  "revision_points": array of strings,
  "last_minute_revision": array of strings,
  "common_mistakes": array of {mistake, correction},
  "memory_tricks": array of {trick, concept}
}`;

    const userPrompt = `Subject: ${classification.subject}\nTopic: ${classification.topic}\n\nContent:\n${content}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.6 });

    return JSON.parse(response.content);
  }

  async generateCrashNotes(content, classification) {
    const systemPrompt = `You are an exam expert. Generate 1-page ultra-condensed crash notes for 30-minute revision before exam.

Focus on:
- Absolute must-know concepts
- Key formulas and definitions
- Critical exam points
- Quick memory triggers
- High-yield topics

Format:
- Bullet points only
- Maximum 500 words
- No explanations, just key facts
- Exam-ready format

Return a JSON response with:
{
  "title": string,
  "content": string (markdown format, ultra-condensed),
  "key_formulas": array of strings,
  "critical_definitions": array of strings,
  "exam_tips": array of strings
}`;

    const userPrompt = `Subject: ${classification.subject}\nTopic: ${classification.topic}\n\nContent:\n${content}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { 
      temperature: 0.5,
      maxTokens: 800
    });

    return JSON.parse(response.content);
  }

  async scoreNoteQuality(notes, originalContent) {
    const systemPrompt = `You are a quality assessment expert. Evaluate the generated study notes based on multiple criteria.

Score each criterion (0-100):
1. Coverage: How well does it cover the source material?
2. Accuracy: Are the facts and information correct?
3. Readability: Is it easy to understand and well-structured?
4. Exam Readiness: How useful is it for exam preparation?
5. Visual Quality: Does it include helpful visual elements?
6. Compression Efficiency: Is it concise while maintaining completeness?

Also provide:
- Overall quality score (0-100)
- Strengths (array of strings)
- Weaknesses (array of strings)
- Suggestions for improvement (array of strings)

Return a JSON response with:
{
  "coverage_score": number,
  "accuracy_score": number,
  "readability_score": number,
  "exam_readiness_score": number,
  "visual_quality_score": number,
  "compression_efficiency_score": number,
  "quality_score": number,
  "strengths": array of strings,
  "weaknesses": array of strings,
  "suggestions": array of strings
}`;

    const userPrompt = `Original Content (first 2000 characters):\n${originalContent.substring(0, 2000)}\n\nGenerated Notes:\n${JSON.stringify(notes)}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.3 });

    return JSON.parse(response.content);
  }

  async checkHallucinations(generatedContent, originalContent) {
    const systemPrompt = `You are a fact-checking expert. Verify that all statements in the generated content are grounded in the original material.

Check for:
- Invented facts not in source
- Fake formulas
- Fake definitions
- Hallucinated examples
- Information not supported by source material

Return a JSON response with:
{
  "has_hallucinations": boolean,
  "hallucinated_items": array of {statement, reason},
  "confidence": number (0-100),
  "grounded_percentage": number (0-100)
}`;

    const userPrompt = `Original Content:\n${originalContent.substring(0, 3000)}\n\nGenerated Content:\n${generatedContent.substring(0, 3000)}`;

    const response = await this.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.2 });

    return JSON.parse(response.content);
  }
}
