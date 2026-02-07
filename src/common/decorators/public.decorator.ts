/**
 * Public Decorator
 *
 * WHY THIS EXISTS:
 * Marks routes as public, bypassing authentication guards.
 * Useful for endpoints like login, register, or public API endpoints.
 *
 * BEST PRACTICE:
 * - Use SetMetadata for simple boolean flags
 * - Export the metadata key for use in guards
 * - Apply at controller or method level
 *
 * @example
 * @Public()
 * @Post('login')
 * login(@Body() dto: LoginDto) {
 *   return this.authService.login(dto);
 * }
 */

import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
