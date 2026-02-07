/**
 * Throttle/Rate Limiting Configuration
 *
 * WHY THIS EXISTS:
 * Rate limiting protects your API from abuse and DoS attacks.
 * Configurable limits allow different policies per environment.
 *
 * BEST PRACTICE:
 * - Use stricter limits in production
 * - Consider different limits for authenticated vs anonymous users
 * - Monitor and adjust based on legitimate usage patterns
 */

import { registerAs } from '@nestjs/config';

export interface ThrottleConfig {
  ttl: number;
  limit: number;
}

export default registerAs(
  'throttle',
  (): ThrottleConfig => ({
    ttl: parseInt(process.env['THROTTLE_TTL'] || '60', 10),
    limit: parseInt(process.env['THROTTLE_LIMIT'] || '100', 10),
  }),
);
