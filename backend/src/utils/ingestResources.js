import '../config/env.js';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { ingestResourceDirectory } from '../services/resourceIngestion.js';

try {
  await connectDB();
  const results = await ingestResourceDirectory({ force: process.argv.includes('--force') });
  console.table(results);
  console.log(`Indexed ${results.filter((result) => !result.error && !result.skipped).length}; skipped ${results.filter((result) => result.skipped).length}; failed ${results.filter((result) => result.error).length}.`);
  if (results.some((result) => result.error)) process.exitCode = 1;
} catch (error) {
  console.error(`[Resource ingestion] ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
