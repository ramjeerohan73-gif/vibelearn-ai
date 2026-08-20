import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy initialization of OpenAI client to avoid crash on missing API key
let openai = null;

function getOpenAIClient() {
  if (!openai) {
    if (!process.env.OPENROUTER_API_KEY) {
      throw new Error('OPENROUTER_API_KEY environment variable is missing or empty. Please set it to use AI features.');
    }
    openai = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: process.env.OPENROUTER_BASE_URL,
      timeout: 60000
    });
  }
  return openai;
}

/**
 * Generic OpenAI chat completion function
 */
export async function chatCompletion(messages, options = {}) {
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: options.model || process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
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
    throw new Error('AI service unavailable');
  }
}

/**
 * Validate if content is educational material
 */
export async function validateEducationalContent(text, filename) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.3 });

    const result = JSON.parse(response.content);
    
    // Only accept if student_material_score > 70
    if (result.student_material_score < 70) {
      return {
        valid: false,
        reason: 'This file does not appear to be educational content.',
        ...result
      };
    }

    return result;
  } catch (error) {
    console.error('Content validation error:', error);
    throw new Error('Failed to validate content');
  }
}

/**
 * Classify lecture content (subject, topic, difficulty, academic level)
 */
export async function classifyLectureContent(text) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.3 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Lecture classification error:', error);
    throw new Error('Failed to classify lecture content');
  }
}

/**
 * Detect questions in the content
 */
export async function detectQuestions(text) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.2 });

    const result = JSON.parse(response.content);
    
    // Set page selector based on question count
    result.show_page_selector = result.total_questions > 10;
    
    return result;
  } catch (error) {
    console.error('Question detection error:', error);
    throw new Error('Failed to detect questions');
  }
}

/**
 * Generate knowledge graph and semantic map
 */
export async function generateKnowledgeGraph(text) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.4 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Knowledge graph generation error:', error);
    throw new Error('Failed to generate knowledge graph');
  }
}
