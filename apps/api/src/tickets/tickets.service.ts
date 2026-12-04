import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  GeneratedTicketNumbers,
  GenerateTicketNumbersInput,
} from '@raffle-tracking/shared';
import { PrismaService } from '../prisma/prisma.service.js';

const TICKET_NUMBER_START = 100;
const TICKET_NUMBER_PREFIX = 'MED-';
const TICKET_NUMBER_DIGITS = 6;

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async generateNumbers({
    raffleId,
    quantity,
  }: GenerateTicketNumbersInput): Promise<GeneratedTicketNumbers> {
    const raffle = await this.prisma.raffle.findUnique({
      where: { id: raffleId },
      select: { id: true, status: true },
    });

    if (!raffle) {
      throw new NotFoundException('La rifa no existe');
    }

    if (raffle.status !== 'ACTIVE') {
      throw new BadRequestException('La rifa no está activa');
    }

    // El upsert incrementa la secuencia en una sola operación atómica.
    const sequence = await this.prisma.ticketSequence.upsert({
      where: { raffleId },
      create: { raffleId, nextNumber: TICKET_NUMBER_START + quantity },
      update: { nextNumber: { increment: quantity } },
    });

    const firstNumber = sequence.nextNumber - quantity;

    return {
      numbers: Array.from({ length: quantity }, (_, index) =>
        this.formatNumber(firstNumber + index),
      ),
    };
  }

  private formatNumber(value: number): string {
    return `${TICKET_NUMBER_PREFIX}${String(value).padStart(TICKET_NUMBER_DIGITS, '0')}`;
  }
}
