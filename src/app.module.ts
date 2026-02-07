/**
 * Root Application Module
 *
 * WHY THIS EXISTS:
 * Central module that imports and configures all application modules.
 * Sets up global configuration, middleware, and module dependencies.
 *
 * BEST PRACTICE:
 * - Import ConfigModule first for environment variables
 * - Use forRoot/forRootAsync for configurable modules
 * - Apply middleware in configure method
 * - Keep this module clean - delegate to feature modules
 */

import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

// Configuration
import {
  appConfig,
  databaseConfig,
  redisConfig,
  jwtConfig,
  throttleConfig,
  validate,
} from './config';

// Database
import { DatabaseModule } from './database/database.module';

// Common
import { RequestIdMiddleware, RolesGuard } from './common';

// Feature modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    // Configuration module - load environment variables and validate
    ConfigModule.forRoot({
      isGlobal: true, // Make config available everywhere
      cache: true, // Cache config for performance
      load: [appConfig, databaseConfig, redisConfig, jwtConfig, throttleConfig],
      validate, // Validate environment variables on startup
      envFilePath: ['.env.local', '.env'], // Load .env.local first if exists
    }),

    // Rate limiting - protect against abuse
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),

    // Database module
    DatabaseModule,

    // Feature modules
    AuthModule,
    UsersModule,
    HealthModule,
  ],
  providers: [
    // Global rate limiting guard
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // Global roles guard (applied after JWT auth guard)
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule implements NestModule {
  /**
   * Configure middleware
   * Middleware is applied in order for all routes
   */
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestIdMiddleware) // Add request ID to all requests
      .forRoutes('*');
  }
}
