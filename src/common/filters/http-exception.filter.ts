/**
 * Global HTTP Exception Filter
 *
 * WHY THIS EXISTS:
 * Centralizes exception handling to ensure consistent error responses.
 * Catches all HTTP exceptions and transforms them into a standardized
 * error response format with proper logging.
 *
 * BEST PRACTICE:
 * - Log all errors for debugging
 * - Never expose internal error details in production
 * - Include request ID for tracing
 * - Return consistent error structure
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorResponse } from '../interfaces/base-response.interface';

// Extend Express Request to include requestId
interface RequestWithId extends Request {
  requestId?: string;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // Extract error message and details
    let message = exception.message;
    let details: Record<string, unknown> | undefined;

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const responseObj = exceptionResponse as Record<string, unknown>;
      if (typeof responseObj['message'] === 'string') {
        message = responseObj['message'];
      } else if (Array.isArray(responseObj['message'])) {
        // Validation errors come as array
        message = 'Validation failed';
        details = { errors: responseObj['message'] };
      }
      if (responseObj['error']) {
        details = { ...details, error: responseObj['error'] };
      }
    }

    const errorResponse: ErrorResponse = {
      success: false,
      statusCode: status,
      message,
      error: HttpStatus[status] || 'Error',
      details,
      timestamp: new Date().toISOString(),
      requestId: request.requestId || 'unknown',
      path: request.url,
    };

    // Log error with appropriate level
    if (status >= 500) {
      this.logger.error(
        `[${errorResponse.requestId}] ${request.method} ${request.url} - ${status} - ${message}`,
        exception.stack,
      );
    } else {
      this.logger.warn(
        `[${errorResponse.requestId}] ${request.method} ${request.url} - ${status} - ${message}`,
      );
    }

    response.status(status).json(errorResponse);
  }
}
