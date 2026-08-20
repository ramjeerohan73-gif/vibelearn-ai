import fs from 'fs';
import path from 'path';

/**
 * Setup script for audio file storage directories
 * Creates necessary directory structure for the speaking practice system
 */

const BASE_DIR = process.cwd();
const AUDIO_UPLOAD_DIR = process.env.AUDIO_UPLOAD_DIR || 'uploads/audio';

// Directory structure to create
const directories = [
  AUDIO_UPLOAD_DIR,
  path.join(AUDIO_UPLOAD_DIR, 'temp'),
  'logs',
  'uploads',
  'uploads/audio'
];

/**
 * Create directory if it doesn't exist
 */
function ensureDirectory(dirPath) {
  const fullPath = path.join(BASE_DIR, dirPath);
  
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✅ Created directory: ${fullPath}`);
  } else {
    console.log(`✓ Directory already exists: ${fullPath}`);
  }
}

/**
 * Create .gitkeep file to preserve empty directories in git
 */
function createGitKeep(dirPath) {
  const fullPath = path.join(BASE_DIR, dirPath);
  const gitKeepPath = path.join(fullPath, '.gitkeep');
  
  if (!fs.existsSync(gitKeepPath)) {
    fs.writeFileSync(gitKeepPath, '');
    console.log(`✅ Created .gitkeep in: ${fullPath}`);
  }
}

/**
 * Main setup function
 */
function setupStorage() {
  console.log('🚀 Setting up audio file storage directories...\n');
  
  directories.forEach(dir => {
    ensureDirectory(dir);
    createGitKeep(dir);
  });
  
  console.log('\n✅ Storage directory setup complete!');
  console.log(`\n📁 Base directory: ${BASE_DIR}`);
  console.log(`📁 Audio upload directory: ${path.join(BASE_DIR, AUDIO_UPLOAD_DIR)}`);
}

// Run setup
setupStorage();
