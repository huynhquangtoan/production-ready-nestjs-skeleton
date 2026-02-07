/**
 * Application Configuration
 *
 * WHY THIS EXISTS:
 * Centralizes all application-related configuration in one place.
 * Using registerAs() creates a namespace for the config, preventing
 * key collisions and making it easy to inject specific config sections.
 *
 * BEST PRACTICE:
 * - Always use typed configuration
 * - Provide sensible defaults for development
 * - Never hardcode production values
 */

import { registerAs } from '@nestjs/config';

export interface AppConfig {
  nodeEnv: string;
  name: string;
  port: number;
  host: string;
  apiPrefix: string;
  apiVersion: string;
  isProduction: boolean;
  isDevelopment: boolean;
}

export default registerAs(
  'app',
  (): AppConfig => ({
    nodeEnv: process.env['NODE_ENV'] || 'development',
    name: process.env['APP_NAME'] || 'production-ready-nestjs-skeleton',
    port: parseInt(process.env['APP_PORT'] || '3000', 10),
    host: process.env['APP_HOST'] || '0.0.0.0',
    apiPrefix: process.env['API_PREFIX'] || 'api',
    apiVersion: process.env['API_VERSION'] || 'v1',
    isProduction: process.env['NODE_ENV'] === 'production',
    isDevelopment: process.env['NODE_ENV'] === 'development',
  }),
);
