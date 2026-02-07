/**
 * Configuration Index
 *
 * WHY THIS EXISTS:
 * Provides a single entry point for all configuration modules.
 * Makes it easy to import all configs at once in the AppModule.
 */

export { default as appConfig } from './app.config';
export { default as databaseConfig } from './database.config';
export { default as redisConfig } from './redis.config';
export { default as jwtConfig } from './jwt.config';
export { default as throttleConfig } from './throttle.config';

export { validateEnv as validate, envValidationSchema } from './env.validation';

// Re-export config interfaces for type safety
export type { AppConfig } from './app.config';
export type { DatabaseConfig } from './database.config';
export type { RedisConfig } from './redis.config';
export type { JwtConfig } from './jwt.config';
export type { ThrottleConfig } from './throttle.config';
