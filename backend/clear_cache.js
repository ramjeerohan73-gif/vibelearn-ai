import { execute, query } from './config/database.js';

console.log('Clearing provider errors from knowledge_cache table...');

try {
  // Delete entries with common provider error messages
  const errorPatterns = [
    '%QUOTA_EXCEEDED%',
    '%429%',
    '%404%',
    '%API Error%',
    '%rate limit%',
    '%quota exceeded%',
    '%model not found%',
    '%permission denied%',
    '%invalid api key%'
  ];

  let totalDeleted = 0;
  for (const pattern of errorPatterns) {
    const result = await execute('DELETE FROM knowledge_cache WHERE answer LIKE $1', [pattern]);
    totalDeleted += result.rowCount || 0;
  }

  console.log(`Deleted ${totalDeleted} error entries from knowledge_cache`);

  const totalResult = await query('SELECT COUNT(*) as count FROM knowledge_cache');
  console.log(`Remaining entries in knowledge_cache: ${totalResult.rows[0].count}`);

  console.log('Done');
  process.exit(0);
} catch (error) {
  console.error('Error:', error);
  process.exit(1);
}
