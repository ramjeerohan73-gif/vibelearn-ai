import type { ParentEmailData } from './parentReportService'

export function generateParentReportEmail(data: ParentEmailData): string {
  const { parentEmail, studentName, weekStart, weekEnd, reportData } = data
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  }
  
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }
  
  const consistencyColor = reportData.learningConsistency >= 80 ? '#10b981' : 
                           reportData.learningConsistency >= 60 ? '#f59e0b' : '#ef4444'
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Weekly Progress Report - ${studentName}</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f3f4f6;
      margin: 0;
      padding: 20px;
      line-height: 1.6;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 30px;
      text-align: center;
      color: white;
    }
    .logo {
      font-size: 28px;
      font-weight: bold;
      margin-bottom: 10px;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }
    .header p {
      margin: 5px 0 0;
      opacity: 0.9;
      font-size: 14px;
    }
    .content {
      padding: 30px;
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid #e5e7eb;
    }
    .student-info {
      background-color: #f9fafb;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .student-info p {
      margin: 5px 0;
      color: #4b5563;
    }
    .student-info strong {
      color: #1f2937;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
      margin-bottom: 20px;
    }
    .metric-card {
      background-color: #f9fafb;
      padding: 15px;
      border-radius: 8px;
      text-align: center;
    }
    .metric-value {
      font-size: 24px;
      font-weight: bold;
      color: #667eea;
    }
    .metric-label {
      font-size: 12px;
      color: #6b7280;
      margin-top: 5px;
    }
    .achievements {
      background-color: #ecfdf5;
      padding: 20px;
      border-radius: 8px;
      border-left: 4px solid #10b981;
    }
    .achievement-item {
      display: flex;
      align-items: center;
      margin-bottom: 10px;
    }
    .achievement-item:last-child {
      margin-bottom: 0;
    }
    .achievement-icon {
      font-size: 20px;
      margin-right: 10px;
    }
    .improvement-section {
      background-color: #fef3c7;
      padding: 20px;
      border-radius: 8px;
      border-left: 4px solid #f59e0b;
    }
    .improvement-item {
      margin-bottom: 8px;
      color: #92400e;
    }
    .consistency-bar {
      background-color: #e5e7eb;
      height: 20px;
      border-radius: 10px;
      overflow: hidden;
      margin-top: 10px;
    }
    .consistency-fill {
      height: 100%;
      background-color: ${consistencyColor};
      transition: width 0.3s ease;
    }
    .footer {
      background-color: #1f2937;
      color: white;
      padding: 30px;
      text-align: center;
      font-size: 12px;
    }
    .footer p {
      margin: 5px 0;
      opacity: 0.8;
    }
    .motivational-message {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 25px;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 20px;
    }
    .motivational-message p {
      margin: 0;
      font-size: 16px;
      font-style: italic;
    }
    @media (max-width: 600px) {
      .metrics-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">🎓 VibeLearn AI</div>
      <h1>Weekly Progress Report</h1>
      <p>Week of ${formatDate(weekStart)} - ${formatDate(weekEnd)}</p>
    </div>
    
    <div class="content">
      <div class="section">
        <div class="student-info">
          <p><strong>Student:</strong> ${studentName}</p>
          <p><strong>Report Period:</strong> ${formatDate(weekStart)} to ${formatDate(weekEnd)}</p>
          <p><strong>Report Generated:</strong> ${formatDate(new Date().toISOString())}</p>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title">📊 Activity Summary</h2>
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-value">${reportData.totalStudySessions}</div>
            <div class="metric-label">Study Sessions</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${formatTime(reportData.totalLearningTime)}</div>
            <div class="metric-label">Total Learning Time</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${reportData.questionsAskedToAI}</div>
            <div class="metric-label">Questions to AI</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${reportData.dailyActiveDays}/7</div>
            <div class="metric-label">Active Days</div>
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title">🎯 Learning Features</h2>
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-value">${reportData.aiVoiceTutorUsage}</div>
            <div class="metric-label">Voice Tutor Sessions</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${reportData.publicSpeakingSessions}</div>
            <div class="metric-label">Speaking Practice</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${reportData.studyPlansCreated}</div>
            <div class="metric-label">Study Plans Created</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${reportData.studyPlansCompleted}</div>
            <div class="metric-label">Study Plans Completed</div>
          </div>
        </div>
      </div>

      <div class="section">
        <h2 class="section-title">🏆 Weekly Achievements</h2>
        <div class="achievements">
          ${reportData.weeklyAchievements.length > 0 ? 
            reportData.weeklyAchievements.map(achievement => `
              <div class="achievement-item">
                <span class="achievement-icon">⭐</span>
                <span>${achievement}</span>
              </div>
            `).join('') : 
            '<p style="margin: 0; color: #065f46;">Keep working hard! Achievements are earned through consistent effort.</p>'
          }
        </div>
      </div>

      <div class="section">
        <h2 class="section-title">📈 Learning Consistency</h2>
        <div style="margin-bottom: 10px;">
          <strong>Consistency Score: ${reportData.learningConsistency}%</strong>
        </div>
        <div class="consistency-bar">
          <div class="consistency-fill" style="width: ${reportData.learningConsistency}%"></div>
        </div>
        <p style="margin-top: 10px; color: #6b7280; font-size: 14px;">
          ${reportData.learningConsistency >= 80 ? 'Excellent consistency! Your child is maintaining a great learning routine.' :
            reportData.learningConsistency >= 60 ? 'Good consistency. Encourage more daily practice for better results.' :
            'Room for improvement. Try to establish a daily learning routine.'}
        </p>
      </div>

      <div class="section">
        <h2 class="section-title">💡 Most Used Feature</h2>
        <div class="metric-card" style="text-align: left; padding: 20px;">
          <div style="font-size: 18px; font-weight: bold; color: #667eea; margin-bottom: 5px;">
            ${reportData.mostUsedFeature}
          </div>
          <p style="margin: 0; color: #6b7280; font-size: 14px;">
            This is the feature your child used most this week.
          </p>
        </div>
      </div>

      ${reportData.areasNeedingImprovement.length > 0 ? `
      <div class="section">
        <h2 class="section-title">🎯 Areas for Improvement</h2>
        <div class="improvement-section">
          ${reportData.areasNeedingImprovement.map(area => `
            <div class="improvement-item">• ${area}</div>
          `).join('')}
        </div>
      </div>
      ` : ''}

      <div class="section">
        <h2 class="section-title">📝 Teacher's Comments</h2>
        <div class="improvement-section" style="background-color: #eff6ff; border-left-color: #3b82f6;">
          <p style="margin: 0; color: #1e40af;">
            <strong>Performance Trend:</strong> ${reportData.improvementTrends}
          </p>
          <p style="margin: 10px 0 0; color: #1e40af;">
            Your child has shown ${reportData.improvementTrends.toLowerCase()} this week. 
            ${reportData.learningConsistency >= 70 ? 
              'Their consistent effort is paying off, and we encourage them to maintain this momentum.' :
              'With more consistent practice, we expect to see significant improvement in their learning outcomes.'}
          </p>
        </div>
      </div>

      <div class="section">
        <div class="motivational-message">
          <p>✨ "Education is the passport to the future, for tomorrow belongs to those who prepare for it today." ✨</p>
        </div>
      </div>
    </div>

    <div class="footer">
      <p><strong>VibeLearn AI</strong> - Empowering Students with AI-Powered Learning</p>
      <p>This is an automated weekly progress report.</p>
      <p>Questions? Contact us at support@vibelearn.ai</p>
      <p style="margin-top: 15px;">© ${new Date().getFullYear()} VibeLearn AI. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `.trim()
}
