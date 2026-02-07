/**
 * Prisma Service
 *
 * WHY THIS EXISTS:
 * Wraps the PrismaClient to integrate with NestJS lifecycle hooks.
 * Handles connection management, graceful shutdown, and provides
 * a centralized point for database access across the application.
 *
 * BEST PRACTICE:
 * - Implement OnModuleInit to ensure connection is ready
 * - Implement OnModuleDestroy for graceful shutdown
 * - Enable query logging in development for debugging
 * - Use enableShutdownHooks for proper cleanup
 *
 * NOTE: Prisma 7+ requires a driver adapter for the client engine
 */

import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from './generated/prisma';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: Pool;

  constructor(private readonly configService: ConfigService) {
    const isDevelopment =
      configService.get<string>('NODE_ENV') === 'development';

    // Create a pg Pool for the driver adapter
    const connectionString = configService.get<string>('DATABASE_URL');
    const pool = new Pool({ connectionString });

    // Create the Prisma adapter
    const adapter = new PrismaPg(pool);

    super({
      adapter,
      log: isDevelopment
        ? ['query', 'info', 'warn', 'error']
        : ['warn', 'error'],
    });

    this.pool = pool;
  }

  /**
   * Connect to the database when the module initializes
   */
  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.logger.log('Successfully connected to database');
    } catch (error) {
      this.logger.error('Failed to connect to database', error);
      throw error;
    }
  }

  /**
   * Disconnect from the database when the module is destroyed
   * This ensures clean shutdown and prevents connection leaks
   */
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Disconnected from database');
  }

  /**
   * Clean the database (useful for testing)
   * WARNING: This deletes all data - use only in test environment
   */
  async cleanDatabase(): Promise<void> {
    if (this.configService.get<string>('NODE_ENV') === 'production') {
      throw new Error('Cannot clean database in production');
    }

    // Delete in order to respect foreign key constraints
    await this.refreshToken.deleteMany();
    await this.user.deleteMany();
  }
}
