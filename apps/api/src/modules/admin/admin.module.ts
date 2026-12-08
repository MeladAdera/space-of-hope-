import { Module } from '@nestjs/common';
import { LeavesModule } from '../leaves/leaves.module.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  imports: [LeavesModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
