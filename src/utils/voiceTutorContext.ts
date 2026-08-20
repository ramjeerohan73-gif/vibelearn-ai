/**
 * Voice Tutor Context Manager
 * Handles passing context from Study Planner to Voice Tutor via sessionStorage
 * Voice Tutor URL: http://localhost:5173/vibelearn_voice_page11.html
 */

const VOICE_TUTOR_URL = 'http://localhost:5173/vibelearn_voice_page11.html';
const SESSION_STORAGE_KEY = 'vibelearn_voice_tutor_context';

export interface VoiceTutorContext {
  // Student information
  studentId: string;
  studentName?: string;
  
  // Study plan context
  planId?: string;
  planTitle?: string;
  dayNumber?: number;
  
  // Question/topic context
  questionId?: string;
  questionText?: string;
  questionNumber?: number;
  topicId?: string;
  topicName?: string;
  
  // Session metadata
  sessionId: string;
  sessionType: 'question_practice' | 'topic_review' | 'general_chat';
  startTime: string;
  
  // Progress context
  currentStreak?: number;
  completionPercentage?: number;
  
  // Weak/strong subjects for AI adaptation
  weakSubjects?: string[];
  strongSubjects?: string[];
}

/**
 * Set context in sessionStorage before opening Voice Tutor
 */
export function setVoiceTutorContext(context: VoiceTutorContext): void {
  try {
    const contextData = {
      ...context,
      timestamp: new Date().toISOString(),
      source: 'vibelearn_study_planner'
    };
    
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(contextData));
  } catch (error) {
    console.error('[VOICE TUTOR CONTEXT] Failed to set context:', error);
  }
}

/**
 * Get current context from sessionStorage
 */
export function getVoiceTutorContext(): VoiceTutorContext | null {
  try {
    const contextStr = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!contextStr) return null;
    
    const context = JSON.parse(contextStr);
    return context;
  } catch (error) {
    console.error('[VOICE TUTOR CONTEXT] Failed to get context:', error);
    return null;
  }
}

/**
 * Clear context from sessionStorage
 */
export function clearVoiceTutorContext(): void {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error) {
    console.error('[VOICE TUTOR CONTEXT] Failed to clear context:', error);
  }
}

/**
 * Open Voice Tutor with context
 * Opens the Voice Tutor in a new tab/window with the provided context
 */
export function openVoiceTutor(context: VoiceTutorContext): void {
  // Set context in sessionStorage
  setVoiceTutorContext(context);
  
  // Open Voice Tutor in new tab
  window.open(VOICE_TUTOR_URL, '_blank');
  
}

/**
 * Open Voice Tutor for question practice
 */
export function openVoiceTutorForQuestion(
  studentId: string,
  questionId: string,
  questionText: string,
  questionNumber: number,
  planId?: string,
  planTitle?: string,
  dayNumber?: number
): void {
  const context: VoiceTutorContext = {
    studentId,
    questionId,
    questionText,
    questionNumber,
    planId,
    planTitle,
    dayNumber,
    sessionId: generateSessionId(),
    sessionType: 'question_practice',
    startTime: new Date().toISOString()
  };
  
  openVoiceTutor(context);
}

/**
 * Open Voice Tutor for topic review
 */
export function openVoiceTutorForTopic(
  studentId: string,
  topicId: string,
  topicName: string,
  planId?: string,
  planTitle?: string,
  dayNumber?: number
): void {
  const context: VoiceTutorContext = {
    studentId,
    topicId,
    topicName,
    planId,
    planTitle,
    dayNumber,
    sessionId: generateSessionId(),
    sessionType: 'topic_review',
    startTime: new Date().toISOString()
  };
  
  openVoiceTutor(context);
}

/**
 * Open Voice Tutor for general chat
 */
export function openVoiceTutorForChat(
  studentId: string,
  studentName?: string,
  currentStreak?: number,
  completionPercentage?: number,
  weakSubjects?: string[],
  strongSubjects?: string[]
): void {
  const context: VoiceTutorContext = {
    studentId,
    studentName,
    currentStreak,
    completionPercentage,
    weakSubjects,
    strongSubjects,
    sessionId: generateSessionId(),
    sessionType: 'general_chat',
    startTime: new Date().toISOString()
  };
  
  openVoiceTutor(context);
}

/**
 * Generate unique session ID
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Update context with session completion data
 * Call this after Voice Tutor session completes
 */
export function updateSessionCompletion(sessionId: string, completionData: {
  duration: number; // in seconds
  completionRate: number; // 0-1
  voiceScores?: {
    knowledge?: number;
    speaking?: number;
    accuracy?: number;
    confidence?: number;
    final?: number;
  };
}): void {
  try {
    const context = getVoiceTutorContext();
    if (context && context.sessionId === sessionId) {
      const updatedContext = {
        ...context,
        completionData,
        endTime: new Date().toISOString()
      };
      setVoiceTutorContext(updatedContext);
    }
  } catch (error) {
    console.error('[VOICE TUTOR CONTEXT] Failed to update completion data:', error);
  }
}
