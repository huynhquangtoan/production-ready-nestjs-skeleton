/**
 * JWT Auth Guard
 *
 * WHY THIS EXISTS:
 * Protects routes by requiring valid JWT authentication.
 * Integrates with @Public() decorator to allow bypassing for public routes.
 *
 * BEST PRACTICE:
 * - Use as global guard with @Public() for exceptions
 * - Handle authentication errors gracefully
 * - Return meaningful error messages
 */

import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }

  handleRequest<TUser>(
    err: Error | null,
    user: TUser | false,
    info: { message?: string } | undefined,
  ): TUser {
    if (err || !user) {
      throw (
        err ||
        new UnauthorizedException(info?.message || 'Authentication required')
      );
    }
    return user;
  }
}
