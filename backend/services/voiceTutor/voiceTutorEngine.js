import {
  analyzeEmotion,
  detectIntent,
  detectMistakes,
  detectTopic,
  teachingAdjustmentForEmotion
} from './textAnalysisService.js';
import { generateTutorAnswer, localFallbackResponse } from './aiProviderService.js';
import {
  createNotebookEntry,
  createTutorSession,
  findCachedAnswer,
  getNotebook,
  getOrCreateSettings,
  attachAudioToMessage,
  getRecentMemory,
  saveCachedAnswer,
  saveEmotion,
  saveMessage,
  saveMistakes,
  saveSettings,
  saveAudioFile,
  updateProgressMemory
} from './memoryService.js';

export async function startVoiceTutorSession({ studentId, mode = 'general', settings = {} }) {
  const mergedSettings = await saveSettings(studentId, {
    ...(await getOrCreateSettings(studentId)),
    ...settings
  });
  const session = await createTutorSession(studentId, mode, mergedSettings);

  // Check for previous learning context
  const memory = await getRecentMemory(studentId);
  const greeting = generateContextualGreeting(memory);

  return {
    session,
    settings: mergedSettings,
    greeting
  };
}

function generateContextualGreeting(memory) {
  const { recentMessages, progress } = memory;
  
  // If no previous messages, use default greeting
  if (!recentMessages || recentMessages.length === 0) {
    return 'Hello. I am ready to listen. Ask me anything, or tell me where you are stuck.';
  }

  // Get the most recent topic from progress or messages
  const recentTopic = progress && progress.length > 0 
    ? progress[0].topic 
    : recentMessages[recentMessages.length - 1]?.topic;

  // Get the most recent message date
  const lastMessageDate = recentMessages[recentMessages.length - 1]?.created_at;
  const timeSinceLastSession = lastMessageDate 
    ? getTimeSinceLastSession(lastMessageDate)
    : 'recently';

  // Analyze strengths and weaknesses from progress
  const strengthAnalysis = analyzeStrengths(progress);
  const weaknessAnalysis = analyzeWeaknesses(progress);

  // Build intelligent greeting based on progress
  if (recentTopic && recentTopic !== 'general') {
    let greeting = `Welcome back. ${timeSinceLastSession} we learned ${recentTopic}.`;
    
    // Add strength awareness if available
    if (strengthAnalysis.topStrength) {
      greeting += ` You understood ${strengthAnalysis.topStrength} very well.`;
    }
    
    // Add weakness awareness if available
    if (weaknessAnalysis.topWeakness) {
      greeting += ` You were a little unsure about ${weaknessAnalysis.topWeakness}. Would you like to quickly revise that before moving forward?`;
    } else {
      greeting += ` Would you like to continue or start a new topic?`;
    }
    
    return greeting;
  }

  // Default greeting for returning student without specific topic
  return 'Welcome back. I am ready to help you learn. What would you like to study today?';
}

function analyzeStrengths(progress) {
  if (!progress || progress.length === 0) {
    return { topStrength: null };
  }

  // Find topics with high strength_score and low weakness_score
  const strengths = progress
    .filter(p => (p.strength_score || 0) > 2 && (p.weakness_score || 0) < 2)
    .sort((a, b) => (b.strength_score || 0) - (a.strength_score || 0));

  return {
    topStrength: strengths.length > 0 ? strengths[0].topic : null,
    allStrengths: strengths.map(s => s.topic)
  };
}

function analyzeWeaknesses(progress) {
  if (!progress || progress.length === 0) {
    return { topWeakness: null };
  }

  // Find topics with high weakness_score or high mistake_count
  const weaknesses = progress
    .filter(p => (p.weakness_score || 0) > 1 || (p.mistake_count || 0) > 1)
    .sort((a, b) => (b.weakness_score || 0) - (a.weakness_score || 0));

  return {
    topWeakness: weaknesses.length > 0 ? weaknesses[0].topic : null,
    allWeaknesses: weaknesses.map(w => w.topic)
  };
}

function getTimeSinceLastSession(dateString) {
  if (!dateString) return 'Recently';
  
  const now = new Date();
  const lastDate = new Date(dateString);
  const diffMs = now - lastDate;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 1) return `${diffDays} days ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffHours > 1) return `${diffHours} hours ago`;
  if (diffHours === 1) return 'An hour ago';
  return 'Recently';
}

function calculateStruggleCount(topic, memory) {
  if (!memory || !memory.progress || memory.progress.length === 0) {
    return 0;
  }

  // Find progress entry for current topic
  const topicProgress = memory.progress.find(p => p.topic === topic);
  if (!topicProgress) {
    return 0;
  }

  // Struggle count is based on weakness_score (confusion/frustration events)
  // and mistake_count
  return (topicProgress.weakness_score || 0) + (topicProgress.mistake_count || 0);
}

function checkPrerequisiteRevision(topic, memory) {
  if (!memory || !memory.progress || memory.progress.length === 0) {
    return null;
  }

  // Define prerequisite relationships between topics
  const prerequisites = {
    'decimals': 'fractions',
    'percentages': 'fractions',
    'algebra': 'basic arithmetic',
    'trigonometry': 'geometry',
    'calculus': 'algebra',
    'photosynthesis': 'plant cell',
    'respiration': 'cell structure',
    'chemical equations': 'atoms and molecules',
    'organic chemistry': 'chemical bonding',
    'active and passive voice': 'tenses',
    'essay writing': 'paragraph structure',
    'integration': 'differentiation'
  };

  // Check if current topic has a prerequisite
  const prerequisite = prerequisites[topic?.toLowerCase()];
  if (!prerequisite) {
    return null;
  }

  // Check if the prerequisite was weak
  const weakPrerequisite = memory.progress.find(p => 
    p.topic?.toLowerCase().includes(prerequisite.toLowerCase()) && 
    (p.weakness_score || 0) > 1
  );

  if (weakPrerequisite) {
    return {
      topic: weakPrerequisite.topic,
      reason: 'weak prerequisite',
      suggestion: `Before starting ${topic}, let's quickly revise ${weakPrerequisite.topic} since you found it challenging before.`
    };
  }

  return null;
}

function suggestNextLesson(currentTopic, memory) {
  if (!memory || !memory.progress || memory.progress.length === 0) {
    return null;
  }

  // Define learning progression paths
  const progressions = {
    'fractions': ['decimals', 'percentages', 'ratios'],
    'decimals': ['percentages', 'ratios'],
    'percentages': ['ratios', 'proportion'],
    'basic arithmetic': ['algebra', 'geometry'],
    'algebra': ['geometry', 'trigonometry'],
    'geometry': ['trigonometry', 'calculus'],
    'trigonometry': ['calculus'],
    'plant cell': ['photosynthesis', 'respiration'],
    'photosynthesis': ['respiration', 'ecosystems'],
    'cell structure': ['respiration', 'cell division'],
    'atoms and molecules': ['chemical equations', 'chemical bonding'],
    'chemical equations': ['chemical bonding', 'organic chemistry'],
    'chemical bonding': ['organic chemistry'],
    'tenses': ['active and passive voice', 'conditional sentences'],
    'active and passive voice': ['conditional sentences', 'essay writing'],
    'paragraph structure': ['essay writing', 'creative writing'],
    'differentiation': ['integration', 'applications of calculus']
  };

  // Find next topics in progression
  const nextTopics = progressions[currentTopic?.toLowerCase()];
  if (!nextTopics) {
    return null;
  }

  // Check if any next topic has already been studied
  const studiedTopics = memory.progress.map(p => p.topic?.toLowerCase());
  const unstudiedNextTopics = nextTopics.filter(t => !studiedTopics.includes(t.toLowerCase()));

  if (unstudiedNextTopics.length > 0) {
    return {
      currentTopic,
      nextTopic: unstudiedNextTopics[0],
      suggestion: `Since you've completed ${currentTopic}, a natural next step would be ${unstudiedNextTopics[0]}.`
    };
  }

  return null;
}

function calculateTopicMastery(topic, memory) {
  if (!memory || !memory.progress || memory.progress.length === 0) {
    return { mastered: false, level: 'beginner' };
  }

  const topicProgress = memory.progress.find(p => p.topic === topic);
  if (!topicProgress) {
    return { mastered: false, level: 'beginner' };
  }

  const strengthScore = topicProgress.strength_score || 0;
  const weaknessScore = topicProgress.weakness_score || 0;
  const correctCount = topicProgress.correct_count || 0;
  const mistakeCount = topicProgress.mistake_count || 0;

  // Calculate mastery level
  if (strengthScore >= 5 && weaknessScore <= 1 && correctCount >= 3 && mistakeCount <= 1) {
    return { mastered: true, level: 'exam_ready' };
  } else if (strengthScore >= 3 && weaknessScore <= 2 && correctCount >= 2) {
    return { mastered: true, level: 'strong' };
  } else if (strengthScore >= 1 && weaknessScore <= 3) {
    return { mastered: false, level: 'developing' };
  }

  return { mastered: false, level: 'beginner' };
}

export async function processVoiceTutorTurn({
  studentId,
  sessionId,
  transcript,
  settings: incomingSettings = {},
  audioFile = null
}) {
  const cleanTranscript = String(transcript || '').trim();
  if (!cleanTranscript) {
    return {
      error: 'EMPTY_TRANSCRIPT',
      message: 'I did not hear anything clearly. Please speak again.'
    };
  }

  const settings = await saveSettings(studentId, {
    ...(await getOrCreateSettings(studentId)),
    ...incomingSettings
  });
  const emotion = analyzeEmotion(cleanTranscript);
  const intent = detectIntent(cleanTranscript);
  const topic = detectTopic(cleanTranscript);
  const mistakes = detectMistakes(cleanTranscript);
  const adjustment = teachingAdjustmentForEmotion(emotion.emotion);
  const memory = await getRecentMemory(studentId);
  
  // Calculate struggle count for current topic
  const struggleCount = calculateStruggleCount(topic, memory);
  
  // Check for prerequisite revision needs
  const revisionSuggestion = checkPrerequisiteRevision(topic, memory);
  
  // Calculate next lesson suggestion
  const nextLessonSuggestion = suggestNextLesson(topic, memory);
  
  // Detect if topic is mastered for exam simulation
  const topicMastery = calculateTopicMastery(topic, memory);

  await saveEmotion(studentId, sessionId, emotion);

  const studentMessageId = await saveMessage({
    sessionId,
    studentId,
    role: 'student',
    transcript: cleanTranscript,
    emotion: emotion.emotion,
    intent,
    topic,
    mistakes
  });

  let audioFileId = null;
  if (audioFile) {
    audioFileId = await saveAudioFile({
      studentId,
      sessionId,
      messageId: studentMessageId,
      file: audioFile,
      kind: 'student_original'
    });
    await attachAudioToMessage(studentMessageId, audioFileId);
  }

  if (mistakes.length) {
    await saveMistakes(studentId, sessionId, studentMessageId, mistakes, topic);
  }

  const cached = await findCachedAnswer(cleanTranscript, settings);
  let answer = cached?.answer;
  let provider = cached?.source || 'knowledge_cache';

  console.log("========== CACHE CHECK ==========");
  console.log("TRANSCRIPT:", cleanTranscript);
  console.log("CACHE HIT:", !!answer);
  console.log("CACHE SOURCE:", provider);
  console.log("================================");

  if (!answer) {
    try {
      const generated = await generateTutorAnswer({
        transcript: cleanTranscript,
        intent,
        emotion: emotion.emotion,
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
      answer = generated.text;
      provider = generated.provider;

      // Only cache successful AI provider responses, not fallbacks
      if (provider !== 'local_fallback' && provider !== 'graceful_fallback') {
        await saveCachedAnswer(cleanTranscript, answer, {
          topic,
          intent,
          personality: settings.personality,
          difficulty: settings.difficulty
        });
      }
    } catch (error) {
      console.error('Voice Tutor Engine: Provider failed, using local fallback');
      console.error('Error:', error.errorType || error.message);

      // Use local fallback when provider fails
      answer = localFallbackResponse({
        transcript: cleanTranscript,
        intent,
        emotion: emotion.emotion,
        topic,
        mistakes,
        adjustment
      });
      provider = 'graceful_fallback';

      // Never cache fallback responses or provider errors
    }
  }

  const aiMessageId = await saveMessage({
    sessionId,
    studentId,
    role: 'ai',
    transcript: answer,
    emotion: emotion.emotion,
    intent,
    topic,
    mistakes: [],
    responseSource: provider
  });

  await updateProgressMemory(studentId, topic, mistakes, intent, answer, emotion.emotion);

  console.log("========== FINAL RESPONSE ==========");
  console.log("PROVIDER:", provider);
  console.log("ANSWER LENGTH:", answer?.length || 0);
  console.log("ANSWER PREVIEW:", answer ? answer.substring(0, 200) + '...' : 'NONE');
  console.log("=====================================");

  return {
    sessionId,
    studentMessageId,
    aiMessageId,
    response: answer,
    responseSource: provider,
    emotion,
    intent,
    topic,
    mistakes,
    correctedText: mistakes[0]?.corrected || '',
    voice: {
      rate: settings.voiceRate || adjustment.voiceRate,
      style: settings.voiceType,
      speed: settings.voiceSpeed,
      gender: settings.voiceGender
    }
  };
}

export async function endVoiceTutorSession({ studentId, sessionId }) {
  const notebookEntryId = await createNotebookEntry(studentId, sessionId);
  return {
    sessionId,
    notebookEntryId,
    message: 'Session saved to Lifelong Learning Notebook.'
  };
}

export async function getVoiceTutorSettings(studentId) {
  return getOrCreateSettings(studentId);
}

export async function updateVoiceTutorSettings(studentId, settings) {
  return saveSettings(studentId, settings);
}

export async function getVoiceTutorNotebook(studentId) {
  return getNotebook(studentId);
}
