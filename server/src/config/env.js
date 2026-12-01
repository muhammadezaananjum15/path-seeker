import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(currentDirectory, '..', '.env') });

if (!process.env.MONGO_URI && !process.env.MONGODB_URI && !process.env.MONGO_URL && !process.env.DATABASE_URL) {
  dotenv.config({ path: path.resolve(currentDirectory, '..', '..', '..', '.env') });
}
