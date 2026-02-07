/**
 * Redis Configuration
 *
 * WHY THIS EXISTS:
 * Redis is commonly used for caching, session storage, and rate limiting.
 * Having a dedicated config makes it easy to manage Redis connections
 * and switch between different Redis instances per environment.
 *
 * BEST PRACTICE:
 * - Use password authentication in production
 * - Configure appropriate connection timeouts
 * - Consider Redis Cluster for high availability
 */

import { registerAs } from '@nestjs/config';

export interface RedisConfig {
  host: string;
  port: number;
  password: string;
  db: number;
}

export default registerAs(
  'redis',
  (): RedisConfig => ({
    host: process.env['REDIS_HOST'] || 'localhost',
    port: parseInt(process.env['REDIS_PORT'] || '6379', 10),
    password: process.env['REDIS_PASSWORD'] || '',
    db: parseInt(process.env['REDIS_DB'] || '0', 10),
  }),
);
