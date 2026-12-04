import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Profile, UpdateProfileInput } from '@raffle-tracking/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { toProfile } from './profile.mapper.js';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Profile> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException('El usuario no existe');
    }

    return toProfile(user);
  }

  async update(id: string, input: UpdateProfileInput): Promise<Profile> {
    await this.findById(id);
    await this.ensureUnique(id, input);

    const user = await this.prisma.user.update({
      where: { id },
      data: input,
    });

    return toProfile(user);
  }

  private async ensureUnique(
    id: string,
    input: UpdateProfileInput,
  ): Promise<void> {
    if (input.username) {
      const usernameInUse = await this.prisma.user.findFirst({
        where: {
          username: { equals: input.username, mode: 'insensitive' },
          NOT: { id },
        },
        select: { id: true },
      });

      if (usernameInUse) {
        throw new ConflictException('El nombre de usuario ya está en uso');
      }
    }

    if (input.identify) {
      const identifyInUse = await this.prisma.user.findUnique({
        where: { identify: input.identify },
        select: { id: true },
      });

      if (identifyInUse && identifyInUse.id !== id) {
        throw new ConflictException('La cédula ya está registrada');
      }
    }
  }
}
