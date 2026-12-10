import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

/**
 * A small per-IP rate limit, kept in memory.
 * It replaces @nestjs/throttler, which is CommonJS and cannot load the ESM-only Nest 12 on Vercel.
 * On Vercel each function copy counts on its own, so this is a soft limit; the daily leaf limit lives in the database.
 */
type Limit = { limit: number; ttl: number };

const THROTTLE_KEY = 'throttle';
const DEFAULT_LIMIT: Limit = { limit: 120, ttl: 60_000 };

/** A stricter limit for one route or controller: `limit` requests per `ttl` milliseconds. */
export const Throttle = (limit: number, ttl: number) =>
  SetMetadata(THROTTLE_KEY, { limit, ttl } satisfies Limit);

@Injectable()
export class ThrottleGuard implements CanActivate {
  /** key → when the window ends and how many requests it has seen. */
  private readonly hits = new Map<string, { resetAt: number; count: number }>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const { limit, ttl } =
      this.reflector.getAllAndOverride<Limit | undefined>(THROTTLE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? DEFAULT_LIMIT;

    const request = context.switchToHttp().getRequest<Request>();
    const key = `${request.ip ?? 'unknown'}:${context.getClass().name}.${context.getHandler().name}`;
    const now = Date.now();
    this.sweep(now);

    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      this.hits.set(key, { resetAt: now + ttl, count: 1 });
      return true;
    }
    entry.count += 1;
    if (entry.count > limit) {
      throw new HttpException(
        'Too many requests. Try again in a minute.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }

  /** Drops finished windows now and then, so the map does not grow forever. */
  private sweep(now: number) {
    if (this.hits.size < 5_000) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }
}
