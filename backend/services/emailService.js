import nodemailer from 'nodemailer';

// Email transporter configuration
let transporter = null;

function initializeEmailService() {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_PORT || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email service not configured. Missing environment variables.');
    return false;
  }

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return true;
}

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML content
 * @param {string} options.text - Plain text content (optional)
 * @returns {Promise<boolean>} - Success status
 */
async function sendEmail({ to, subject, html, text }) {
  if (!transporter) {
    const initialized = initializeEmailService();
    if (!initialized) {
      console.error('Email service not initialized');
      return false;
    }
  }

  try {
    const mailOptions = {
      from: `"VibeLearn AI" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text: text || 'Please view this email in an HTML-compatible email client.',
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Send parent weekly report
 * @param {Object} reportData - Report data
 * @param {string} reportData.parentEmail - Parent's email
 * @param {string} reportData.studentName - Student's name
 * @param {string} reportData.weekStart - Week start date
 * @param {string} reportData.weekEnd - Week end date
 * @param {string} reportData.htmlContent - HTML email content
 * @returns {Promise<boolean>} - Success status
 */
async function sendParentReport({ parentEmail, studentName, weekStart, weekEnd, htmlContent }) {
  const subject = `Weekly Progress Report - ${studentName} (${weekStart} to ${weekEnd})`;
  
  return await sendEmail({
    to: parentEmail,
    subject,
    html: htmlContent,
  });
}

export {
  initializeEmailService,
  sendEmail,
  sendParentReport,
};
