/**
 * Transform Response Interceptor
 *
 * WHY THIS EXISTS:
 * Automatically wraps all successful responses in a standardized format.
 * This ensures consistency across all API endpoints without requiring
 * manual response formatting in each controller.
 *
 * BEST PRACTICE:
 * - Apply globally for consistent responses
 * - Include metadata like timestamp and requestId
 * - Don't transform streaming or file responses
 */

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response } from 'express';
import { BaseResponse } from '../interfaces/base-response.interface';

// Extend Express Request to include requestId
interface RequestWithId extends Request {
  requestId?: string;
}

@Injectable()
export class TransformResponseInterceptor<T> implements NestInterceptor<
  T,
  BaseResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<BaseResponse<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<RequestWithId>();
    const response = ctx.getResponse<Response>();

    return next.handle().pipe(
      map((data: T) => ({
        success: true,
        statusCode: response.statusCode,
        message: 'Success',
        data,
        timestamp: new Date().toISOString(),
        requestId: request.requestId || 'unknown',
        path: request.url,
      })),
    );
  }
}
