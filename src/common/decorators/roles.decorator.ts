/**
 * Roles Decorator
 *
 * WHY THIS EXISTS:
 * Enables role-based access control (RBAC) on routes.
 * Works with RolesGuard to restrict access based on user roles.
 *
 * BEST PRACTICE:
 * - Define roles as constants or enums
 * - Support multiple roles per route
 * - Combine with authentication guard
 *
 * @example
 * @Roles('ADMIN', 'SUPER_ADMIN')
 * @Get('admin-only')
 * adminEndpoint() {
 *   return { message: 'Admin access granted' };
 * }
 */

import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
