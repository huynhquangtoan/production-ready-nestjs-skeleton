/**
 * Database Module
 *
 * WHY THIS EXISTS:
 * Provides a centralized module for database access.
 * By marking PrismaService as global, it can be injected
 * anywhere in the application without re-importing.
 *
 * BEST PRACTICE:
 * - Use @Global() sparingly - only for truly cross-cutting concerns
 * - Database access is a valid use case for global modules
 * - Keep database logic encapsulated in this module
 */

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class DatabaseModule {}
