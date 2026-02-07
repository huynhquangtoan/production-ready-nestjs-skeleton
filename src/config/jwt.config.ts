/**
 * JWT Configuration
 *
 * WHY THIS EXISTS:
 * Centralizes all JWT-related settings. Separation of access and refresh
 * token configuration allows for different security policies.
 *
 * BEST PRACTICE:
 * - Use strong, random secrets (256+ bits)
 * - Keep access tokens short-lived (15m-1h)
 * - Use longer expiry for refresh tokens
 * - Rotate secrets periodically in production
 */

import { registerAs } from '@nestjs/config';

export interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
}

export default registerAs(
  'jwt',
  (): JwtConfig => ({
    secret:
      process.env['JWT_SECRET'] ||
      'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env['JWT_EXPIRES_IN'] || '1d',
    refreshSecret:
      process.env['JWT_REFRESH_SECRET'] ||
      'your-super-secret-refresh-key-change-in-production',
    refreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] || '7d',
  }),
);
