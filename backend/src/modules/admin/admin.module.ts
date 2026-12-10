import { Module } from '@nestjs/common';
import { FreeServicesModule } from '../free-services/free-services.module.js';
import { LeavesModule } from '../leaves/leaves.module.js';
import { AdminServicesController } from './admin-services.controller.js';
import { AdminServicesService } from './admin-services.service.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  imports: [LeavesModule, FreeServicesModule],
  controllers: [AdminController, AdminServicesController],
  providers: [AdminService, AdminServicesService],
})
export class AdminModule {}
