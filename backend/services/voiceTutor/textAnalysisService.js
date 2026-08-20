const EMOTION_PATTERNS = [
  { emotion: 'frustration', score: 0.9, words: ['hate', 'angry', 'annoyed', 'frustrated', 'too hard', 'impossible', 'fed up'] },
  { emotion: 'confusion', score: 0.85, words: ['confused', "don't understand", 'dont understand', "didn't understand", 'didnt understand', 'what means', 'how', 'why', 'stuck', 'lost', 'not clear', 'difficult', 'hard', 'explain again', 'explain more', 'can you explain', 'i dont get it', 'i didnt get it', 'this is difficult', 'this is hard', 'too difficult', 'too complicated', 'make it simple', 'simpler', 'easier'] },
  { emotion: 'confidence', score: 0.8, words: ['i know', 'easy', 'confident', 'got it', 'understand', 'sure', 'i understand', 'that makes sense', 'clear now', 'i got it'] },
  { emotion: 'boredom', score: 0.75, words: ['boring', 'bored', 'whatever', 'too slow'] },
  { emotion: 'excitement', score: 0.85, words: ['wow', 'great', 'amazing', 'excited', 'love this', 'awesome'] }
];

const INTENT_PATTERNS = [
  { intent: 'debate', words: ['debate', 'argue', 'opposite argument', 'counter argument'] },
  { intent: 'cross_check', words: ['check my answer', 'is this correct', 'am i right', 'verify', 'cross check'] },
  { intent: 'learn_by_example', words: ['example', 'story', 'real life', 'simple example'] },
  { intent: 'write_key_points', words: ['key point', 'notes', 'summary', 'definition', 'exam points'] },
  { intent: 'set_curriculum', words: ['curriculum', 'study plan', 'daily plan', 'weekly target', 'revision schedule'] },
  { intent: 'share_screen', words: ['screen', 'pdf', 'homework', 'notes image', 'analyze this'] },
  { intent: 'stuck', words: ['i am stuck', "i'm stuck", 'stuck', 'help me', 'too difficult'] },
  { intent: 'roleplay', words: ['roleplay', 'restaurant', 'doctor', 'patient', 'investor', 'historical'] },
  { intent: 'pronunciation', words: ['pronounce', 'pronunciation', 'say it correctly', 'my sentence'] },
  { intent: 'correctness', words: ['correct', 'wrong', 'right answer', 'my answer', 'mistake'] }
];

export function normalizeQuestion(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function analyzeEmotion(text = '') {
  const normalized = normalizeQuestion(text);
  const match = EMOTION_PATTERNS.find((item) => item.words.some((word) => normalized.includes(word)));
  if (match) {
    return {
      emotion: match.emotion,
      confidence: match.score,
      signals: match.words.filter((word) => normalized.includes(word))
    };
  }

  if (normalized.endsWith('?')) {
    return { emotion: 'curiosity', confidence: 0.6, signals: ['question'] };
  }

  return { emotion: 'neutral', confidence: 0.5, signals: [] };
}

export function detectIntent(text = '') {
  const normalized = normalizeQuestion(text);
  const match = INTENT_PATTERNS.find((item) => item.words.some((word) => normalized.includes(word)));
  return match?.intent || 'general_teaching';
}

export function detectTopic(text = '') {
  const normalized = normalizeQuestion(text);
  const topics = [
    ['english', ['grammar', 'sentence', 'pronounce', 'speaking', 'english', 'verb', 'noun']],
    ['maths', ['math', 'maths', 'fraction', 'algebra', 'geometry', 'equation', 'number']],
    ['science', ['science', 'physics', 'chemistry', 'biology', 'force', 'atom', 'cell']],
    ['history', ['history', 'war', 'empire', 'historical', 'king', 'civilization']],
    ['business', ['business', 'investor', 'pitch', 'startup', 'market']],
    ['medical', ['doctor', 'patient', 'medical', 'symptom', 'health']]
  ];

  const found = topics.find(([, words]) => words.some((word) => normalized.includes(word)));
  return found?.[0] || 'general';
}

export function detectMistakes(text = '') {
  const normalized = normalizeQuestion(text);
  const mistakes = [];

  if (/\bhe go\b|\bshe go\b|\bit go\b/.test(normalized)) {
    const corrected = text
      .replace(/\b(he|she|it) go\b/gi, '$1 goes')
      .replace(/\bgoes school\b/gi, 'goes to school');
    mistakes.push({
      type: 'subject_verb_agreement',
      original: text,
      corrected,
      explanation: 'Use goes with he, she, or it in the simple present tense. Use to before school when you mean going toward that place.'
    });
  }

  if (/\bi has\b/i.test(text)) {
    mistakes.push({
      type: 'verb_form',
      original: text,
      corrected: text.replace(/\bi has\b/gi, 'I have'),
      explanation: 'Use have with I.'
    });
  }

  return mistakes;
}

export function teachingAdjustmentForEmotion(emotion) {
  switch (emotion) {
    case 'frustration':
      return {
        voiceRate: 0.82,
        prefix: 'I think this explanation was too difficult. Let me explain it in a simpler way.',
        style: 'short, calm, reassuring, simple'
      };
    case 'confusion':
      return {
        voiceRate: 0.88,
        prefix: 'Let us slow it down and build it step by step.',
        style: 'step-by-step, beginner friendly'
      };
    case 'confidence':
      return {
        voiceRate: 1.02,
        prefix: 'Good. I will challenge you a little more.',
        style: 'slightly challenging, exam focused'
      };
    case 'boredom':
      return {
        voiceRate: 1,
        prefix: 'Let us make this more active with a quick example.',
        style: 'engaging, example-led'
      };
    case 'excitement':
      return {
        voiceRate: 1.05,
        prefix: 'Great energy. Let us use it.',
        style: 'encouraging and energetic'
      };
    default:
      return {
        voiceRate: 0.95,
        prefix: '',
        style: 'clear, patient, practical'
      };
  }
}
