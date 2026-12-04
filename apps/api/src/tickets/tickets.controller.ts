import { Body, Controller, Post, UseInterceptors } from '@nestjs/common';
import {
  generateTicketNumbersSchema,
  type GeneratedTicketNumbers,
  type GenerateTicketNumbersInput,
} from '@raffle-tracking/shared';
import { CurrentUserInterceptor } from '../auth/current-user.interceptor.js';
import { TicketsService } from './tickets.service.js';

@Controller('tickets')
@UseInterceptors(CurrentUserInterceptor)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post('numbers')
  generateNumbers(
    @Body({ schema: generateTicketNumbersSchema })
    input: GenerateTicketNumbersInput,
  ): Promise<GeneratedTicketNumbers> {
    return this.ticketsService.generateNumbers(input);
  }
}
