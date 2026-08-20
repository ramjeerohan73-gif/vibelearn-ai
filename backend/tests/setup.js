/**
 * Test Setup Configuration
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.AI_PROVIDER = 'mock';
process.env.VIRUS_SCAN_ENABLED = 'false';
process.env.PROMPT_INJECTION_DETECTION_ENABLED = 'true';
process.env.ABUSE_DETECTION_ENABLED = 'true';

// Mock console methods to reduce noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Global test utilities
global.testUtils = {
  createMockFile: (name, content) => ({
    originalname: name,
    buffer: Buffer.from(content),
    size: Buffer.byteLength(content),
    mimetype: 'application/octet-stream'
  }),

  createMockUser: () => ({
    id: 'test-user-id',
    email: 'test@example.com',
    role: 'student'
  }),

  createMockClassification: () => ({
    subject: 'biology',
    topic: 'cell structure',
    difficulty: 'intermediate',
    academic_level: 'high_school',
    subject_confidence: 90,
    topic_confidence: 85,
    overall_confidence: 88
  }),

  waitFor: (ms) => new Promise(resolve => setTimeout(resolve, ms))
};

// Test timeout
jest.setTimeout(30000);
