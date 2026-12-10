import { Module } from '@nestjs/common';
import { FreeServicesController } from './free-services.controller.js';
import { FreeServicesRepository } from './free-services.repository.js';
import { FreeServicesService } from './free-services.service.js';

@Module({
  controllers: [FreeServicesController],
  providers: [FreeServicesService, FreeServicesRepository],
  exports: [FreeServicesRepository],
})
export class FreeServicesModule {}
