import { v4 as uuidv4 } from 'uuid';
import { execute } from '../config/database.js';

export const submitFeedback = async (req, res) => {
  try {
    const { feedbackType, subject, message, rating } = req.body;

    // Validation
    if (!feedbackType || !subject || !message) {
      return res.status(400).json({
        success: false,
        error: 'All required fields must be completed'
      });
    }

    const feedbackId = uuidv4();
    const timestamp = new Date().toISOString();

    // Insert feedback into database
    const query = `
      INSERT INTO feedback (feedbackId, feedbackType, subject, message, rating, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    await execute(query, [feedbackId, feedbackType, subject, message, rating || null, timestamp]);

    res.status(200).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        feedbackId,
        feedbackType,
        subject,
        message,
        rating,
        timestamp
      }
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback'
    });
  }
};
