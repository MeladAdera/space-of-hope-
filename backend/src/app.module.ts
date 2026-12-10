import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottleGuard } from './common/throttle/throttle.js';
import { VoterModule } from './common/voter/voter.module.js';
import { validateEnv } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { CitiesModule } from './modules/cities/cities.module.js';
import { FreeServicesModule } from './modules/free-services/free-services.module.js';
import { LeavesModule } from './modules/leaves/leaves.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
    DatabaseModule,
    VoterModule,
    CitiesModule,
    LeavesModule,
    FreeServicesModule,
    AdminModule,
  ],
  // 120 requests a minute per IP on every route; some routes set a stricter one with @Throttle.
  providers: [{ provide: APP_GUARD, useClass: ThrottleGuard }],
})
export class AppModule {}
