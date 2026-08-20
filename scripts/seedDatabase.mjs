import pg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', 'backend', '.env') });

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'vibelearn_ai',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function hashPassword(password) {
  return await bcrypt.hash(password, 12);
}

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('🌱 Starting database seed...');
    
    // Check if campuses exist
    const campusResult = await client.query('SELECT id, code FROM campuses');
    const campuses = campusResult.rows;
    
    if (campuses.length === 0) {
      console.log('❌ No campuses found. Please run schema.sql first.');
      return;
    }
    
    const mainCampus = campuses.find(c => c.code === 'MAIN') || campuses[0];
    const northCampus = campuses.find(c => c.code === 'NORTH') || campuses[1];
    
    // Get classes
    const classResult = await client.query('SELECT id, name, campus_id FROM classes');
    const classes = classResult.rows;
    
    const grade9Class = classes.find(c => c.name === 'Grade 9' && c.campus_id === mainCampus.id);
    const grade10Class = classes.find(c => c.name === 'Grade 10' && c.campus_id === mainCampus.id);
    
    // Get sections
    const sectionResult = await client.query('SELECT id, name, class_id FROM sections');
    const sections = sectionResult.rows;
    
    const sectionA = sections.find(s => s.name === 'A' && s.class_id === grade10Class?.id);
    const sectionB = sections.find(s => s.name === 'B' && s.class_id === grade10Class?.id);
    const sectionC = sections.find(s => s.name === 'C' && s.class_id === grade10Class?.id);
    
    // Create Premium Users
    console.log('📝 Creating premium users...');
    
    const premiumUsers = [
      {
        firebase_uid: 'premium_student_1',
        full_name: 'Premium Student One',
        email: 'premium@student.com',
        password: await hashPassword('premium123'),
        role: 'student',
        account_type: 'premium',
        campus_id: null,
        class_id: null,
        section_id: null,
      },
      {
        firebase_uid: 'premium_teacher_1',
        full_name: 'Premium Teacher One',
        email: 'premium@teacher.com',
        password: await hashPassword('premium123'),
        role: 'teacher',
        account_type: 'premium',
        campus_id: null,
        class_id: null,
        section_id: null,
      },
    ];
    
    for (const user of premiumUsers) {
      try {
        await client.query(
          `INSERT INTO users (firebase_uid, full_name, email, password_hash, role, account_type, campus_id, class_id, section_id, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
           ON CONFLICT (email) DO NOTHING`,
          [user.firebase_uid, user.full_name, user.email, user.password, user.role, user.account_type, user.campus_id, user.class_id, user.section_id]
        );
        console.log(`✅ Created premium user: ${user.email}`);
      } catch (error) {
        console.log(`⚠️  Premium user already exists: ${user.email}`);
      }
    }
    
    // Create Institution Students
    console.log('📝 Creating institution students...');
    
    const institutionStudents = [
      {
        firebase_uid: 'student_10a_1',
        full_name: 'Student 10A One',
        email: 'student10a1@school.com',
        password: await hashPassword('student123'),
        role: 'student',
        account_type: 'institution',
        campus_id: mainCampus.id,
        class_id: grade10Class?.id,
        section_id: sectionA?.id,
      },
      {
        firebase_uid: 'student_10a_2',
        full_name: 'Student 10A Two',
        email: 'student10a2@school.com',
        password: await hashPassword('student123'),
        role: 'student',
        account_type: 'institution',
        campus_id: mainCampus.id,
        class_id: grade10Class?.id,
        section_id: sectionA?.id,
      },
      {
        firebase_uid: 'student_10b_1',
        full_name: 'Student 10B One',
        email: 'student10b1@school.com',
        password: await hashPassword('student123'),
        role: 'student',
        account_type: 'institution',
        campus_id: mainCampus.id,
        class_id: grade10Class?.id,
        section_id: sectionB?.id,
      },
      {
        firebase_uid: 'student_10c_1',
        full_name: 'Student 10C One',
        email: 'student10c1@school.com',
        password: await hashPassword('student123'),
        role: 'student',
        account_type: 'institution',
        campus_id: mainCampus.id,
        class_id: grade10Class?.id,
        section_id: sectionC?.id,
      },
    ];
    
    for (const student of institutionStudents) {
      try {
        const userResult = await client.query(
          `INSERT INTO users (firebase_uid, full_name, email, password_hash, role, account_type, campus_id, class_id, section_id, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
           ON CONFLICT (email) DO UPDATE
           SET password_hash = $4, campus_id = $7, class_id = $8, section_id = $9
           RETURNING id`,
          [student.firebase_uid, student.full_name, student.email, student.password, student.role, student.account_type, student.campus_id, student.class_id, student.section_id]
        );
        
        const userId = userResult.rows[0].id;
        
        // Create enrollment
        await client.query(
          `INSERT INTO student_enrollments (student_id, campus_id, class_id, section_id, enrollment_date, is_active)
           VALUES ($1, $2, $3, $4, CURRENT_DATE, true)
           ON CONFLICT (student_id, class_id, section_id, is_active) DO NOTHING`,
          [userId, student.campus_id, student.class_id, student.section_id]
        );
        
        console.log(`✅ Created institution student: ${student.email} (${student.full_name})`);
      } catch (error) {
        console.log(`⚠️  Institution student already exists: ${student.email}`);
      }
    }
    
    // Create Institution Teacher
    console.log('📝 Creating institution teacher...');
    
    const institutionTeacher = {
      firebase_uid: 'teacher_10a',
      full_name: 'Teacher Grade 10A',
      email: 'teacher10a@school.com',
      password: await hashPassword('teacher123'),
      role: 'teacher',
      account_type: 'institution',
      campus_id: mainCampus.id,
      class_id: grade10Class?.id,
      section_id: sectionA?.id,
    };
    
    try {
      const teacherResult = await client.query(
        `INSERT INTO users (firebase_uid, full_name, email, password_hash, role, account_type, campus_id, class_id, section_id, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
         ON CONFLICT (email) DO UPDATE
         SET password_hash = $4, campus_id = $7, class_id = $8, section_id = $9
         RETURNING id`,
        [institutionTeacher.firebase_uid, institutionTeacher.full_name, institutionTeacher.email, institutionTeacher.password, institutionTeacher.role, institutionTeacher.account_type, institutionTeacher.campus_id, institutionTeacher.class_id, institutionTeacher.section_id]
      );
      
      const teacherId = teacherResult.rows[0].id;
      
      // Create teacher assignment
      await client.query(
        `INSERT INTO teacher_assignments (teacher_id, class_id, section_id, is_primary)
         VALUES ($1, $2, $3, true)
         ON CONFLICT (teacher_id, class_id, section_id) DO NOTHING`,
        [teacherId, institutionTeacher.class_id, institutionTeacher.section_id]
      );
      
      console.log(`✅ Created institution teacher: ${institutionTeacher.email} (${institutionTeacher.full_name})`);
    } catch (error) {
      console.log(`⚠️  Institution teacher already exists: ${institutionTeacher.email}`);
    }
    
    // Create Admin
    console.log('📝 Creating admin user...');
    
    const adminUser = {
      firebase_uid: 'admin_1',
      full_name: 'System Administrator',
      email: 'admin@vibelearn.com',
      password: await hashPassword('admin123'),
      role: 'admin',
      account_type: 'premium',
      campus_id: null,
      class_id: null,
      section_id: null,
    };
    
    try {
      await client.query(
        `INSERT INTO users (firebase_uid, full_name, email, password_hash, role, account_type, campus_id, class_id, section_id, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
         ON CONFLICT (email) DO NOTHING`,
        [adminUser.firebase_uid, adminUser.full_name, adminUser.email, adminUser.password, adminUser.role, adminUser.account_type, adminUser.campus_id, adminUser.class_id, adminUser.section_id]
      );
      console.log(`✅ Created admin user: ${adminUser.email}`);
    } catch (error) {
      console.log(`⚠️  Admin user already exists: ${adminUser.email}`);
    }
    
    await client.query('COMMIT');
    console.log('✅ Database seed completed successfully!');
    
    console.log('\n📋 Test Credentials:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('Premium Student:');
    console.log('  Email: premium@student.com');
    console.log('  Password: premium123');
    console.log('\nPremium Teacher:');
    console.log('  Email: premium@teacher.com');
    console.log('  Password: premium123');
    console.log('\nInstitution Student (10A):');
    console.log('  Email: student10a1@school.com');
    console.log('  Password: student123');
    console.log('  Campus: Main Campus');
    console.log('  Class: Grade 10');
    console.log('  Section: A');
    console.log('\nInstitution Teacher (10A):');
    console.log('  Email: teacher10a@school.com');
    console.log('  Password: teacher123');
    console.log('  Campus: Main Campus');
    console.log('  Class: Grade 10');
    console.log('  Section: A');
    console.log('\nAdmin:');
    console.log('  Email: admin@vibelearn.com');
    console.log('  Password: admin123');
    console.log('═══════════════════════════════════════════════════════════');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
}

seedDatabase()
  .then(() => {
    console.log('🎉 Seed process completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seed process failed:', error);
    process.exit(1);
  });
