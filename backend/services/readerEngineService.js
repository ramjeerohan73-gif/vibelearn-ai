import { query, execute } from '../config/database.js';
import { randomUUID } from 'crypto';
import { sanitizeLanguageCode, sanitizeDifficulty, sanitizeString } from '../utils/sanitizer.js';
import { getAIProvider, MockAIProvider } from './ai/providerInterface.js';

/**
 * Digital Reader Engine Service
 * Generates reading content based on user level with multi-page support
 */

/**
 * Generate or retrieve reading content for a session
 */
export async function generateReadingContent(language, level, topic = null, useMock = false, options = {}) {
  try {
    const sanitizedLanguage = sanitizeString(language);
    const sanitizedLevel = sanitizeDifficulty(level);
    const sanitizedTopic = topic ? sanitizeString(topic) : null;

    if (!sanitizedLanguage || !sanitizedLevel) {
      throw new Error('Invalid language or level');
    }

    const previousResult = await query(
      `SELECT * FROM generated_readings
       WHERE language = $1 AND level = $2
       ORDER BY created_at DESC
       LIMIT 12`,
      [sanitizedLanguage, sanitizedLevel]
    );

    // Generate new content
    if (useMock || process.env.AI_MODE === 'mock') {
      throw new Error('AI Speaking Practice requires OpenRouter; mock generation is disabled for this flow.');
    }

    return generateOpenAIContent(sanitizedLanguage, sanitizedLevel, sanitizedTopic, previousResult.rows, options);
  } catch (error) {
    console.error('Error generating reading content:', error);
    throw error;
  }
}

/**
 * Generate content using OpenAI
 */
async function generateOpenAIContent(language, level, topic, previousReadings = [], options = {}) {
  try {
    const provider = getAIProvider();
    if (provider instanceof MockAIProvider) {
      throw new Error('OpenRouter is not configured. Set AI_PROVIDER=openrouter and OPENROUTER_API_KEY.');
    }

    const vocabularyLevel = level === 'beginner' ? 'simple' : level === 'intermediate' ? 'intermediate' : 'advanced';
    const allowedTopics = [
      'Technology', 'Education', 'Climate', 'Space', 'Science', 'Friendship',
      'Health', 'History', 'Travel', 'Innovation', 'Sports', 'Artificial Intelligence',
      'Business', 'Future', 'Environment', 'Culture', 'Communication'
    ];
    const previousTitles = previousReadings
      .map((item) => `${item.title}: ${String(item.content || '').slice(0, 180)}`)
      .join('\n');

    const prompt = `Generate a reading passage for ${language} language practice.

Difficulty level: ${level}
Practice mode: ${options.mode || 'basic'}
Topic: ${topic || 'Choose one automatically from: ' + allowedTopics.join(', ')}

Requirements:
- Generate exactly 15 or 16 lines
- Total length must be 150 to 220 words
- Use ${vocabularyLevel} vocabulary appropriate for ${level} level
- Make it suitable for reading aloud (1-2 minutes of speaking practice)
- Each line should be a complete thought
- Include a descriptive title
- Content should feel natural, not repetitive
- Sentences should flow naturally when read aloud
- Do not repeat or closely paraphrase any previous passage below

Previous passages to avoid:
${previousTitles || 'None'}

Format the response as JSON:
{
  "title": "Title of the passage",
  "content": ["line 1", "line 2", "... exactly 15 or 16 lines"],
  "topic": "main topic"
}`;

    const completion = await provider._makeChatRequest(
      [
        {
          role: 'system',
          content: 'You are a premium language learning content generator. Return only valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      { temperature: 0.85, maxTokens: 1200 }
    );

    let generatedContent;
    try {
      generatedContent = JSON.parse(completion.content.replace(/```json|```/g, '').trim());
    } catch (parseError) {
      throw new Error('OpenRouter returned unreadable paragraph JSON.');
    }

    const lines = Array.isArray(generatedContent.content)
      ? generatedContent.content.map((line) => String(line).trim()).filter(Boolean)
      : String(generatedContent.content).split(/\n+/).map((line) => line.trim()).filter(Boolean);
    const contentText = lines.join('\n');

    // Calculate metrics
    const sentences = contentText.split(/[.!?]+/).filter(s => s.trim());
    const wordCount = contentText.split(/\s+/).filter(Boolean).length;
    const estimatedReadingTime = Math.ceil(wordCount / 150 * 60); // seconds

    // Save to database
    const contentId = randomUUID();
    await execute(
      `INSERT INTO generated_readings (id, language, level, title, topic, content, word_count, sentence_count, estimated_reading_time, generated_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'openai')`,
      [contentId, language, level, generatedContent.title, generatedContent.topic, contentText, wordCount, sentences.length, estimatedReadingTime]
    );

    return {
      id: contentId,
      title: generatedContent.title,
      topic: generatedContent.topic,
      content: lines,
      word_count: wordCount,
      sentence_count: sentences.length,
      estimated_reading_time: estimatedReadingTime,
      page_number: 1,
      total_pages: 1,
      generated_by: 'openai'
    };
  } catch (error) {
    console.error('Error generating OpenAI content:', error);
    throw error;
  }
}

/**
 * Generate mock content (for testing or when OpenAI is unavailable)
 */
async function generateMockContent(language, level, topic) {
  const mockContent = {
    English: {
      beginner: {
        title: 'Daily Morning Routine',
        topic: topic || 'daily life',
        content: 'I wake up early every morning. The sun shines through my window. I brush my teeth and wash my face. Breakfast is the most important meal of the day. I eat cereal with milk and drink orange juice. Then I get dressed for school. My backpack is ready with all my books. I say goodbye to my family and leave the house. The walk to school is pleasant. I meet my friends along the way. We talk about our day ahead. School starts at eight o\'clock. I learn many new things every day. My favorite subject is English. Reading books helps me improve. Writing is also very important. I practice speaking with my classmates. The teacher helps us learn better. After school, I go home. I do my homework before dinner. Dinner time is with my family. We share stories about our day. Then I prepare for bed. I read a book before sleeping. Good sleep is important for health. I feel ready for tomorrow.',
        word_count: 145,
        sentence_count: 24,
        estimated_reading_time: 60
      },
      intermediate: {
        title: 'The Benefits of Regular Exercise',
        topic: topic || 'health',
        content: 'Regular exercise is essential for maintaining good health and overall well-being. Physical activity helps control weight and combats health conditions and diseases. Exercise improves mood and boosts energy levels significantly. It also promotes better sleep quality at night. Many people find that exercise is fun and social. You can join a sports team or go to the gym with friends. Setting realistic exercise goals is important for success. Starting with small steps makes it easier to build habits. Walking is a great form of low-impact exercise. Swimming works all the major muscle groups effectively. Cycling is excellent for cardiovascular health. Strength training builds muscle and increases metabolism. Flexibility exercises like yoga improve range of motion. Consistency is more important than intensity when beginning. Finding activities you enjoy makes exercise sustainable. Listening to music can make workouts more enjoyable. Tracking your progress helps maintain motivation. Remember to stay hydrated during exercise. Proper nutrition supports your fitness goals. Rest and recovery are equally important. Consult a doctor before starting new exercise programs. Your body will thank you for staying active.',
        word_count: 185,
        sentence_count: 20,
        estimated_reading_time: 75
      },
      advanced: {
        title: 'The Impact of Artificial Intelligence on Modern Society',
        topic: topic || 'technology',
        content: 'Artificial intelligence has fundamentally transformed the way we live, work, and interact with technology. Machine learning algorithms power everything from recommendation systems to autonomous vehicles. Natural language processing enables computers to understand and generate human language with remarkable accuracy. Computer vision allows machines to interpret and analyze visual information from the world around us. These technologies are revolutionizing industries including healthcare, finance, transportation, and entertainment. In healthcare, AI assists doctors in diagnosing diseases and developing personalized treatment plans. Financial institutions use AI for fraud detection and algorithmic trading. Self-driving cars promise to reduce accidents and improve traffic efficiency. However, the rapid advancement of AI raises important ethical considerations. Questions about privacy, bias, and job displacement require careful thought and regulation. Ensuring AI systems are transparent and accountable is crucial for public trust. The future of AI holds both tremendous promise and significant challenges. Collaboration between technologists, policymakers, and society is essential. We must harness AI\'s potential while mitigating its risks. Education systems need to adapt to prepare future generations. Lifelong learning will become increasingly important in an AI-driven world. The relationship between humans and machines will continue to evolve. Ultimately, AI should augment human capabilities rather than replace them.',
        word_count: 220,
        sentence_count: 26,
        estimated_reading_time: 90
      }
    },
    Hindi: {
      beginner: {
        title: 'मेरा परिवार',
        topic: topic || 'family',
        content: 'मेरे परिवार में चार सदस्य हैं। मेरे पिताजी एक डॉक्टर हैं। मेरी मां एक शिक्षक हैं। मेरी एक बहन है जो स्कूल में पढ़ती है। हम सभी मिलकर खुश रहते हैं। हमारा घर बहुत सुंदर है। मैं अपने परिवार से बहुत प्यार करता हूं। हम सभी मिलकर खाना खाते हैं। शाम को हम बाहर घूमने जाते हैं। मेरे पिताजी मुझे पढ़ाई में मदद करते हैं। मेरी मां अच्छा खाना बनाती हैं। मेरी बहन मुझे खेलने में साथ देती है। हम रविवार को मंदिर जाते हैं। हमारा परिवार बहुत प्यारा है।',
        word_count: 65,
        sentence_count: 14,
        estimated_reading_time: 45
      },
      intermediate: {
        title: 'भारत की संस्कृति',
        topic: topic || 'culture',
        content: 'भारत एक विविध संस्कृति वाला देश है। यहाँ विभिन्न धर्मों और भाषाओं के लोग रहते हैं। हिंदी भारत की राष्ट्रभाषा है। भारत की इतिहास बहुत समृद्ध है। यहाँ कई ऐतिहासिक स्थान हैं। ताज महल भारत का प्रमुख पर्यटन स्थल है। भारतीय खाना दुनिया भर में प्रसिद्ध है। दीवाली और होली मुख्य त्योहार हैं। भारतीय संगीत और नृत्य कलाएं बहुत सुंदर हैं। योग भारत की देन है। भारत विज्ञान और प्रौद्योगिकी में भी आगे है।',
        word_count: 85,
        sentence_count: 11,
        estimated_reading_time: 55
      },
      advanced: {
        title: 'भारत की आर्थिक प्रगति',
        topic: topic || 'economics',
        content: 'भारत दुनिया की सबसे तेजी से बढ़ती अर्थव्यवस्थाओं में से एक है। पिछले कुछ दशकों में भारत ने आर्थिक क्षेत्र में उल्लेखनीय प्रगति की है। सूचना प्रौद्योगिकी और सेवा क्षेत्र में भारत का योगदान महत्वपूर्ण है। डिजिटल भारत पहल ने ग्रामीण क्षेत्रों में भी इंटरनेट पहुंच को बढ़ाया है। स्टार्टअप संस्कृति युवाओं के बीच लोकप्रिय हो रही है। मेक इन इंडिया अभियान निर्माण क्षेत्र को बढ़ावा दे रहा है। नवीकरणीय ऊर्जा क्षेत्र में भी भारत आगे बढ़ रहा है। अंतरराष्ट्रीय व्यापार में भारत की भूमिका महत्वपूर्ण है।',
        word_count: 110,
        sentence_count: 8,
        estimated_reading_time: 70
      }
    },
    Spanish: {
      beginner: {
        title: 'Mi Familia',
        topic: topic || 'family',
        content: 'Mi familia es grande y amorosa. Tengo cuatro hermanos y dos padres. Vivimos en una casa bonita cerca del parque. Mi madre cocina comida deliciosa todos los días. Mi padre trabaja en una oficina importante. Mis hermanos van a la misma escuela que yo. Nos gusta jugar fútbol juntos los fines de semana. La abuela vive con nosotros también. Ella cuenta historias interesantes por las noches. Celebramos todos los cumpleaños juntos. Mi familia es muy feliz.',
        word_count: 75,
        sentence_count: 10,
        estimated_reading_time: 50
      },
      intermediate: {
        title: 'La Cultura Española',
        topic: topic || 'culture',
        content: 'España tiene una cultura rica y diversa. La arquitectura española es famosa en todo el mundo. El flamenco es un baile tradicional muy popular. La gastronomía española incluye platos como la paella. El fútbol es el deporte más amado en España. Las fiestas españolas son coloridas y alegres. El español se habla en muchos países. La literatura española tiene grandes escritores. El arte español incluye a Picasso y Dalí. España es un destino turístico popular.',
        word_count: 85,
        sentence_count: 10,
        estimated_reading_time: 55
      },
      advanced: {
        title: 'La Economía Global',
        topic: topic || 'economics',
        content: 'La economía global está experimentando cambios significativos. La tecnología está transformando los mercados internacionales. El comercio electrónico está creciendo rápidamente. Las empresas multinacionales operan en múltiples países. La sostenibilidad es una prioridad creciente. La inteligencia artificial está revolucionando la industria. Las criptomonedas están cambiando el sistema financiero. El cambio climático afecta la economía mundial. La cooperación internacional es esencial. El futuro económico depende de la innovación.',
        word_count: 95,
        sentence_count: 10,
        estimated_reading_time: 60
      }
    }
  };

  const content = mockContent[language]?.[level] || mockContent['English']['beginner'];

  // Save to database
  const contentId = randomUUID();
  await execute(
    `INSERT INTO generated_readings (id, language, level, title, topic, content, word_count, sentence_count, estimated_reading_time, generated_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'mock')`,
    [contentId, language, level, content.title, content.topic, content.content, content.word_count, content.sentence_count, content.estimated_reading_time]
  );

  return {
    id: contentId,
    title: content.title,
    topic: content.topic,
    content: content.content,
    word_count: content.word_count,
    sentence_count: content.sentence_count,
    estimated_reading_time: content.estimated_reading_time,
    page_number: 1,
    total_pages: 1,
    generated_by: 'mock'
  };
}

/**
 * Get reading content by ID
 */
export async function getReadingContent(contentId) {
  try {
    const result = await query(
      `SELECT * FROM generated_readings WHERE id = $1`,
      [contentId]
    );

    if (result.rows.length === 0) {
      throw new Error('Reading content not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Error getting reading content:', error);
    throw error;
  }
}

/**
 * Split content into pages for multi-page reading
 */
export function splitContentIntoPages(content, wordsPerPage = 50) {
  const words = content.split(/\s+/);
  const pages = [];
  
  for (let i = 0; i < words.length; i += wordsPerPage) {
    const pageWords = words.slice(i, i + wordsPerPage);
    pages.push(pageWords.join(' '));
  }
  
  return pages;
}

export default {
  generateReadingContent,
  getReadingContent,
  splitContentIntoPages
};
