import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  loginSchema,
  type LoginInput,
  type LoginResponse,
} from '@raffle-tracking/shared';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(
    @Body({ schema: loginSchema }) input: LoginInput,
  ): Promise<LoginResponse> {
    return this.authService.login(input);
  }
}
