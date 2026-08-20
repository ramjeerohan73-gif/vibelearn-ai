import { randomUUID } from 'crypto';
import { execute, query } from '../../config/database.js';
import { normalizeQuestion } from './textAnalysisService.js';

const DEFAULT_SETTINGS = {
  language: 'auto',
  personality: 'friendly_teacher',
  voiceSpeed: 'normal',
  voiceType: 'friendly',
  difficulty: 'beginner',
  explanationStyle: 'step_by_step'
};

function safeJson(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function tokenSet(text) {
  return new Set(normalizeQuestion(text).split(' ').filter(Boolean));
}

export function similarityScore(a, b) {
  const left = tokenSet(a);
  const right = tokenSet(b);
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  left.forEach((token) => {
    if (right.has(token)) overlap += 1;
  });
  return overlap / Math.sqrt(left.size * right.size);
}

export async function getOrCreateSettings(studentId) {
  const existing = await query(
    'SELECT * FROM voice_tutor_settings WHERE student_id = $1 LIMIT 1',
    [studentId]
  );

  if (existing.rows[0]) {
    const row = existing.rows[0];
    return {
      language: row.language,
      personality: row.personality,
      voiceSpeed: row.voice_speed,
      voiceType: row.voice_type,
      difficulty: row.difficulty,
      explanationStyle: row.explanation_style,
      curriculumClass: row.curriculum_class,
      curriculumSubject: row.curriculum_subject,
      curriculumBoard: row.curriculum_board,
      curriculumGoal: row.curriculum_goal
    };
  }

  const id = randomUUID();
  await execute(
    `INSERT INTO voice_tutor_settings
      (id, student_id, language, personality, voice_speed, voice_type, difficulty, explanation_style)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      studentId,
      DEFAULT_SETTINGS.language,
      DEFAULT_SETTINGS.personality,
      DEFAULT_SETTINGS.voiceSpeed,
      DEFAULT_SETTINGS.voiceType,
      DEFAULT_SETTINGS.difficulty,
      DEFAULT_SETTINGS.explanationStyle
    ]
  );

  return DEFAULT_SETTINGS;
}

export async function saveSettings(studentId, settings) {
  await getOrCreateSettings(studentId);
  await execute(
    `UPDATE voice_tutor_settings
     SET language = ?,
         personality = ?,
         voice_speed = ?,
         voice_type = ?,
         difficulty = ?,
         explanation_style = ?,
         curriculum_class = ?,
         curriculum_subject = ?,
         curriculum_board = ?,
         curriculum_goal = ?,
         updated_at = datetime('now')
     WHERE student_id = ?`,
    [
      settings.language || DEFAULT_SETTINGS.language,
      settings.personality || DEFAULT_SETTINGS.personality,
      settings.voiceSpeed || settings.voice_speed || DEFAULT_SETTINGS.voiceSpeed,
      settings.voiceType || settings.voice_type || DEFAULT_SETTINGS.voiceType,
      settings.difficulty || DEFAULT_SETTINGS.difficulty,
      settings.explanationStyle || settings.explanation_style || DEFAULT_SETTINGS.explanationStyle,
      settings.curriculumClass || null,
      settings.curriculumSubject || null,
      settings.curriculumBoard || null,
      settings.curriculumGoal || null,
      studentId
    ]
  );
  
  // Return merged settings including transient ones like teachingStyle
  const existing = await getOrCreateSettings(studentId);
  return {
    ...existing,
    ...settings
  };
}

export async function createTutorSession(studentId, mode = 'general', settings = {}) {
  const id = randomUUID();
  await execute(
    `INSERT INTO voice_tutor_sessions (id, student_id, mode, status, title, metadata)
     VALUES ($1, $2, $3, 'active', $4, $5)`,
    [
      id,
      studentId,
      mode,
      mode === 'general' ? 'AI Voice Tutor Session' : `${mode.replace(/_/g, ' ')} Session`,
      JSON.stringify({ settings })
    ]
  );
  return { id, studentId, mode, status: 'active' };
}

export async function saveMessage({
  sessionId,
  studentId,
  role,
  transcript,
  audioFileId = null,
  emotion = null,
  intent = null,
  topic = null,
  mistakes = [],
  responseSource = null
}) {
  const id = randomUUID();
  await execute(
    `INSERT INTO voice_tutor_messages
      (id, session_id, student_id, role, transcript, audio_file_id, emotion, intent, topic, mistakes, response_source)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      id,
      sessionId,
      studentId,
      role,
      transcript,
      audioFileId,
      emotion,
      intent,
      topic,
      JSON.stringify(mistakes || []),
      responseSource
    ]
  );
  return id;
}

export async function saveAudioFile({ studentId, sessionId, messageId, file, kind = 'student_original' }) {
  if (!file) return null;
  const id = randomUUID();
  await execute(
    `INSERT INTO voice_audio_files
      (id, student_id, session_id, message_id, file_path, mime_type, size_bytes, kind)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, studentId, sessionId, messageId, file.path, file.mimetype, file.size, kind]
  );
  return id;
}

export async function attachAudioToMessage(messageId, audioFileId) {
  if (!messageId || !audioFileId) return;
  await execute(
    'UPDATE voice_tutor_messages SET audio_file_id = $2 WHERE id = $1',
    [messageId, audioFileId]
  );
}

export async function saveEmotion(studentId, sessionId, analysis) {
  const id = randomUUID();
  await execute(
    `INSERT INTO emotion_history (id, student_id, session_id, emotion, confidence, signals)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, studentId, sessionId, analysis.emotion, analysis.confidence, JSON.stringify(analysis.signals || [])]
  );
}

export async function saveMistakes(studentId, sessionId, messageId, mistakes, topic) {
  for (const mistake of mistakes) {
    await execute(
      `INSERT INTO mistake_events
        (id, student_id, session_id, message_id, mistake_type, original_text, corrected_text, explanation, topic)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        randomUUID(),
        studentId,
        sessionId,
        messageId,
        mistake.type,
        mistake.original,
        mistake.corrected,
        mistake.explanation,
        topic
      ]
    );
  }
}

export async function findCachedAnswer(question, settings) {
  const normalized = normalizeQuestion(question);
  if (!normalized) return null;

  const candidates = await query(
    `SELECT * FROM knowledge_cache
     WHERE difficulty = $1 OR difficulty IS NULL
     ORDER BY updated_at DESC
     LIMIT 80`,
    [settings.difficulty || 'beginner']
  );

  let best = null;
  for (const row of candidates.rows) {
    const score = similarityScore(normalized, row.normalized_question);
    // Increased threshold from 0.92 to 0.97 for higher relevance
    if (score > 0.97 && (!best || score > best.score)) {
      best = { row, score };
    }
  }

  if (!best) {
    console.log("CACHE SKIPPED: No highly relevant cached answer found (similarity < 0.97)");
    return null;
  }

  // Skip cache for generic topics or low-quality answers
  const topic = best.row.topic?.toLowerCase() || '';
  const answer = best.row.answer || '';
  
  if (topic === 'general' || topic === 'general_teaching') {
    console.log("CACHE SKIPPED: Cached answer has generic topic:", topic);
    return null;
  }

  // Skip cache if answer is too short (likely generic)
  if (answer.length < 50) {
    console.log("CACHE SKIPPED: Cached answer is too short:", answer.length, "characters");
    return null;
  }

  await execute(
    `UPDATE knowledge_cache
     SET hit_count = hit_count + 1, updated_at = datetime('now')
     WHERE id = $1`,
    [best.row.id]
  );

  console.log("CACHE USED: Highly relevant cached answer found (similarity:", best.score + ")");

  return {
    answer: best.row.answer,
    source: 'knowledge_cache',
    similarity: best.score
  };
}

export async function saveCachedAnswer(question, answer, metadata) {
  const id = randomUUID();
  await execute(
    `INSERT INTO knowledge_cache
      (id, normalized_question, answer, topic, intent, personality, difficulty, embedding)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      normalizeQuestion(question),
      answer,
      metadata.topic,
      metadata.intent,
      metadata.personality,
      metadata.difficulty,
      JSON.stringify(tokenSet(question))
    ]
  );
  return id;
}

export async function getRecentMemory(studentId) {
  const messages = await query(
    `SELECT role, transcript, emotion, intent, topic, created_at
     FROM voice_tutor_messages
     WHERE student_id = $1
     ORDER BY created_at DESC
     LIMIT 12`,
    [studentId]
  );

  const progress = await query(
    `SELECT subject, topic, strength_score, weakness_score, mistake_count, correct_count, last_summary
     FROM student_progress_memory
     WHERE student_id = $1
     ORDER BY updated_at DESC
     LIMIT 8`,
    [studentId]
  );

  return {
    recentMessages: messages.rows.reverse(),
    progress: progress.rows
  };
}

export async function updateProgressMemory(studentId, topic, mistakes, intent, aiAnswer, emotion = null) {
  const subject = topic || 'general';
  const existing = await query(
    `SELECT * FROM student_progress_memory
     WHERE student_id = $1 AND subject = $2 AND topic = $3`,
    [studentId, subject, topic || 'general']
  );

  const hasMistake = mistakes.length > 0 || ['stuck', 'cross_check', 'correctness'].includes(intent);
  const hasConfusion = emotion === 'confusion' || emotion === 'frustration';
  const weaknessDelta = hasMistake || hasConfusion ? 1 : 0;
  const correctDelta = hasMistake || hasConfusion ? 0 : 1;
  const summary = aiAnswer.slice(0, 240);

  if (existing.rows[0]) {
    await execute(
      `UPDATE student_progress_memory
       SET weakness_score = weakness_score + $4,
           strength_score = strength_score + $5,
           mistake_count = mistake_count + $6,
           correct_count = correct_count + $7,
           last_summary = $8,
           updated_at = datetime('now')
       WHERE student_id = $1 AND subject = $2 AND topic = $3`,
      [
        studentId,
        subject,
        topic || 'general',
        weaknessDelta,
        correctDelta,
        mistakes.length,
        correctDelta,
        summary
      ]
    );
  } else {
    await execute(
      `INSERT INTO student_progress_memory
        (id, student_id, subject, topic, weakness_score, strength_score, mistake_count, correct_count, last_summary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [randomUUID(), studentId, subject, topic || 'general', weaknessDelta, correctDelta, mistakes.length, correctDelta, summary]
    );
  }
}

export async function createNotebookEntry(studentId, sessionId) {
  const messages = await query(
    `SELECT role, transcript, topic, mistakes, audio_file_id
     FROM voice_tutor_messages
     WHERE student_id = $1 AND session_id = $2
     ORDER BY created_at ASC`,
    [studentId, sessionId]
  );

  if (!messages.rows.length) return null;

  const topics = [...new Set(messages.rows.map((m) => m.topic).filter(Boolean))];
  const mistakeRows = messages.rows.flatMap((m) => safeJson(m.mistakes, []));
  const transcript = messages.rows.map((m) => `${m.role === 'ai' ? 'AI Tutor' : 'Student'}: ${m.transcript}`).join('\n');
  const summary = transcript.slice(0, 500);
  const id = randomUUID();

  await execute(
    `INSERT INTO lifelong_notebook_entries
      (id, student_id, session_id, title, summary, transcript, audio_refs, topics, mistakes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      studentId,
      sessionId,
      topics.length ? `Voice lesson: ${topics.join(', ')}` : 'Voice tutor lesson',
      summary,
      transcript,
      JSON.stringify(messages.rows.map((m) => m.audio_file_id).filter(Boolean)),
      JSON.stringify(topics),
      JSON.stringify(mistakeRows)
    ]
  );
  return id;
}

export async function getNotebook(studentId) {
  const entries = await query(
    `SELECT id, session_id, title, summary, topics, mistakes, created_at
     FROM lifelong_notebook_entries
     WHERE student_id = $1
     ORDER BY created_at DESC
     LIMIT 100`,
    [studentId]
  );
  return entries.rows.map((row) => ({
    ...row,
    topics: safeJson(row.topics, []),
    mistakes: safeJson(row.mistakes, [])
  }));
}
