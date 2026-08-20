/**
 * Centralized Configuration for Study Plan System
 * Single source of truth for all study plan related constants
 */

export const config = {
  // File processing limits
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10 MB in bytes
  
  // Content extraction limits
  MAX_TOPICS: 500,
  MAX_QUESTIONS: 10000, // Increased to support large question banks (500-2000+ questions)
  
  // Study plan configuration
  QUESTIONS_PER_DAY: 3,
  TOPICS_PER_DAY: 3,
  
  // AI configuration
  AI_TIMEOUT_MS: 60000, // 60 seconds
  AI_MAX_RETRIES: 3,
  AI_RETRY_DELAY_MS: 1000, // 1 second between retries
  
  // Text processing
  MAX_TEXT_LENGTH: 1000000, // 1M characters - removed truncation, only for validation
  AI_CHUNK_SIZE: 10000, // Characters per AI chunk for large texts
  
  // Performance
  BATCH_INSERT_SIZE: 100, // Number of records per batch insert
  
  // Validation thresholds
  MIN_QUESTIONS_FOR_PLAN: 1,
  MIN_TOPICS_FOR_PLAN: 1,
  
  // Document detection thresholds
  DOCUMENT_DETECTION: {
    QUESTION_RATIO_THRESHOLD: 0.15,
    TOPIC_RATIO_THRESHOLD: 0.1,
    TEXTBOOK_RATIO_THRESHOLD: 0.1
  }
};

/**
 * Validate configuration on load
 */
function validateConfig() {
  if (config.QUESTIONS_PER_DAY < 1) {
    throw new Error('QUESTIONS_PER_DAY must be at least 1');
  }
  if (config.MAX_QUESTIONS < config.QUESTIONS_PER_DAY) {
    throw new Error('MAX_QUESTIONS must be >= QUESTIONS_PER_DAY');
  }
  if (config.AI_TIMEOUT_MS < 1000) {
    throw new Error('AI_TIMEOUT_MS must be at least 1000ms');
  }
}

validateConfig();
