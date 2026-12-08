import { Global, Module } from '@nestjs/common';
import { VoterService } from './voter.service.js';

@Global()
@Module({
  providers: [VoterService],
  exports: [VoterService],
})
export class VoterModule {}
