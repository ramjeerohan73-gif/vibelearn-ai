import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SQLite database path
const dbPath = path.join(__dirname, '../../vibelearn_ai.db');

// Create database connection
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

console.log('✅ Database connected');

async function seedPremiumUser() {
  try {
    const email = 'kdr_305314@akesp.net';
    const password = 'rohan123';
    const fullName = 'Premium User';
    const role = 'student';
    const accountType = 'premium';

    // Check if user already exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    
    if (existingUser) {
      console.log('⚠️  User already exists, updating password...');
      
      // Hash password
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(password, salt);
      
      // Update user
      db.prepare(`
        UPDATE users 
        SET password_hash = ?, 
            role = ?, 
            account_type = ?, 
            status = 'active'
        WHERE email = ?
      `).run(passwordHash, role, accountType, email.toLowerCase());
      
      console.log('✅ Premium user updated successfully');
    } else {
      console.log('📝 Creating new premium user...');
      
      // Hash password
      const salt = await bcrypt.genSalt(12);
      const passwordHash = await bcrypt.hash(password, salt);
      
      // Insert user
      const userId = randomUUID();
      db.prepare(`
        INSERT INTO users (id, firebase_uid, full_name, email, password_hash, role, account_type, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))
      `).run(userId, null, fullName, email.toLowerCase(), passwordHash, role, accountType);
      
      console.log('✅ Premium user created successfully');
    }

    // Verify the user
    const user = db.prepare('SELECT id, email, role, account_type, status FROM users WHERE email = ?').get(email.toLowerCase());
    console.log('📋 User details:', user);

    // Test password verification
    const isValid = await bcrypt.compare(password, user.password_hash || db.prepare('SELECT password_hash FROM users WHERE email = ?').get(email.toLowerCase()).password_hash);
    console.log('🔐 Password verification test:', isValid ? 'PASSED' : 'FAILED');

    db.close();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error seeding premium user:', error);
    db.close();
    process.exit(1);
  }
}

seedPremiumUser();
