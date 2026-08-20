/**
 * AI Motivation Service
 * Uses DeepSeek AI to generate personalized daily motivation messages
 */

import { generateChatCompletion } from '../utils/openaiHelper.js';

/**
 * Generate daily motivation message for a user
 * @param {Object} userData - User data including progress, streak, goals
 * @returns {Promise<Object>} - Motivation message with type and content
 */
export async function generateDailyMotivation(userData) {
  try {
    const {
      userId,
      currentStreak,
      longestStreak,
      completionPercentage,
      completedTasks,
      totalTasks,
      weakSubjects = [],
      strongSubjects = [],
      recentActivity = []
    } = userData;

    const prompt = `You are an encouraging and motivational AI study assistant. Generate a personalized daily motivation message for a student.

Student Context:
- Current Study Streak: ${currentStreak} days
- Longest Streak: ${longestStreak} days
- Completion Progress: ${completionPercentage.toFixed(1)}%
- Tasks Completed: ${completedTasks}/${totalTasks}
- Strong Subjects: ${strongSubjects.join(', ') || 'None identified yet'}
- Weak Subjects: ${weakSubjects.join(', ') || 'None identified yet'}

Generate a motivation message that:
1. Is encouraging and positive
2. Acknowledges their progress and streak
3. Provides specific encouragement based on their current state
4. Is concise (2-3 sentences maximum)
5. Avoids generic platitudes - be specific to their situation
6. If they have a good streak, celebrate it
7. If they're struggling, provide gentle encouragement
8. If they have weak subjects, offer encouragement to improve

Return ONLY valid JSON in this exact format:
{
  "message": "Your personalized motivation message here",
  "type": "celebration|encouragement|reminder|tip",
  "emoji": "🎯|📚|💪|🌟|🔥|⭐"
}`;

    const response = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a motivational study assistant. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 200,
      temperature: 0.8
    });

    let motivationData;
    try {
      const jsonMatch = response.choices[0]?.message?.content?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        motivationData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse motivation response, using fallback:', parseError);
      return getFallbackMotivation(userData);
    }

    return {
      success: true,
      message: motivationData.message || 'Keep up the great work on your studies!',
      type: motivationData.type || 'encouragement',
      emoji: motivationData.emoji || '📚',
      generatedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('AI motivation generation failed, using fallback:', error);
    return getFallbackMotivation(userData);
  }
}

/**
 * Fallback motivation when AI fails
 */
function getFallbackMotivation(userData) {
  const { currentStreak, completionPercentage } = userData;
  
  let message, type, emoji;
  
  if (currentStreak >= 7) {
    message = `Amazing! You're on a ${currentStreak}-day streak. Keep the momentum going!`;
    type = 'celebration';
    emoji = '🔥';
  } else if (currentStreak >= 3) {
    message = `Great job maintaining your ${currentStreak}-day streak. You're building a strong habit!`;
    type = 'encouragement';
    emoji = '💪';
  } else if (completionPercentage >= 75) {
    message = `You're ${completionPercentage.toFixed(0)}% done! Almost at the finish line!`;
    type = 'celebration';
    emoji = '🌟';
  } else if (completionPercentage >= 50) {
    message = `You've passed the halfway point at ${completionPercentage.toFixed(0)}%. Keep pushing!`;
    type = 'encouragement';
    emoji = '📚';
  } else {
    message = 'Every small step counts. Start your study session today!';
    type = 'reminder';
    emoji = '🎯';
  }
  
  return {
    success: true,
    message,
    type,
    emoji,
    generatedAt: new Date().toISOString(),
    fallback: true
  };
}

/**
 * Generate study tip based on user's weak subjects
 */
export async function generateStudyTip(userData) {
  try {
    const { weakSubjects = [], strongSubjects = [] } = userData;
    
    if (weakSubjects.length === 0) {
      return {
        success: true,
        message: 'Focus on maintaining your strengths while exploring new topics!',
        type: 'tip',
        emoji: '💡'
      };
    }

    const prompt = `You are a helpful study advisor. Generate a specific study tip for a student.

Student Context:
- Weak Subjects: ${weakSubjects.join(', ')}
- Strong Subjects: ${strongSubjects.join(', ')}

Generate ONE specific, actionable study tip that:
1. Focuses on improving their weak subjects
2. Is practical and easy to implement
3. Is specific (not generic advice like "study harder")
4. Is 1-2 sentences maximum

Return ONLY valid JSON in this exact format:
{
  "tip": "Your specific study tip here",
  "subject": "The subject this tip is for"
}`;

    const response = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a study advisor. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 150,
      temperature: 0.7
    });

    let tipData;
    try {
      const jsonMatch = response.choices[0]?.message?.content?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        tipData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse tip response, using fallback:', parseError);
      return getFallbackStudyTip(weakSubjects);
    }

    return {
      success: true,
      message: tipData.tip || 'Practice active recall by testing yourself regularly.',
      type: 'tip',
      emoji: '💡',
      subject: tipData.subject || weakSubjects[0] || 'General'
    };
  } catch (error) {
    console.error('AI tip generation failed, using fallback:', error);
    return getFallbackStudyTip(userData.weakSubjects || []);
  }
}

/**
 * Fallback study tip
 */
function getFallbackStudyTip(weakSubjects) {
  const subject = weakSubjects[0] || 'your studies';
  const tips = [
    `Use spaced repetition for ${subject} - review material at increasing intervals.`,
    `Try the Feynman technique for ${subject} - explain concepts in simple terms.`,
    `Practice active recall for ${subject} - test yourself instead of just re-reading.`,
    `Break down ${subject} topics into smaller, manageable chunks.`,
    `Use flashcards for ${subject} to memorize key concepts and formulas.`
  ];
  
  return {
    success: true,
    message: tips[Math.floor(Math.random() * tips.length)],
    type: 'tip',
    emoji: '💡',
    subject: weakSubjects[0] || 'General',
    fallback: true
  };
}
