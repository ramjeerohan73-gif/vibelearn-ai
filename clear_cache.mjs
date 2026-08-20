import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'vibelearn_ai.db');

const db = new sqlite3.Database(dbPath);

console.log('Clearing knowledge_cache table...');

db.serialize(() => {
  db.run('DELETE FROM knowledge_cache WHERE answer LIKE "%ERROR:%"', function(err) {
    if (err) {
      console.error('Error deleting:', err);
    } else {
      console.log(`Deleted ${this.changes} error entries from knowledge_cache`);
    }
  });

  db.get('SELECT COUNT(*) as count FROM knowledge_cache', (err, row) => {
    if (err) {
      console.error('Error counting:', err);
    } else {
      console.log(`Remaining entries in knowledge_cache: ${row.count}`);
    }
    
    db.close();
    console.log('Done');
  });
});
