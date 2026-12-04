import { Body, Controller, Get, Patch, UseInterceptors } from '@nestjs/common';
import {
  updateProfileSchema,
  type Profile,
  type UpdateProfileInput,
} from '@raffle-tracking/shared';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { CurrentUserInterceptor } from '../auth/current-user.interceptor.js';
import type { User } from '../generated/prisma/client.js';
import { ProfileService } from './profile.service.js';

@Controller('profile')
@UseInterceptors(CurrentUserInterceptor)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  getProfile(@CurrentUser() user: User): Promise<Profile> {
    return this.profileService.findById(user.id);
  }

  @Patch()
  updateProfile(
    @CurrentUser() user: User,
    @Body({ schema: updateProfileSchema }) input: UpdateProfileInput,
  ): Promise<Profile> {
    return this.profileService.update(user.id, input);
  }
}
