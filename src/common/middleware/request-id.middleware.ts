/**
 * Request ID Middleware
 *
 * WHY THIS EXISTS:
 * Assigns a unique identifier to each request for tracing and debugging.
 * This ID is used in logs, responses, and can be passed to downstream services.
 *
 * BEST PRACTICE:
 * - Generate UUID for each request
 * - Attach to request object for access throughout the request lifecycle
 * - Include in all log messages and responses
 * - Accept existing ID from headers (for distributed tracing)
 */

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request to include requestId
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    // Check for existing request ID in headers (for distributed tracing)
    const existingId =
      req.headers['x-request-id'] || req.headers['x-correlation-id'];

    // Use existing ID or generate a new one
    const requestId = Array.isArray(existingId)
      ? existingId[0]
      : existingId || uuidv4();

    // Attach to request object
    req.requestId = requestId;

    // Set response header for client tracing
    if (requestId) {
      res.setHeader('X-Request-ID', requestId);
    }

    next();
  }
}
