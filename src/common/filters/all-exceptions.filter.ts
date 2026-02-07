/**
 * Global All Exceptions Filter
 *
 * WHY THIS EXISTS:
 * Catches ALL exceptions (not just HttpExceptions) to prevent
 * unhandled errors from crashing the application or leaking
 * sensitive information to clients.
 *
 * BEST PRACTICE:
 * - Catch all unhandled exceptions
 * - Log full error details for debugging
 * - Return generic message in production
 * - Include stack trace in development only
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorResponse } from '../interfaces/base-response.interface';

// Extend Express Request to include requestId
interface RequestWithId extends Request {
  requestId?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();

    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    const isProduction = process.env['NODE_ENV'] === 'production';

    // Extract error message safely
    let message = 'Internal server error';
    let stack: string | undefined;

    if (exception instanceof Error) {
      message = isProduction ? 'Internal server error' : exception.message;
      stack = exception.stack;
    }

    const errorResponse: ErrorResponse = {
      success: false,
      statusCode: status,
      message,
      error: 'Internal Server Error',
      details: isProduction ? undefined : { stack },
      timestamp: new Date().toISOString(),
      requestId: request.requestId || 'unknown',
      path: request.url,
    };

    // Always log full error details
    this.logger.error(
      `[${errorResponse.requestId}] ${request.method} ${request.url} - Unhandled Exception`,
      stack,
    );

    response.status(status).json(errorResponse);
  }
}
