import { createHmac } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.js';

/**
 * Turns the browser's random device id into a salted hash.
 * We store only the hash: it limits posts and votes per device, but it cannot identify anyone.
 */
@Injectable()
export class VoterService {
  private readonly salt: string;

  constructor(config: ConfigService<Env, true>) {
    this.salt = config.get('VOTER_SALT', { infer: true });
  }

  hash(voterId: string): string {
    return createHmac('sha256', this.salt).update(voterId).digest('hex');
  }
}
