import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  CreateRaffleInput,
  Raffle,
  UpdateRaffleInput,
} from '@raffle-tracking/shared';
import type { Raffle as PrismaRaffle } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class RafflesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Raffle[]> {
    const raffles = await this.prisma.raffle.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return raffles.map((raffle) => this.toRaffle(raffle));
  }

  async findOne(id: string): Promise<Raffle> {
    const raffle = await this.prisma.raffle.findUnique({ where: { id } });

    if (!raffle) {
      throw new NotFoundException('La rifa no existe');
    }

    return this.toRaffle(raffle);
  }

  async findCurrent(): Promise<Raffle> {
    const raffle = await this.prisma.raffle.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { drawDate: 'asc' },
    });

    if (!raffle) {
      throw new NotFoundException('No hay una rifa activa en este momento');
    }

    return this.toRaffle(raffle);
  }

  async create(input: CreateRaffleInput): Promise<Raffle> {
    const raffle = await this.prisma.raffle.create({
      data: {
        ...input,
        drawDate: this.parseDrawDate(input.drawDate),
      },
    });

    return this.toRaffle(raffle);
  }

  async update(id: string, input: UpdateRaffleInput): Promise<Raffle> {
    await this.ensureExists(id);

    const { drawDate, ...rest } = input;
    const raffle = await this.prisma.raffle.update({
      where: { id },
      data: {
        ...rest,
        ...(drawDate ? { drawDate: this.parseDrawDate(drawDate) } : {}),
      },
    });

    return this.toRaffle(raffle);
  }

  async remove(id: string): Promise<{ success: boolean }> {
    await this.ensureExists(id);
    await this.prisma.raffle.delete({ where: { id } });

    return { success: true };
  }

  private async ensureExists(id: string): Promise<void> {
    const raffle = await this.prisma.raffle.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!raffle) {
      throw new NotFoundException('La rifa no existe');
    }
  }

  private parseDrawDate(value: string): Date {
    // El formulario envía fechas sin hora (YYYY-MM-DD). Las guardamos a mediodía
    // UTC para que el día se mantenga igual en cualquier zona horaria.
    const normalized = value.length === 10 ? `${value}T12:00:00.000Z` : value;
    return new Date(normalized);
  }

  private toRaffle(raffle: PrismaRaffle): Raffle {
    return {
      ...raffle,
      drawDate: raffle.drawDate.toISOString(),
      createdAt: raffle.createdAt.toISOString(),
      updatedAt: raffle.updatedAt.toISOString(),
    };
  }
}
