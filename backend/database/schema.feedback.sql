-- Feedback Table Schema
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  feedbackId TEXT NOT NULL UNIQUE,
  feedbackType TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  rating INTEGER,
  timestamp TEXT NOT NULL,
  createdAt TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Create index on feedbackId for faster lookups
CREATE INDEX IF NOT EXISTS idx_feedback_feedbackId ON feedback(feedbackId);

-- Create index on feedbackType for filtering
CREATE INDEX IF NOT EXISTS idx_feedback_feedbackType ON feedback(feedbackType);

-- Create index on timestamp for sorting
CREATE INDEX IF NOT EXISTS idx_feedback_timestamp ON feedback(timestamp);
