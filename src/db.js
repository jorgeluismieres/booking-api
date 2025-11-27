import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pkg;

const isTest = process.env.NODE_ENV === 'test';

const connectionString = isTest
  ? process.env.TEST_DATABASE_URL
  : process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL / TEST_DATABASE_URL no configurada');
}

export const pool = new Pool({
  connectionString,
});