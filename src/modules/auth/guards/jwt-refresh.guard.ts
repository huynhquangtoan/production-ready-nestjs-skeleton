/**
 * JWT Refresh Guard
 *
 * WHY THIS EXISTS:
 * Protects the token refresh endpoint by validating refresh tokens.
 */

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {}
