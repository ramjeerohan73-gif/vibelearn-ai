import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';
import { getAIProvider } from '../services/ai/providerInterface.js';

/**
 * Generate AI reading content for Reading Practice
 * Always generates exactly 15 lines for Reading Practice
 */
export async function generateReadingContent(req, res) {
  try {
    const { language, difficulty, mode, topic } = req.body;

    // Validate input
    if (!language || !difficulty || !mode) {
      return res.status(400).json({
        success: false,
        error: 'Language, difficulty, and mode are required'
      });
    }

    // Get AI provider
    const provider = getAIProvider();
    console.log(`📖 Reading Practice using AI provider: ${process.env.AI_PROVIDER || 'default'}`);

    // Determine vocabulary level and topic type based on difficulty
    let vocabularyLevel = 'simple';
    let topicType = 'daily life';
    
    if (difficulty === 'basic') {
      vocabularyLevel = 'simple';
      topicType = 'daily life';
    } else if (difficulty === 'intermediate') {
      vocabularyLevel = 'medium';
      topicType = 'conversation';
    } else if (difficulty === 'advanced') {
      vocabularyLevel = 'complex';
      topicType = 'professional';
    } else if (difficulty === 'expert') {
      vocabularyLevel = 'native';
      topicType = 'academic';
    }

    const prompt = `Generate a reading passage for ${language} language practice.
    
Difficulty level: ${difficulty}
Practice mode: ${mode}
${topic ? `Topic: ${topic}` : `Topic: ${topicType} topics`}

CRITICAL REQUIREMENTS:
- Generate exactly 15 separate lines (not sentences, but individual lines)
- Each line should be a complete thought suitable for reading practice
- Return content as an array of 15 strings
- Use ${vocabularyLevel} vocabulary appropriate for ${difficulty} level
- Make it suitable for reading aloud (1-2 minutes of speaking practice)
- Include a title
- Focus on ${topicType} topics
- Lines should flow naturally when read aloud

Format the response as JSON:
{
  "title": "Title of the passage",
  "content": ["line 1", "line 2", "line 3", ..., "line 15"],
  "topic": "main topic",
  "estimated_reading_time": "1-2 minutes"
}`;

    console.log(`📖 Reading Practice Request - Language: ${language}, Difficulty: ${difficulty}, Mode: ${mode}`);
    console.log(`📖 Prompt being sent to AI:`, prompt.substring(0, 200) + '...');

    // Use AI provider to generate content
    const completion = await provider._makeChatRequest([
      {
        role: 'system',
        content: 'You are a language learning content generator. Create engaging, appropriate reading passages for language learners. Always respond with valid JSON.'
      },
      {
        role: 'user',
        content: prompt
      }
    ], {
      temperature: 0.7,
      maxTokens: 1000
    });

    console.log(`📖 AI Response received:`, completion.content.substring(0, 200) + '...');

    let generatedContent;
    try {
      generatedContent = JSON.parse(completion.content);
      
      // Ensure content is an array of exactly 15 lines
      if (Array.isArray(generatedContent.content)) {
        // Ensure exactly 15 lines
        while (generatedContent.content.length < 15) {
          generatedContent.content.push('Continue reading to practice more.');
        }
        if (generatedContent.content.length > 15) {
          generatedContent.content = generatedContent.content.slice(0, 15);
        }
      } else if (typeof generatedContent.content === 'string') {
        // Convert string to array of lines
        const lines = generatedContent.content.split('.').filter(s => s.trim());
        while (lines.length < 15) {
          lines.push('Continue reading to practice more.');
        }
        generatedContent.content = lines.slice(0, 15);
      }
    } catch (parseError) {
      // Fallback if JSON parsing fails
      const fallbackContent = completion.choices[0].message.content;
      const lines = fallbackContent.split('.').filter(s => s.trim());
      while (lines.length < 15) {
        lines.push('Continue reading to practice more.');
      }
      generatedContent = {
        title: `${language} Practice`,
        content: lines.slice(0, 15),
        topic: topic || 'General'
      };
    }

    // Calculate word count and estimated reading time
    const contentText = Array.isArray(generatedContent.content) 
      ? generatedContent.content.join(' ') 
      : generatedContent.content;
    const wordCount = contentText.split(/\s+/).length;
    const estimatedReadingTime = Math.ceil(wordCount / 150);

    // Save to database (separate table for reading practice)
    const contentId = randomUUID();
    await execute(
      `INSERT INTO reading_content (id, language, difficulty, mode, title, content, topic, word_count, estimated_reading_time, generated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [contentId, language, difficulty, mode, generatedContent.title, JSON.stringify(generatedContent.content), generatedContent.topic, wordCount, estimatedReadingTime, 'openai']
    );

    res.json({
      success: true,
      data: {
        id: contentId,
        title: generatedContent.title,
        content: generatedContent.content,
        topic: generatedContent.topic,
        word_count: wordCount,
        estimated_reading_time: estimatedReadingTime,
        difficulty: difficulty,
        generated_by: 'openai'
      }
    });
  } catch (error) {
    console.error('Error generating reading content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate content. Please try again.'
    });
  }
}

/**
 * Create a new reading practice session
 */
export async function createReadingSession(req, res) {
  try {
    const { language, difficulty, mode } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!language || !difficulty || !mode) {
      return res.status(400).json({
        success: false,
        error: 'Language, difficulty, and mode are required'
      });
    }

    const sessionId = randomUUID();
    await execute(
      `INSERT INTO reading_practice_sessions (id, user_id, language, difficulty, mode, total_lines, current_line, status, started_at)
       VALUES ($1, $2, $3, $4, $5, 15, 0, 'in_progress', datetime('now'))`,
      [sessionId, userId, language, difficulty, mode]
    );

    res.json({
      success: true,
      data: {
        id: sessionId,
        language,
        difficulty,
        mode,
        total_lines: 15,
        current_line: 0,
        status: 'in_progress'
      }
    });
  } catch (error) {
    console.error('Error creating reading practice session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create session. Please try again.'
    });
  }
}
