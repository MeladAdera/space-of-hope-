import { createHash, timingSafeEqual } from 'node:crypto';
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import type { Env } from '../../config/env.js';

const sha256 = (value: string) => createHash('sha256').update(value).digest();

/** Allows the request only with "Authorization: Bearer <ADMIN_TOKEN>". */
@Injectable()
export class AdminTokenGuard implements CanActivate {
  private readonly expected: Buffer;

  constructor(config: ConfigService<Env, true>) {
    this.expected = sha256(config.get('ADMIN_TOKEN', { infer: true }));
  }

  canActivate(context: ExecutionContext): boolean {
    const header =
      context.switchToHttp().getRequest<Request>().headers.authorization ?? '';
    const [scheme, token] = header.split(' ');
    // Hash both sides first: equal lengths, and a constant-time compare.
    if (
      scheme !== 'Bearer' ||
      !token ||
      !timingSafeEqual(sha256(token), this.expected)
    ) {
      throw new UnauthorizedException();
    }
    return true;
  }
}
