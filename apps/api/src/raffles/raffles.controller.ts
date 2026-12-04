import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  createRaffleSchema,
  raffleIdSchema,
  updateRaffleSchema,
  type CreateRaffleInput,
  type Raffle,
  type UpdateRaffleInput,
} from '@raffle-tracking/shared';
import { RafflesService } from './raffles.service.js';

@Controller('raffles')
export class RafflesController {
  constructor(private readonly rafflesService: RafflesService) {}

  @Get()
  findAll(): Promise<Raffle[]> {
    return this.rafflesService.findAll();
  }

  @Get('current')
  findCurrent(): Promise<Raffle> {
    return this.rafflesService.findCurrent();
  }

  @Get(':id')
  findOne(
    @Param('id', { schema: raffleIdSchema }) id: string,
  ): Promise<Raffle> {
    return this.rafflesService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createRaffleSchema }) input: CreateRaffleInput,
  ): Promise<Raffle> {
    return this.rafflesService.create(input);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: raffleIdSchema }) id: string,
    @Body({ schema: updateRaffleSchema }) input: UpdateRaffleInput,
  ): Promise<Raffle> {
    return this.rafflesService.update(id, input);
  }

  @Delete(':id')
  @HttpCode(200)
  remove(
    @Param('id', { schema: raffleIdSchema }) id: string,
  ): Promise<{ success: boolean }> {
    return this.rafflesService.remove(id);
  }
}
