const Database = require('better-sqlite3');
const path = require('path');

// Find the database file
const dbPath = path.join(__dirname, 'backend', 'vibelearn.db');
const db = new Database(dbPath);

console.log('Clearing knowledge_cache table...');

const result = db.prepare('DELETE FROM knowledge_cache WHERE answer LIKE "%ERROR:%"').run();
console.log(`Deleted ${result.changes} error entries from knowledge_cache`);

const totalResult = db.prepare('SELECT COUNT(*) as count FROM knowledge_cache').get();
console.log(`Remaining entries in knowledge_cache: ${totalResult.count}`);

db.close();
console.log('Done');
