/**
 * Current User Decorator
 *
 * WHY THIS EXISTS:
 * Provides a clean way to access the authenticated user in controllers.
 * Extracts user from request object populated by JWT strategy.
 *
 * BEST PRACTICE:
 * - Use parameter decorators for clean controller signatures
 * - Type the return value properly
 * - Handle missing user gracefully
 *
 * @example
 * @Get('profile')
 * getProfile(@CurrentUser() user: UserPayload) {
 *   return user;
 * }
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface UserPayload {
  sub: string;
  email: string;
  role: string;
}

// Extend Express Request to include user
interface RequestWithUser extends Request {
  user?: UserPayload;
}

export const CurrentUser = createParamDecorator(
  (data: keyof UserPayload | undefined, ctx: ExecutionContext): unknown => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    // If a specific property is requested, return just that
    if (data && user) {
      return user[data];
    }

    return user;
  },
);
