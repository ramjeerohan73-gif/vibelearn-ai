/**
 * AI Prediction Service
 * Uses DeepSeek AI to predict study plan completion and provide insights
 */

import { generateChatCompletion } from '../utils/openaiHelper.js';

/**
 * Predict completion date for a study plan
 */
export async function predictCompletionDate(planData, userData) {
  try {
    const {
      planId,
      planTitle,
      totalTasks,
      completedTasks,
      currentStreak,
      daysSinceStart,
      weakSubjects,
      strongSubjects
    } = planData;

    const remainingTasks = totalTasks - completedTasks;
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const avgTasksPerDay = daysSinceStart > 0 ? completedTasks / daysSinceStart : 0;

    const prompt = `You are an AI study planner assistant. Predict when a student will complete their study plan.

Study Plan Details:
- Plan Title: ${planTitle}
- Total Tasks: ${totalTasks}
- Completed Tasks: ${completedTasks}
- Remaining Tasks: ${remainingTasks}
- Completion Rate: ${completionRate.toFixed(1)}%
- Current Streak: ${currentStreak} days
- Days Since Start: ${daysSinceStart}
- Average Tasks Per Day: ${avgTasksPerDay.toFixed(2)}
- Weak Subjects: ${weakSubjects?.join(', ') || 'None'}
- Strong Subjects: ${strongSubjects?.join(', ') || 'None'}

Analyze the data and predict:
1. Estimated completion date (in days from now)
2. Confidence level (high/medium/low)
3. Factors affecting your prediction
4. Recommendations to improve completion speed

Return ONLY valid JSON in this exact format:
{
  "estimatedDaysToComplete": 15,
  "confidence": "high",
  "factors": [
    "Strong current streak indicates good momentum",
    "Average completion rate is above target"
  ],
  "recommendations": [
    "Maintain current study schedule",
    "Focus on weak subjects to improve overall understanding"
  ]
}`;

    const response = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a study planner AI. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.7
    });

    let predictionData;
    try {
      const jsonMatch = response.choices[0]?.message?.content?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        predictionData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse prediction response, using fallback:', parseError);
      return getFallbackPrediction(planData, userData);
    }

    // Calculate estimated completion date
    const estimatedCompletionDate = new Date();
    estimatedCompletionDate.setDate(estimatedCompletionDate.getDate() + (predictionData.estimatedDaysToComplete || 15));

    return {
      success: true,
      estimatedCompletionDate: estimatedCompletionDate.toISOString(),
      estimatedDaysToComplete: predictionData.estimatedDaysToComplete || 15,
      confidence: predictionData.confidence || 'medium',
      factors: predictionData.factors || [],
      recommendations: predictionData.recommendations || []
    };
  } catch (error) {
    console.error('AI prediction failed, using fallback:', error);
    return getFallbackPrediction(planData, userData);
  }
}

/**
 * Fallback prediction when AI fails
 */
function getFallbackPrediction(planData, userData) {
  const { totalTasks, completedTasks, daysSinceStart, currentStreak } = planData;
  const remainingTasks = totalTasks - completedTasks;
  
  let estimatedDays, confidence, factors, recommendations;
  
  const avgTasksPerDay = daysSinceStart > 0 ? completedTasks / daysSinceStart : 1;
  
  if (avgTasksPerDay >= 2) {
    estimatedDays = Math.ceil(remainingTasks / avgTasksPerDay);
    confidence = currentStreak >= 3 ? 'high' : 'medium';
    factors = ['Good completion rate', 'Consistent progress'];
    recommendations = ['Maintain current pace', 'Keep up the streak'];
  } else if (avgTasksPerDay >= 1) {
    estimatedDays = Math.ceil(remainingTasks / avgTasksPerDay);
    confidence = 'medium';
    factors = ['Moderate completion rate'];
    recommendations = ['Try to complete 2-3 tasks per day', 'Set daily reminders'];
  } else {
    estimatedDays = Math.ceil(remainingTasks / 1.5); // Assume 1.5 tasks/day going forward
    confidence = 'low';
    factors = ['Slow completion rate', 'Need to increase pace'];
    recommendations = ['Increase daily study time', 'Focus on consistency'];
  }
  
  const estimatedCompletionDate = new Date();
  estimatedCompletionDate.setDate(estimatedCompletionDate.getDate() + estimatedDays);
  
  return {
    success: true,
    estimatedCompletionDate: estimatedCompletionDate.toISOString(),
    estimatedDaysToComplete: estimatedDays,
    confidence,
    factors,
    recommendations,
    fallback: true
  };
}

/**
 * Predict performance on specific topics/subjects
 */
export async function predictTopicPerformance(userData, topics) {
  try {
    const { weakSubjects, strongSubjects, currentStreak, completionRate } = userData;
    
    const prompt = `You are an AI learning assistant. Predict student performance on specific topics.

Student Profile:
- Current Streak: ${currentStreak} days
- Overall Completion Rate: ${completionRate.toFixed(1)}%
- Strong Subjects: ${strongSubjects?.join(', ') || 'None'}
- Weak Subjects: ${weakSubjects?.join(', ') || 'None'}

Topics to analyze:
${topics.map((t, i) => `${i + 1}. ${t.name} (Difficulty: ${t.difficulty || 'medium'})`).join('\n')}

For each topic, predict:
1. Expected performance score (0-100)
2. Estimated time to master (in days)
3. Key challenges
4. Study recommendations

Return ONLY valid JSON in this exact format:
{
  "predictions": [
    {
      "topic": "Topic Name",
      "expectedScore": 75,
      "estimatedDaysToMaster": 5,
      "challenges": ["Challenge 1", "Challenge 2"],
      "recommendations": ["Recommendation 1", "Recommendation 2"]
    }
  ]
}`;

    const response = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a learning AI. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    let predictionData;
    try {
      const jsonMatch = response.choices[0]?.message?.content?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        predictionData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse topic prediction, using fallback:', parseError);
      return getFallbackTopicPrediction(topics, userData);
    }

    return {
      success: true,
      predictions: predictionData.predictions || []
    };
  } catch (error) {
    console.error('AI topic prediction failed, using fallback:', error);
    return getFallbackTopicPrediction(topics, userData);
  }
}

/**
 * Fallback topic prediction
 */
function getFallbackTopicPrediction(topics, userData) {
  const { weakSubjects, strongSubjects } = userData;
  
  const predictions = topics.map(topic => {
    const isWeak = weakSubjects?.includes(topic.name);
    const isStrong = strongSubjects?.includes(topic.name);
    
    let expectedScore, estimatedDays, challenges, recommendations;
    
    if (isWeak) {
      expectedScore = 60;
      estimatedDays = 7;
      challenges = ['Concept complexity', 'Requires more practice'];
      recommendations = ['Review fundamentals', 'Practice daily'];
    } else if (isStrong) {
      expectedScore = 85;
      estimatedDays = 3;
      challenges = ['Maintaining consistency'];
      recommendations = ['Regular review', 'Teach others'];
    } else {
      expectedScore = 75;
      estimatedDays = 5;
      challenges = ['New concepts'];
      recommendations = ['Start with basics', 'Use examples'];
    }
    
    return {
      topic: topic.name,
      expectedScore,
      estimatedDaysToMaster: estimatedDays,
      challenges,
      recommendations,
      fallback: true
    };
  });
  
  return {
    success: true,
    predictions
  };
}

/**
 * Generate personalized study suggestions based on AI analysis
 */
export async function generateStudySuggestions(planData, userData, sessionData) {
  try {
    const prompt = `You are an AI study coach. Generate personalized study suggestions.

Student Data:
- Current Streak: ${userData.currentStreak} days
- Completion Rate: ${planData.completionRate?.toFixed(1) || 0}%
- Weak Subjects: ${userData.weakSubjects?.join(', ') || 'None'}
- Strong Subjects: ${userData.strongSubjects?.join(', ') || 'None'}
- Recent Session Duration: ${sessionData.avgDuration || 0} minutes
- Recent Session Score: ${sessionData.avgScore || 0}%

Generate 3-5 specific, actionable study suggestions that:
1. Address weak areas
2. Build on strengths
3. Improve study efficiency
4. Maintain motivation
5. Are specific and practical

Return ONLY valid JSON in this exact format:
{
  "suggestions": [
    {
      "title": "Suggestion Title",
      "description": "Detailed description of the suggestion",
      "priority": "high|medium|low",
      "category": "improvement|efficiency|motivation|planning"
    }
  ]
}`;

    const response = await generateChatCompletion({
      model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a study coach AI. Always respond with valid JSON.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 400,
      temperature: 0.8
    });

    let suggestionData;
    try {
      const jsonMatch = response.choices[0]?.message?.content?.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        suggestionData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse suggestions, using fallback:', parseError);
      return getFallbackStudySuggestions(userData);
    }

    return {
      success: true,
      suggestions: suggestionData.suggestions || []
    };
  } catch (error) {
    console.error('AI suggestions failed, using fallback:', error);
    return getFallbackStudySuggestions(userData);
  }
}

/**
 * Fallback study suggestions
 */
function getFallbackStudySuggestions(userData) {
  const { weakSubjects, currentStreak, completionRate } = userData;
  
  const suggestions = [];
  
  if (weakSubjects && weakSubjects.length > 0) {
    suggestions.push({
      title: `Focus on ${weakSubjects[0]}`,
      description: `Dedicate extra time to ${weakSubjects[0]} as it's identified as a weak area.`,
      priority: 'high',
      category: 'improvement'
    });
  }
  
  if (currentStreak < 3) {
    suggestions.push({
      title: 'Build Your Streak',
      description: 'Consistency is key. Try to study every day to build momentum.',
      priority: 'high',
      category: 'motivation'
    });
  }
  
  if (completionRate < 50) {
    suggestions.push({
      title: 'Accelerate Progress',
      description: 'Consider increasing daily study time to complete tasks faster.',
      priority: 'medium',
      category: 'efficiency'
    });
  }
  
  suggestions.push({
    title: 'Review Completed Topics',
    description: 'Regularly review topics you\'ve completed to reinforce learning.',
    priority: 'medium',
    category: 'planning'
  });
  
  suggestions.push({
    title: 'Use Voice Tutor',
    description: 'Practice with the Voice Tutor to improve understanding and retention.',
    priority: 'low',
    category: 'efficiency'
  });
  
  return {
    success: true,
    suggestions,
    fallback: true
  };
}
