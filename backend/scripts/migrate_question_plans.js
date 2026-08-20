import { execute } from '../config/database.js';

async function migrate() {
  console.log('Starting migration for question-based study plans...');
  
  try {
    // Add plan_type column to study_plans (if not exists)
    console.log('Adding plan_type column to study_plans...');
    try {
      await execute(`ALTER TABLE study_plans ADD COLUMN plan_type TEXT DEFAULT 'topic'`);
      console.log('✅ Added plan_type column');
    } catch (err) {
      if (err.message.includes('duplicate column name')) {
        console.log('✅ plan_type column already exists');
      } else {
        throw err;
      }
    }
    
    // Create study_questions table
    console.log('Creating study_questions table...');
    await execute(`
      CREATE TABLE IF NOT EXISTS study_questions (
        id TEXT PRIMARY KEY,
        plan_id TEXT NOT NULL,
        question_number INTEGER NOT NULL,
        question_text TEXT NOT NULL,
        difficulty TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
        attempt_count INTEGER DEFAULT 0,
        correct_count INTEGER DEFAULT 0,
        wrong_count INTEGER DEFAULT 0,
        time_spent_seconds INTEGER DEFAULT 0,
        last_answer TEXT,
        last_attempt_at TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Created study_questions table');
    
    // Create study_days table
    console.log('Creating study_days table...');
    await execute(`
      CREATE TABLE IF NOT EXISTS study_days (
        id TEXT PRIMARY KEY,
        plan_id TEXT NOT NULL,
        day_number INTEGER NOT NULL,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
        total_questions INTEGER NOT NULL,
        completed_questions INTEGER DEFAULT 0,
        started_at TEXT,
        completed_at TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (plan_id) REFERENCES study_plans(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Created study_days table');
    
    // Create study_day_questions table
    console.log('Creating study_day_questions table...');
    await execute(`
      CREATE TABLE IF NOT EXISTS study_day_questions (
        id TEXT PRIMARY KEY,
        day_id TEXT NOT NULL,
        question_id TEXT NOT NULL,
        display_order INTEGER NOT NULL,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped')),
        time_spent_seconds INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (day_id) REFERENCES study_days(id) ON DELETE CASCADE,
        FOREIGN KEY (question_id) REFERENCES study_questions(id) ON DELETE CASCADE,
        UNIQUE(day_id, question_id)
      )
    `);
    console.log('✅ Created study_day_questions table');
    
    // Create indexes
    console.log('Creating indexes...');
    await execute(`CREATE INDEX IF NOT EXISTS idx_study_questions_plan_id ON study_questions(plan_id)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_study_days_plan_id ON study_days(plan_id)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_study_day_questions_day_id ON study_day_questions(day_id)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_study_day_questions_question_id ON study_day_questions(question_id)`);
    console.log('✅ Created indexes');
    
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
