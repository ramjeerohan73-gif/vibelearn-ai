import { chatCompletion } from './openaiService.js';

/**
 * Generate study notes based on mode
 */
export async function generateNotes(content, classification, mode = 'summary', pageCount = 0) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { 
      temperature: 0.7,
      maxTokens: mode === 'crash' ? 1500 : 3000
    });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Note generation error:', error);
    throw new Error('Failed to generate notes');
  }
}

/**
 * Generate AI explanations for topics
 */
export async function generateExplanation(topic, content) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.6 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Explanation generation error:', error);
    throw new Error('Failed to generate explanation');
  }
}

/**
 * Generate student learning enhancements
 */
export async function generateLearningEnhancements(content, classification) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { temperature: 0.6 });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Learning enhancements generation error:', error);
    throw new Error('Failed to generate learning enhancements');
  }
}

/**
 * Generate exam crash notes (1-page ultra condensed)
 */
export async function generateCrashNotes(content, classification) {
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

  try {
    const response = await chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ], { 
      temperature: 0.5,
      maxTokens: 800
    });

    return JSON.parse(response.content);
  } catch (error) {
    console.error('Crash notes generation error:', error);
    throw new Error('Failed to generate crash notes');
  }
}
