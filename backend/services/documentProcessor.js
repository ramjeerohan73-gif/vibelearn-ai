import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { config } from '../config/studyPlanConfig.js';
import { generateChatCompletion } from '../utils/openaiHelper.js';

/**
 * Document Processor Service
 * Handles PDF, DOCX, and TXT text extraction and topic identification
 */

/**
 * Validate file before processing
 */
export function validateFile(file) {
  if (!file) {
    throw new Error('No file provided');
  }

  if (file.size > config.MAX_FILE_SIZE) {
    throw new Error(`File size exceeds maximum limit of ${config.MAX_FILE_SIZE / 1024 / 1024} MB`);
  }

  if (file.size < 100) {
    throw new Error('File is too small. Please upload a document with actual content.');
  }

  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  if (!allowedTypes.includes(file.mimetype) && !file.originalname.match(/\.(pdf|docx|txt)$/i)) {
    throw new Error('Invalid file type. Only PDF, DOCX, and TXT files are allowed');
  }

  // Check for suspicious file names (potential malicious files)
  const suspiciousPatterns = [
    /\.exe$/i, /\.bat$/i, /\.sh$/i, /\.cmd$/i,
    /\.scr$/i, /\.vbs$/i, /\.js$/i, /\.jar$/i,
    /\$\.|~\$|\.tmp$/i, /con|prn|aux|nul/i
  ];
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(file.originalname)) {
      throw new Error('Suspicious file name detected. This file type is not allowed.');
    }
  }

  return true;
}

/**
 * Validate educational content using DeepSeek AI
 * Rejects non-educational uploads (cartoons, invoices, random photos, etc.)
 */
async function validateEducationalContent(text) {
  const cleanedText = cleanText(text);
  const textSample = cleanedText.substring(0, 3000); // Use first 3000 chars for validation

  // Quick keyword-based pre-check for obvious non-educational content
  const nonEducationalKeywords = [
    'invoice', 'receipt', 'bill', 'payment', 'cartoon', 'comic',
    'meme', 'selfie', 'random photo', 'personal photo', 'advertisement',
    'spam', 'abuse', 'unrelated content', 'social media post',
    'price list', 'menu', 'catalog', 'brochure', 'flyer'
  ];

  const lowerText = textSample.toLowerCase();
  for (const keyword of nonEducationalKeywords) {
    if (lowerText.includes(keyword)) {
      const matchCount = (lowerText.match(new RegExp(keyword, 'gi')) || []).length;
      if (matchCount > 2) {
        return {
          isEducational: false,
          confidence: 0.95,
          message: `This document appears to be ${keyword} content, which is not suitable for study planning. Please upload educational materials like syllabi, question papers, textbooks, or study notes.`,
          detectedType: 'non-educational'
        };
      }
    }
  }

  // Use DeepSeek for AI validation
  const prompt = `You are an expert educational content validator. Analyze the following text and determine if it contains educational material suitable for learning and study planning.

Text sample:
${textSample}

Evaluate the content and respond in strict JSON format:
{
  "isEducational": boolean,
  "confidence": number (0-1),
  "message": string (brief explanation),
  "detectedType": string ("educational", "non-educational", "uncertain"),
  "educationalIndicators": array of strings (if educational),
  "nonEducationalIndicators": array of strings (if not educational)
}

Educational content includes:
- Syllabi, curriculum documents
- Question papers, practice tests
- Textbooks, study notes, lecture notes
- Learning materials, tutorials
- Academic papers, research articles

Non-educational content includes:
- Invoices, receipts, bills
- Cartoons, comics, memes
- Advertisements, marketing materials
- Personal photos, random images
- Social media posts
- Price lists, menus, catalogs

Be strict but fair. If content is ambiguous, mark as uncertain with lower confidence.`;

  try {
    const response = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      messages: [
        { role: 'system', content: 'You are an educational content validator. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    const responseText = response.choices[0]?.message?.content || '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const validation = JSON.parse(jsonMatch[0]);
      
      if (!validation.isEducational) {
        return {
          isEducational: false,
          confidence: validation.confidence || 0.7,
          message: validation.message || 'This document does not appear to contain educational content suitable for study planning. Please upload syllabi, question papers, textbooks, or study notes.',
          detectedType: validation.detectedType || 'non-educational'
        };
      }
      
      return {
        isEducational: true,
        confidence: validation.confidence || 0.8,
        message: validation.message || 'Educational content detected successfully.',
        detectedType: validation.detectedType || 'educational',
        educationalIndicators: validation.educationalIndicators || []
      };
    }
  } catch (error) {
    console.error('AI educational validation failed, using fallback:', error);
  }

  // Fallback: keyword-based validation
  const educationalKeywords = [
    'question', 'topic', 'chapter', 'subject', 'lesson', 'study', 'learn',
    'syllabus', 'curriculum', 'exam', 'test', 'quiz', 'assignment',
    'math', 'science', 'physics', 'chemistry', 'biology', 'history',
    'formula', 'equation', 'definition', 'concept', 'theory', 'principle'
  ];

  const keywordMatches = educationalKeywords.filter(k => lowerText.includes(k)).length;
  const isEducational = keywordMatches >= 3 || cleanedText.length > 500;

  return {
    isEducational,
    confidence: isEducational ? 0.7 : 0.5,
    message: isEducational 
      ? 'Educational content detected based on keyword analysis.'
      : 'Unable to confirm educational value. Please ensure the document contains study-related content.',
    detectedType: isEducational ? 'educational' : 'uncertain'
  };
}

/**
 * Extract text from PDF
 */
async function extractTextFromPDF(buffer) {
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

/**
 * Extract text from DOCX
 */
async function extractTextFromDOCX(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error('DOCX extraction error:', error);
    throw new Error('Failed to extract text from DOCX');
  }
}

/**
 * Extract text from TXT
 */
function extractTextFromTXT(buffer) {
  try {
    return buffer.toString('utf-8');
  } catch (error) {
    console.error('TXT extraction error:', error);
    throw new Error('Failed to extract text from TXT');
  }
}

/**
 * Extract text from file based on type
 */
export async function extractTextFromFile(file) {
  validateFile(file);

  const buffer = file.buffer;

  if (file.mimetype === 'application/pdf' || file.originalname.match(/\.pdf$/i)) {
    return await extractTextFromPDF(buffer);
  } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.originalname.match(/\.docx$/i)) {
    return await extractTextFromDOCX(buffer);
  } else if (file.mimetype === 'text/plain' || file.originalname.match(/\.txt$/i)) {
    return extractTextFromTXT(buffer);
  } else {
    throw new Error('Unsupported file type');
  }
}

/**
 * Clean extracted text
 */
function cleanText(text) {
  const cleaned = text
    .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
    .replace(/[^\x20-\x7E\n]/g, '') // Remove non-ASCII characters except newlines
    .trim();
  
  // Validate length but don't truncate - throw error if too large
  if (cleaned.length > config.MAX_TEXT_LENGTH) {
    throw new Error(`Extracted text exceeds maximum length of ${config.MAX_TEXT_LENGTH} characters. Please split your document into smaller files.`);
  }
  
  if (cleaned.length < 10) {
    throw new Error('Extracted text is too short. Please ensure the document contains readable text.');
  }
  
  return cleaned;
}

/**
 * Detect document type using pattern analysis
 * Returns: 'question_paper', 'notes', 'textbook', 'mixed'
 */
export function detectDocumentType(text) {
  const cleanedText = cleanText(text);
  const lines = cleanedText.split('\n');
  
  let questionPatterns = 0;
  let topicPatterns = 0;
  let textbookPatterns = 0;
  
  // Question patterns
  const questionRegex = [
    /^\s*(Q\d+|Question\s+\d+|\d+[\.)]\s)/i,
    /^\s*\(\s*[A-D]\s*\)/i, // MCQ options
    /^\s*(True|False)\s*[\.:]?/i,
    /^\s*(Fill\s+in\s+the\s+blanks?|Complete\s+the\s+sentence)/i,
    /^\s*(Short\s+Answer|Long\s+Answer|Essay)/i
  ];
  
  // Topic/heading patterns
  const topicRegex = [
    /^(Chapter|Unit|Section|Topic|Lesson)\s+\d+/i,
    /^\d+\.\s+[A-Z][^a-z]/, // Numbered headings
    /^[A-Z][A-Z\s]{5,30}$/, // All caps headings
    /^\s*[-•*]\s+[A-Z]/ // Bullet points
  ];
  
  // Textbook patterns
  const textbookRegex = [
    /^\s*(Introduction|Summary|Conclusion|Key\s+Points|Objectives)/i,
    /^\s*(Definition|Example|Note|Important)/i,
    /^\s*Fig(?:ure)?\s+\d+/i,
    /^\s*Table\s+\d+/i
  ];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length < 3) continue;
    
    for (const pattern of questionRegex) {
      if (pattern.test(trimmed)) {
        questionPatterns++;
        break;
      }
    }
    
    for (const pattern of topicRegex) {
      if (pattern.test(trimmed)) {
        topicPatterns++;
        break;
      }
    }
    
    for (const pattern of textbookRegex) {
      if (pattern.test(trimmed)) {
        textbookPatterns++;
        break;
      }
    }
  }
  
  const totalLines = lines.filter(l => l.trim().length > 3).length;
  const questionRatio = questionPatterns / totalLines;
  const topicRatio = topicPatterns / totalLines;
  const textbookRatio = textbookPatterns / totalLines;
  
  // Decision logic using centralized config
  if (questionRatio > config.DOCUMENT_DETECTION.QUESTION_RATIO_THRESHOLD) {
    // Strong question presence
    if (topicRatio > config.DOCUMENT_DETECTION.TOPIC_RATIO_THRESHOLD || textbookRatio > config.DOCUMENT_DETECTION.TEXTBOOK_RATIO_THRESHOLD) {
      return 'mixed';
    }
    return 'question_paper';
  }
  
  if (topicRatio > config.DOCUMENT_DETECTION.TOPIC_RATIO_THRESHOLD) {
    if (textbookRatio > config.DOCUMENT_DETECTION.TEXTBOOK_RATIO_THRESHOLD) {
      return 'textbook';
    }
    return 'notes';
  }
  
  if (textbookRatio > config.DOCUMENT_DETECTION.TEXTBOOK_RATIO_THRESHOLD) {
    return 'textbook';
  }
  
  // Default fallback
  return 'notes';
}

/**
 * Extract questions using regex patterns (before AI fallback) with metadata
 */
function extractQuestionsRegex(text) {
  const questions = [];
  const lines = text.split('\n');
  let currentQuestion = null;
  let questionNumber = 0;
  
  // Question start patterns
  const questionStartPatterns = [
    /^\s*(Q\d+|Question\s+\d+)[:\.)]?\s*(.*)$/i,
    /^\s*(\d+)[\.)]\s*(.*)$/,
    /^\s*\((\d+)\)\s*(.*)$/
  ];
  
  // Detect question type from patterns
  function detectQuestionType(questionText) {
    const lower = questionText.toLowerCase();
    if (lower.includes('true') && lower.includes('false')) return 'true_false';
    if (lower.includes('fill in the blank') || lower.includes('_____')) return 'fill_blanks';
    if (/\([A-D]\)|[a-d]\)/i.test(questionText)) return 'mcq';
    if (questionText.length > 200) return 'long_answer';
    if (/calculate|solve|find|determine/i.test(questionText)) return 'numerical';
    return 'short_answer';
  }
  
  // Detect difficulty from keywords
  function detectDifficulty(questionText) {
    const lower = questionText.toLowerCase();
    const hardKeywords = ['derive', 'prove', 'complex', 'advanced', 'challenging', 'difficult'];
    const easyKeywords = ['basic', 'simple', 'easy', 'introduction', 'fundamental'];
    
    const hardCount = hardKeywords.filter(k => lower.includes(k)).length;
    const easyCount = easyKeywords.filter(k => lower.includes(k)).length;
    
    if (hardCount > easyCount) return 'hard';
    if (easyCount > hardCount) return 'easy';
    return 'medium';
  }
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Check if this line starts a new question
    let isQuestionStart = false;
    let match = null;
    
    for (const pattern of questionStartPatterns) {
      match = trimmed.match(pattern);
      if (match) {
        isQuestionStart = true;
        break;
      }
    }
    
    if (isQuestionStart) {
      // Save previous question if exists
      if (currentQuestion && currentQuestion.question.length > 5) {
        questions.push(currentQuestion);
      }
      
      // Start new question
      questionNumber++;
      const questionText = match[2] || match[1] || trimmed;
      const cleanedText = questionText.replace(/^(Q\d+|Question\s+\d+|\d+[\.)])\s*/i, '').trim();
      
      currentQuestion = {
        questionNumber: questionNumber,
        question: cleanedText,
        subject: 'General',
        chapter: '',
        topic: '',
        difficulty: detectDifficulty(cleanedText),
        estimatedTime: 10,
        questionType: detectQuestionType(cleanedText),
        learningObjective: ''
      };
    } else if (currentQuestion) {
      // Continue current question (multiline)
      if (trimmed.length > 0 && !trimmed.match(/^\s*\([A-D]\)\s*/i)) {
        // Skip MCQ options, add other content
        currentQuestion.question += ' ' + trimmed;
      }
    }
  }
  
  // Don't forget the last question
  if (currentQuestion && currentQuestion.question.length > 5) {
    questions.push(currentQuestion);
  }
  
  // Filter out very short questions
  const filteredQuestions = questions.filter(q => q.question.length > 10);
  
  // Validate question count
  if (filteredQuestions.length > config.MAX_QUESTIONS) {
    throw new Error(`Document contains ${filteredQuestions.length} questions, which exceeds the maximum limit of ${config.MAX_QUESTIONS}. Please split your document into smaller files.`);
  }
  
  return filteredQuestions;
}

/**
 * Extract topics using regex patterns (before AI fallback)
 */
function extractTopicsRegex(text) {
  const topics = [];
  const lines = text.split('\n');
  
  const headingPatterns = [
    /^(\d+[\.)]\s+|[-•*]\s+)([A-Z][^.!?]*[a-z].*)$/,
    /^([A-Z][A-Z\s]{5,30})$/,
    /^(Chapter|Unit|Section|Topic|Lesson)\s+\d+[:\s]+(.+)$/i
  ];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length < 5 || trimmed.length > 100) continue;
    
    for (const pattern of headingPatterns) {
      const match = trimmed.match(pattern);
      if (match) {
        const topic = match[2] || match[1] || trimmed;
        if (!topics.includes(topic) && topics.length < config.MAX_TOPICS) {
          topics.push(topic);
        }
        break;
      }
    }
    
    if (topics.length >= config.MAX_TOPICS) break;
  }

  // If still no topics, use sentence-based extraction
  if (topics.length === 0) {
    const sentences = text.split(/[.!?]+/);
    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (trimmed.length > 10 && trimmed.length < 80 && /^[A-Z]/.test(trimmed)) {
        if (!topics.includes(trimmed) && topics.length < config.MAX_TOPICS) {
          topics.push(trimmed);
        }
      }
      if (topics.length >= config.MAX_TOPICS) break;
    }
  }

  return topics.slice(0, Math.min(50, config.MAX_TOPICS));
}

/**
 * Extract questions using AI with chunking for large texts
 */
async function extractQuestionsWithAI(text) {
  const cleanedText = cleanText(text);
  
  if (cleanedText.length < 100) {
    throw new Error('Extracted text is too short to identify questions');
  }

  // If text is small enough, process in one call
  if (cleanedText.length <= config.AI_CHUNK_SIZE) {
    return await extractQuestionsWithAISingleChunk(cleanedText);
  }
  
  // For large texts, chunk and merge results
  return await extractQuestionsWithAIChunked(cleanedText);
}

/**
 * Extract questions from a single chunk of text with full metadata
 */
async function extractQuestionsWithAISingleChunk(text) {
  const prompt = `You are an expert educational content analyzer. Extract individual questions from the following text with full metadata.

${text}

Extract up to ${config.MAX_QUESTIONS} distinct questions. Look for patterns like:
- Q1, Q2, Question 1, Question 2
- Numbered questions (1., 2., 3.)
- Multiple choice questions
- True/False questions
- Fill in the blanks
- Short answer questions
- Long answer questions

Each question should include:
1. questionNumber: The question number (1, 2, 3, etc.)
2. question: The complete question text
3. subject: The subject (Mathematics, Physics, Chemistry, Biology, etc.) - infer from context
4. chapter: The chapter/topic if mentioned (e.g., "Algebra", "Newton's Laws")
5. topic: Specific topic within chapter (e.g., "Linear Equations", "Force")
6. difficulty: "easy", "medium", or "hard" based on complexity
7. estimatedTime: Estimated time in minutes (5-30)
8. questionType: "mcq", "true_false", "short_answer", "long_answer", "fill_blanks", "numerical"
9. learningObjective: What the student should learn (brief phrase)

Return ONLY valid JSON in this exact format:
{
  "questions": [
    {
      "questionNumber": 1,
      "question": "Question text here",
      "subject": "Mathematics",
      "chapter": "Algebra",
      "topic": "Linear Equations",
      "difficulty": "medium",
      "estimatedTime": 10,
      "questionType": "short_answer",
      "learningObjective": "Solve linear equations"
    }
  ]
}`;

  try {
    const response = await generateTutorAnswerWithRetry({
      transcript: prompt,
      intent: 'question_extraction',
      emotion: 'neutral',
      topic: 'content_analysis',
      settings: { personality: 'professional_mentor', difficulty: 'advanced' },
      memory: [],
      mistakes: [],
      adjustment: { style: 'analytical', prefix: '', voiceRate: 1 }
    });

    let questionsData;
    try {
      const jsonMatch = response.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        questionsData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI questions, using regex fallback:', parseError);
      return extractQuestionsRegex(text);
    }

    const questions = questionsData.questions || [];
    
    if (questions.length === 0) {
      throw new Error('No questions identified');
    }

    if (questions.length > config.MAX_QUESTIONS) {
      throw new Error(`AI extracted ${questions.length} questions, which exceeds the maximum limit of ${config.MAX_QUESTIONS}`);
    }

    // Validate and normalize question objects
    const normalizedQuestions = questions.map(q => ({
      questionNumber: q.questionNumber || 0,
      question: q.question || '',
      subject: q.subject || 'General',
      chapter: q.chapter || '',
      topic: q.topic || '',
      difficulty: q.difficulty || 'medium',
      estimatedTime: q.estimatedTime || 10,
      questionType: q.questionType || 'short_answer',
      learningObjective: q.learningObjective || ''
    }));

    return normalizedQuestions;
  } catch (error) {
    console.error('AI question extraction failed, using regex fallback:', error);
    return extractQuestionsRegex(text);
  }
}

/**
 * Extract questions from large text by chunking with metadata
 */
async function extractQuestionsWithAIChunked(text) {
  const chunks = [];
  const chunkSize = config.AI_CHUNK_SIZE;
  
  // Split text into chunks with overlap to avoid splitting questions
  for (let i = 0; i < text.length; i += chunkSize - 500) {
    chunks.push(text.substring(i, i + chunkSize));
  }
  
  const allQuestions = [];
  let questionCounter = 1;
  
  for (const chunk of chunks) {
    try {
      const chunkQuestions = await extractQuestionsWithAISingleChunk(chunk);
      
      // Renumber questions to maintain continuity across chunks
      const renumberedQuestions = chunkQuestions.map(q => ({
        ...q,
        questionNumber: questionCounter++
      }));
      
      allQuestions.push(...renumberedQuestions);
      
      if (allQuestions.length >= config.MAX_QUESTIONS) {
        break;
      }
    } catch (error) {
      console.error('Failed to extract questions from chunk, continuing:', error);
    }
  }
  
  // Remove duplicates while preserving order (based on question text)
  const uniqueQuestions = [];
  const seen = new Set();
  for (const question of allQuestions) {
    const normalized = question.question.toLowerCase().trim();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueQuestions.push(question);
    }
  }
  
  if (uniqueQuestions.length > config.MAX_QUESTIONS) {
    throw new Error(`Document contains ${uniqueQuestions.length} questions, which exceeds the maximum limit of ${config.MAX_QUESTIONS}`);
  }
  
  return uniqueQuestions;
}

/**
 * Wrapper for AI calls with retry logic
 */
async function generateTutorAnswerWithRetry(params, retries = config.AI_MAX_RETRIES) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await generateChatCompletion({
        model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
        messages: [
          { role: 'system', content: 'You extract educational content accurately and return only the requested JSON.' },
          { role: 'user', content: params.transcript }
        ],
        temperature: 0.2,
        max_tokens: 2000
      });
      return { text: response.choices?.[0]?.message?.content || '' };
    } catch (error) {
      if (attempt === retries - 1) {
        throw error;
      }
      
      if (error.name === 'AbortError') {
        console.warn(`AI request timed out, retry ${attempt + 1}/${retries}`);
      } else {
        console.warn(`AI request failed, retry ${attempt + 1}/${retries}:`, error.message);
      }
      
      await new Promise(resolve => setTimeout(resolve, config.AI_RETRY_DELAY_MS * (attempt + 1)));
    }
  }
  
  throw new Error('AI request failed after maximum retries');
}

/**
 * Identify topics using AI (fallback if regex fails)
 */
async function identifyTopicsWithAI(text) {
  const cleanedText = cleanText(text);
  
  if (cleanedText.length < 100) {
    throw new Error('Extracted text is too short to identify topics');
  }

  const prompt = `You are an expert educational content analyzer. Extract study topics from the following text.

${cleanedText.substring(0, config.AI_CHUNK_SIZE)}

Extract up to ${config.MAX_TOPICS} distinct, meaningful topics. Each topic should:
1. Be a clear, concise concept or skill
2. Be specific enough to study independently
3. Be relevant to the subject matter
4. Not be duplicates or very similar to other topics

Return ONLY valid JSON in this exact format:
{
  "topics": [
    "Topic 1",
    "Topic 2",
    "Topic 3"
  ]
}`;

  try {
    const response = await generateTutorAnswerWithRetry({
      transcript: prompt,
      intent: 'topic_extraction',
      emotion: 'neutral',
      topic: 'content_analysis',
      settings: { personality: 'professional_mentor', difficulty: 'advanced' },
      memory: [],
      mistakes: [],
      adjustment: { style: 'analytical', prefix: '', voiceRate: 1 }
    });

    let topicsData;
    try {
      const jsonMatch = response.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        topicsData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI topics, using regex fallback:', parseError);
      return extractTopicsRegex(cleanedText);
    }

    const topics = topicsData.topics || [];
    
    if (topics.length === 0) {
      throw new Error('No topics identified');
    }

    if (topics.length > config.MAX_TOPICS) {
      throw new Error(`AI extracted ${topics.length} topics, which exceeds the maximum limit of ${config.MAX_TOPICS}`);
    }

    return topics;
  } catch (error) {
    console.error('AI topic identification failed, using regex fallback:', error);
    return extractTopicsRegex(cleanedText);
  }
}

/**
 * Extract questions from document (regex first, AI fallback)
 * Returns array of question objects with full metadata
 */
export async function extractQuestions(text) {
  const cleanedText = cleanText(text);
  
  // Try regex extraction first
  const regexQuestions = extractQuestionsRegex(cleanedText);
  
  // If regex found sufficient questions, return them
  if (regexQuestions.length >= 3) {
    console.log(`[DOCUMENT PROCESSOR] Extracted ${regexQuestions.length} questions using regex with metadata`);
    return regexQuestions;
  }
  
  // Fallback to AI if regex didn't find enough questions
  console.log('[DOCUMENT PROCESSOR] Regex extraction insufficient, using AI fallback');
  return await extractQuestionsWithAI(cleanedText);
}

/**
 * Extract topics from document (regex first, AI fallback)
 */
export async function extractTopics(text) {
  const cleanedText = cleanText(text);
  
  // Try regex extraction first
  const regexTopics = extractTopicsRegex(cleanedText);
  
  // If regex found sufficient topics, return them
  if (regexTopics.length >= 3) {
    console.log(`[DOCUMENT PROCESSOR] Extracted ${regexTopics.length} topics using regex`);
    return regexTopics;
  }
  
  // Fallback to AI if regex didn't find enough topics
  console.log('[DOCUMENT PROCESSOR] Regex extraction insufficient, using AI fallback');
  return await identifyTopicsWithAI(cleanedText);
}

/**
 * Process document and extract content based on type detection
 */
export async function processDocument(file) {
  try {
    const text = await extractTextFromFile(file);
    
    // Validate educational content before proceeding
    console.log('[DOCUMENT PROCESSOR] Validating educational content...');
    const validation = await validateEducationalContent(text);
    
    if (!validation.isEducational) {
      console.log(`[DOCUMENT PROCESSOR] Content validation failed: ${validation.message}`);
      return {
        success: false,
        error: 'NON_EDUCATIONAL_CONTENT',
        message: validation.message,
        confidence: validation.confidence,
        detectedType: validation.detectedType
      };
    }
    
    console.log(`[DOCUMENT PROCESSOR] Content validated: ${validation.message} (confidence: ${validation.confidence})`);
    
    const documentType = detectDocumentType(text);
    
    console.log(`[DOCUMENT PROCESSOR] Detected document type: ${documentType}`);
    
    let questions = [];
    let topics = [];
    
    // Extract based on document type
    switch (documentType) {
      case 'question_paper':
        questions = await extractQuestions(text);
        break;
      case 'notes':
      case 'textbook':
        topics = await extractTopics(text);
        break;
      case 'mixed':
        // Extract both for mixed documents
        questions = await extractQuestions(text);
        topics = await extractTopics(text);
        break;
      default:
        // Default to topic extraction
        topics = await extractTopics(text);
    }
    
    return {
      success: true,
      documentType,
      questions: questions.length > 0 ? questions : undefined,
      topics: topics.length > 0 ? topics : undefined,
      textLength: text.length,
      questionCount: questions.length,
      topicCount: topics.length,
      validation: {
        isEducational: validation.isEducational,
        confidence: validation.confidence,
        message: validation.message,
        indicators: validation.educationalIndicators || []
      }
    };
  } catch (error) {
    console.error('Document processing error:', error);
    throw new Error(`Failed to process document: ${error.message}`);
  }
}
