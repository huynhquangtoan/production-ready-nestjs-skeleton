/**
 * Roles Guard
 *
 * WHY THIS EXISTS:
 * Implements role-based access control (RBAC) for routes.
 * Works with @Roles() decorator to restrict access based on user roles.
 *
 * BEST PRACTICE:
 * - Check roles after authentication
 * - Return false (403 Forbidden) for unauthorized access
 * - Support multiple roles per route
 * - Handle missing roles metadata gracefully
 */

import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserPayload } from '../decorators/current-user.decorator';

interface RequestWithUser extends Request {
  user?: UserPayload;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Get required roles from metadata
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no roles are required, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Get user from request (set by JWT strategy)
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    // If no user, deny access
    if (!user) {
      return false;
    }

    // Check if user has any of the required roles
    return requiredRoles.includes(user.role);
  }
}
