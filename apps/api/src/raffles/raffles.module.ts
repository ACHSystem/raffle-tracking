import { Module } from '@nestjs/common';
import { RafflesController } from './raffles.controller.js';
import { RafflesService } from './raffles.service.js';

@Module({
  controllers: [RafflesController],
  providers: [RafflesService],
})
export class RafflesModule {}
