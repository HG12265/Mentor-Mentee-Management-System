import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

export const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_department_mentor_mentee_2026_xyz';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
