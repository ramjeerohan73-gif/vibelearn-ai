import express from 'express';
import { sendParentReport } from '../services/emailService.js';
import { generateWeeklyReportsForAllStudents } from '../services/parentReportService.js';
import { generateParentReportEmail } from '../services/parentReportEmailTemplate.js';
import cron from 'node-cron';

const router = express.Router();

/**
 * POST /api/parent-reports/generate
 * Generate and send weekly parent reports for all students
 */
router.post('/generate', async (req, res) => {
  try {
    console.log('Starting weekly parent report generation...');
    
    // Generate reports for all students
    const reports = await generateWeeklyReportsForAllStudents();
    
    console.log(`Generated ${reports.length} reports`);
    
    // Send emails for each report
    let successCount = 0;
    let failureCount = 0;
    const errors = [];
    
    for (const report of reports) {
      try {
        // Generate HTML email content
        const htmlContent = generateParentReportEmail(report);
        
        // Send email
        const emailSent = await sendParentReport({
          parentEmail: report.parentEmail,
          studentName: report.studentName,
          weekStart: report.weekStart,
          weekEnd: report.weekEnd,
          htmlContent,
        });
        
        if (emailSent) {
          successCount++;
          console.log(`Report sent successfully to ${report.parentEmail} for ${report.studentName}`);
        } else {
          failureCount++;
          errors.push(`Failed to send email to ${report.parentEmail}`);
        }
      } catch (error) {
        failureCount++;
        errors.push(`Error processing report for ${report.studentName}: ${error.message}`);
        console.error(`Error processing report for ${report.studentName}:`, error);
      }
    }
    
    res.json({
      success: true,
      message: 'Parent report generation completed',
      stats: {
        total: reports.length,
        successful: successCount,
        failed: failureCount,
      },
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error('Error in parent report generation:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate parent reports',
    });
  }
});

/**
 * GET /api/parent-reports/health
 * Health check for parent report service
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'Parent Report Service',
    status: 'operational',
    timestamp: new Date().toISOString(),
  });
});

// Schedule weekly parent reports (every Sunday at 9:00 AM)
cron.schedule('0 9 * * 0', async () => {
  console.log('Running scheduled weekly parent report generation...');
  try {
    const response = await fetch('http://localhost:3001/api/parent-reports/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      console.log('Scheduled parent reports generated successfully');
    } else {
      console.error('Failed to generate scheduled parent reports');
    }
  } catch (error) {
    console.error('Error in scheduled parent report generation:', error);
  }
});

console.log('✅ Parent report scheduling initialized: Weekly reports every Sunday at 9:00 AM');

export default router;
