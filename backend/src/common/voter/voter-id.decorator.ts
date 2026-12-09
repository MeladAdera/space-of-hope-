import {
  BadRequestException,
  createParamDecorator,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';
import { isUUID } from 'class-validator';

export const VOTER_ID_HEADER = 'x-voter-id';

function readVoterId(ctx: ExecutionContext): string | undefined {
  const request = ctx.switchToHttp().getRequest<Request>();
  const value = request.headers[VOTER_ID_HEADER];
  return typeof value === 'string' && isUUID(value) ? value : undefined;
}

/** The anonymous device id (a UUID the browser keeps). Rejects the request if it is missing. */
export const VoterId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string => {
    const voterId = readVoterId(ctx);
    if (!voterId)
      throw new BadRequestException(
        `Missing or invalid ${VOTER_ID_HEADER} header`,
      );
    return voterId;
  },
);

/** Same as VoterId, but optional: undefined when the header is missing. */
export const OptionalVoterId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string | undefined => readVoterId(ctx),
);
