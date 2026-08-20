import sqlite3 from 'sqlite3';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SQLite database path
const dbPath = path.join(__dirname, '../../vibelearn_ai.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('✅ SQLite database connected successfully');
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Query helper for SELECT queries
export async function query(text, params) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    try {
      // Convert PostgreSQL parameter syntax ($1, $2) to SQLite syntax (?, ?)
      let sqliteText = text;
      let paramIndex = 0;
      while (sqliteText.includes('$' + (paramIndex + 1))) {
        sqliteText = sqliteText.replace('$' + (paramIndex + 1), '?');
        paramIndex++;
      }

      db.all(sqliteText, params || [], (err, rows) => {
        const duration = Date.now() - start;
        if (err) {
          console.error('Database query error:', err);
          reject(err);
        } else {
          console.log('Executed query', { text: text.substring(0, 100), duration, rows: rows.length });
          // Return PostgreSQL-compatible result object
          resolve({
            rows: rows,
            rowCount: rows.length
          });
        }
      });
    } catch (error) {
      console.error('Database query error:', error);
      reject(error);
    }
  });
}

// Query helper for INSERT/UPDATE/DELETE queries
export async function execute(text, params) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    try {
      // Convert PostgreSQL parameter syntax to SQLite syntax
      let sqliteText = text;
      let paramIndex = 0;
      while (sqliteText.includes('$' + (paramIndex + 1))) {
        sqliteText = sqliteText.replace('$' + (paramIndex + 1), '?');
        paramIndex++;
      }

      db.run(sqliteText, params || [], function(err) {
        const duration = Date.now() - start;
        if (err) {
          console.error('Database execute error:', err);
          reject(err);
        } else {
          console.log('Executed command', { text: text.substring(0, 100), duration, changes: this.changes });
          resolve({
            rows: [],
            rowCount: this.changes
          });
        }
      });
    } catch (error) {
      console.error('Database execute error:', error);
      reject(error);
    }
  });
}

// Get client for transactions (SQLite doesn't need separate client)
export async function getClient() {
  return db;
}

// Initialize database schema
export function initializeDatabase() {
  return new Promise((resolve, reject) => {
    try {
      // Read and execute SQLite schema
      const schemaPath = path.join(__dirname, '../database/schema.sqlite.sql');
      const speakingSchemaPath = path.join(__dirname, '../database/schema.speaking.sql');
      const speakingSchemaV2Path = path.join(__dirname, '../database/schema.speaking.v2.sql');
      const voiceTutorSchemaPath = path.join(__dirname, '../database/schema.voice_tutor.sql');
      const studyPlanSchemaPath = path.join(__dirname, '../database/schema.study_plan_unified.sql');
      const feedbackSchemaPath = path.join(__dirname, '../database/schema.feedback.sql');
      const readingPracticeSchemaPath = path.join(__dirname, '../database/schema.reading_practice.sql');

      const schemas = [];

      if (fs.existsSync(schemaPath)) {
        schemas.push(fs.readFileSync(schemaPath, 'utf8'));
      }

      if (fs.existsSync(speakingSchemaPath)) {
        schemas.push(fs.readFileSync(speakingSchemaPath, 'utf8'));
      }

      if (fs.existsSync(speakingSchemaV2Path)) {
        schemas.push(fs.readFileSync(speakingSchemaV2Path, 'utf8'));
      }

      if (fs.existsSync(voiceTutorSchemaPath)) {
        schemas.push(fs.readFileSync(voiceTutorSchemaPath, 'utf8'));
      }

      if (fs.existsSync(studyPlanSchemaPath)) {
        schemas.push(fs.readFileSync(studyPlanSchemaPath, 'utf8'));
      }

      if (fs.existsSync(feedbackSchemaPath)) {
        schemas.push(fs.readFileSync(feedbackSchemaPath, 'utf8'));
      }

      if (fs.existsSync(readingPracticeSchemaPath)) {
        schemas.push(fs.readFileSync(readingPracticeSchemaPath, 'utf8'));
      }
      
      if (schemas.length === 0) {
        console.log('⚠️ Schema files not found, skipping initialization');
        resolve();
        return;
      }
      
      // Combine all schemas
      const combinedSchema = schemas.join('\n');
      
      // Execute schema statements
      const statements = combinedSchema.split(';').filter(s => s.trim());
      let completed = 0;
      
      statements.forEach((stmt, index) => {
        if (stmt.trim()) {
          db.exec(stmt, (err) => {
            if (err && !err.message.includes('already exists')) {
              console.warn('Schema warning:', err.message);
            }
            completed++;
            if (completed === statements.length) {
              console.log('✅ Database schema initialized (including speaking practice and reading practice)');
              resolve();
            }
          });
        } else {
          completed++;
          if (completed === statements.length) {
            console.log('✅ Database schema initialized (including speaking practice and reading practice)');
            resolve();
          }
        }
      });
    } catch (error) {
      console.error('Database initialization error:', error);
      reject(error);
    }
  });
}

export default db;
