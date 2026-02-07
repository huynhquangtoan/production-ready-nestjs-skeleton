/**
 * Health Module
 *
 * WHY THIS EXISTS:
 * Provides health check endpoints using @nestjs/terminus.
 * Essential for production deployments with load balancers and orchestrators.
 */

import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [TerminusModule, DatabaseModule],
  controllers: [HealthController],
})
export class HealthModule {}
