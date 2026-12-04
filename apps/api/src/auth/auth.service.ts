import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { LoginInput, LoginResponse } from '@raffle-tracking/shared';
import bcrypt from 'bcrypt';
import { toProfile } from '../profile/profile.mapper.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(input: LoginInput): Promise<LoginResponse> {
    const user = await this.prisma.user.findFirst({
      where: {
        username: { equals: input.username.trim(), mode: 'insensitive' },
      },
    });

    if (!user?.passwordHash || !user.isActive) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const accessToken = await this.jwtService.signAsync({ sub: user.id });

    return {
      accessToken,
      user: toProfile(user),
    };
  }
}
