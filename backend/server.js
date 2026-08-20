import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import speakingRoutes from './routes/speakingRoutes.js';
import speakingRoutesV2 from './routes/speakingRoutes.v2.js';
import voiceTutorRoutes from './routes/voiceTutorRoutes.js';
import noteGeneratorRoutes from './note_generator/routes/noteGeneratorRoutes.js';
import studyPlanRoutes from './routes/studyPlanRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import parentReportRoutes from './routes/parentReportRoutes.js';
import readingPracticeRoutes from './routes/readingPracticeRoutes.js';
import { initializeDatabase } from './config/database.js';
import { csrfProtection, addCSRFToken } from './middleware/csrf.js';

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '../.env') });

console.log('========== ENV DEBUG ==========');
console.log('PORT from env:', process.env.PORT);
console.log('AI_PROVIDER from env:', process.env.AI_PROVIDER);
console.log('AI_MODE from env:', process.env.AI_MODE);
console.log('OPENROUTER_MODEL from env:', process.env.OPENROUTER_MODEL);
console.log('================================');

// Initialize database
await initializeDatabase();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Student-Id']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add CSRF token to responses
app.use(addCSRFToken);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'VibeLearn AI Backend is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/speaking', speakingRoutes);
app.use('/api/speaking/v2', speakingRoutesV2);
app.use('/api/voice-tutor', voiceTutorRoutes);
app.use('/api/note-generator', noteGeneratorRoutes);
app.use('/api/study-plans', studyPlanRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/parent-reports', parentReportRoutes);
app.use('/api/reading-practice', readingPracticeRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Route not found' 
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 VibeLearn AI Backend running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`👥 User endpoints: http://localhost:${PORT}/api/users`);
  console.log(`📝 Note Generator endpoints: http://localhost:${PORT}/api/note-generator`);
});
