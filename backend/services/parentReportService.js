import { query, execute } from '../config/database.js';

function getWeekRange(date = new Date()) {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay()); // Start of week (Sunday)
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(start);
  end.setDate(end.getDate() + 6); // End of week (Saturday)
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
}

async function getStudentActivities(studentId, weekStart, weekEnd) {
  const result = await query(
    `SELECT * FROM student_activity 
     WHERE student_id = $1 
     AND created_at >= $2 
     AND created_at <= $3 
     ORDER BY created_at DESC`,
    [studentId, weekStart.toISOString(), weekEnd.toISOString()]
  );
  
  return result.rows || [];
}

async function getStudentChats(studentId, weekStart, weekEnd) {
  const result = await query(
    `SELECT * FROM chat_history 
     WHERE student_id = $1 
     AND created_at >= $2 
     AND created_at <= $3 
     ORDER BY created_at DESC`,
    [studentId, weekStart.toISOString(), weekEnd.toISOString()]
  );
  
  return result.rows || [];
}

async function getStudentProfile(studentId) {
  const result = await query(
    `SELECT username, interest, gender FROM profiles WHERE uid = $1`,
    [studentId]
  );
  
  if (result.rows.length === 0) return null;
  
  const data = result.rows[0];
  return {
    username: data.username || 'Student',
    interest: data.interest || '',
    gender: data.gender || 'other',
  };
}

async function generateWeeklyReport(studentId, studentEmail) {
  try {
    // Get student's parent email
    const userResult = await query(
      'SELECT id, parent_email, full_name FROM users WHERE email = $1',
      [studentEmail.toLowerCase()]
    );
    
    if (userResult.rows.length === 0) {
      console.warn('User not found for email:', studentEmail);
      return null;
    }
    
    const userData = userResult.rows[0];
    const parentEmail = userData.parent_email;
    
    if (!parentEmail) {
      console.log('No parent email set for student:', studentEmail);
      return null;
    }
    
    // Get week range
    const { start: weekStart, end: weekEnd } = getWeekRange();
    
    // Get student profile
    const profile = await getStudentProfile(studentId);
    const studentName = profile?.username || userData.full_name || 'Student';
    
    // Get activities and chats
    const activities = await getStudentActivities(studentId, weekStart, weekEnd);
    const chats = await getStudentChats(studentId, weekStart, weekEnd);
    
    // Calculate metrics
    const totalStudySessions = activities.filter(a => a.activity_type === 'session').length;
    const studyPlansCreated = activities.filter(a => a.activity_type === 'study_plan_created').length;
    const studyPlansCompleted = activities.filter(a => a.activity_type === 'study_plan_completed').length;
    const totalLearningTime = activities.reduce((sum, a) => sum + (a.time_spent || 0), 0);
    const aiVoiceTutorUsage = activities.filter(a => a.activity_type === 'voice_tutor').length;
    const aiVoiceTutorConversations = chats.filter(c => c.source === 'voice_tutor').length;
    const questionsAskedToAI = chats.length;
    const publicSpeakingSessions = activities.filter(a => a.activity_type === 'public_speaking').length;
    const publicSpeakingDuration = activities
      .filter(a => a.activity_type === 'public_speaking')
      .reduce((sum, a) => sum + (a.time_spent || 0), 0);
    const readingPracticeSessions = activities.filter(a => a.activity_type === 'reading_practice').length;
    const overallPlatformActivity = activities.length;
    
    // Calculate daily active days
    const activeDays = new Set(activities.map(a => a.created_at.split('T')[0])).size;
    const learningConsistency = activeDays / 7; // 0 to 1 scale
    
    // Find most used feature
    const featureCounts = {};
    activities.forEach(a => {
      featureCounts[a.activity_type] = (featureCounts[a.activity_type] || 0) + 1;
    });
    const mostUsedFeature = Object.entries(featureCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'General Learning';
    
    // Generate achievements
    const weeklyAchievements = [];
    if (totalStudySessions >= 5) weeklyAchievements.push('Consistent Learner - 5+ study sessions');
    if (studyPlansCompleted >= 2) weeklyAchievements.push('Goal Achiever - Completed 2+ study plans');
    if (aiVoiceTutorUsage >= 3) weeklyAchievements.push('AI Explorer - Used Voice Tutor 3+ times');
    if (publicSpeakingSessions >= 2) weeklyAchievements.push('Confident Speaker - 2+ speaking sessions');
    if (learningConsistency >= 0.7) weeklyAchievements.push('Dedicated Student - Active on 5+ days');
    
    // Determine improvement trends
    const scoredActivities = activities.filter(a => a.score !== null && a.score !== undefined);
    const avgScore = scoredActivities.length > 0 
      ? scoredActivities.reduce((sum, a) => sum + a.score, 0) / scoredActivities.length 
      : 0;
    
    let improvementTrends = 'Steady progress';
    if (avgScore > 80) improvementTrends = 'Excellent performance';
    else if (avgScore > 60) improvementTrends = 'Good improvement';
    else if (avgScore > 40) improvementTrends = 'Developing skills';
    
    // Identify areas needing improvement
    const areasNeedingImprovement = [];
    if (totalStudySessions < 3) areasNeedingImprovement.push('Increase study frequency');
    if (studyPlansCompleted < studyPlansCreated && studyPlansCreated > 0) {
      areasNeedingImprovement.push('Complete more study plans');
    }
    if (aiVoiceTutorUsage === 0) areasNeedingImprovement.push('Try AI Voice Tutor for personalized help');
    if (learningConsistency < 0.5) areasNeedingImprovement.push('Maintain consistent daily learning');
    
    const reportData = {
      studentName,
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      totalStudySessions,
      studyPlansCreated,
      studyPlansCompleted,
      totalLearningTime,
      aiVoiceTutorUsage,
      aiVoiceTutorConversations,
      questionsAskedToAI,
      publicSpeakingSessions,
      publicSpeakingDuration,
      readingPracticeSessions,
      overallPlatformActivity,
      weeklyAchievements,
      improvementTrends,
      learningConsistency: Math.round(learningConsistency * 100),
      dailyActiveDays: activeDays,
      mostUsedFeature: mostUsedFeature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      areasNeedingImprovement,
    };
    
    return {
      parentEmail,
      studentEmail,
      studentName,
      weekStart: weekStart.toISOString().split('T')[0],
      weekEnd: weekEnd.toISOString().split('T')[0],
      reportData,
    };
  } catch (error) {
    console.error('Failed to generate weekly report:', error);
    return null;
  }
}

async function generateWeeklyReportsForAllStudents() {
  try {
    const usersResult = await query(
      'SELECT id, email, parent_email FROM users WHERE role = $1 AND parent_email IS NOT NULL',
      ['student']
    );
    
    const reports = [];
    
    for (const userData of usersResult.rows) {
      const report = await generateWeeklyReport(userData.id, userData.email);
      if (report) {
        reports.push(report);
      }
    }
    
    return reports;
  } catch (error) {
    console.error('Failed to generate weekly reports for all students:', error);
    return [];
  }
}

export {
  generateWeeklyReport,
  generateWeeklyReportsForAllStudents,
};
