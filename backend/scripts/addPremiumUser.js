import { hashPassword } from '../utils/password.js';
import { query, execute, initializeDatabase } from '../config/database.js';
import { randomUUID } from 'crypto';

/**
 * Add premium user to database
 * Email: kdr_305314@akesp.net
 * Password: rohan123
 * Account Type: premium
 * Role: student
 */
async function addPremiumUser() {
  try {
    // Initialize database schema first
    console.log('Initializing database schema...');
    await initializeDatabase();
    console.log('Database schema initialized.');

    const email = 'kdr_305314@akesp.net';
    const password = 'rohan123';
    const fullName = 'Premium User';
    const role = 'student';
    const accountType = 'premium';

    console.log('Adding premium user to database...');
    console.log(`Email: ${email}`);
    console.log(`Role: ${role}`);
    console.log(`Account Type: ${accountType}`);

    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase()]
    );

    if (existingUser.rows.length > 0) {
      console.log('User already exists with this email. Updating to premium...');
      
      // Update existing user to premium
      const passwordHash = await hashPassword(password);
      await execute(`
        UPDATE users 
        SET password_hash = ?, role = ?, account_type = ?, status = 'active'
        WHERE email = ?
      `, [passwordHash, role, accountType, email.toLowerCase()]);
      
      console.log('✅ User updated to premium successfully!');
      console.log('You can now login with:');
      console.log(`Email: ${email}`);
      console.log(`Password: ${password}`);
      return;
    }

    // Hash password
    const passwordHash = await hashPassword(password);
    console.log('Password hashed successfully');

    // Insert user
    const userId = randomUUID();
    await execute(`
      INSERT INTO users (id, firebase_uid, full_name, email, password_hash, role, account_type, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
    `, [userId, null, fullName, email.toLowerCase(), passwordHash, role, accountType]);

    console.log('✅ Premium user created successfully!');
    console.log('User Details:');
    console.log(`ID: ${userId}`);
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Role: ${role}`);
    console.log(`Account Type: ${accountType}`);
    console.log('\nYou can now login with these credentials.');
    
  } catch (error) {
    console.error('Error adding premium user:', error);
    process.exit(1);
  }
}

// Run the script
addPremiumUser().then(() => {
  console.log('\nScript completed successfully.');
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
