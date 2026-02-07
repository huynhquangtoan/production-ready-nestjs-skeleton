/**
 * Database Configuration
 *
 * WHY THIS EXISTS:
 * Separates database configuration from application logic.
 * Makes it easy to switch between different database configurations
 * for different environments (dev, staging, production).
 *
 * BEST PRACTICE:
 * - Use connection pooling in production
 * - Configure appropriate timeouts
 * - Enable SSL in production
 */

import { registerAs } from '@nestjs/config';

export interface DatabaseConfig {
  host: string;
  port: number;
  name: string;
  user: string;
  password: string;
  url: string;
}

export default registerAs(
  'database',
  (): DatabaseConfig => ({
    host: process.env['DATABASE_HOST'] || 'localhost',
    port: parseInt(process.env['DATABASE_PORT'] || '5432', 10),
    name: process.env['DATABASE_NAME'] || 'app',
    user: process.env['DATABASE_USER'] || 'postgres',
    password: process.env['DATABASE_PASSWORD'] || 'postgres',
    url:
      process.env['DATABASE_URL'] ||
      'postgresql://postgres:postgres@localhost:5432/app?schema=public',
  }),
);
