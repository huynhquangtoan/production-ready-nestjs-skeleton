/**
 * Logging Interceptor
 *
 * WHY THIS EXISTS:
 * Provides detailed request/response logging for debugging and monitoring.
 * Logs request details, response time, and any errors that occur.
 *
 * BEST PRACTICE:
 * - Log request start and completion
 * - Include request ID for tracing
 * - Log response time for performance monitoring
 * - Use appropriate log levels
 */

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

// Extend Express Request to include requestId
interface RequestWithId extends Request {
  requestId?: string;
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<RequestWithId>();
    const response = ctx.getResponse<Response>();

    const { method, url, body } = request;
    const requestId = request.requestId || 'unknown';
    const userAgent = request.get('user-agent') || '';
    const ip = request.ip || request.socket.remoteAddress;

    // Log request start
    this.logger.log(
      `[${requestId}] ${method} ${url} - Started | IP: ${ip} | UA: ${userAgent}`,
    );

    // Log request body in development (exclude sensitive fields)
    if (process.env['NODE_ENV'] === 'development' && body) {
      const sanitizedBody = this.sanitizeBody(body as Record<string, unknown>);
      this.logger.debug(
        `[${requestId}] Request Body: ${JSON.stringify(sanitizedBody)}`,
      );
    }

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.logger.log(
            `[${requestId}] ${method} ${url} - ${response.statusCode} - ${duration}ms`,
          );
        },
        error: (error: Error) => {
          const duration = Date.now() - startTime;
          this.logger.error(
            `[${requestId}] ${method} ${url} - Error - ${duration}ms - ${error.message}`,
          );
        },
      }),
    );
  }

  /**
   * Remove sensitive fields from request body for logging
   */
  private sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
    const sensitiveFields = ['password', 'token', 'secret', 'authorization'];
    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '[REDACTED]';
      }
    }

    return sanitized;
  }
}
