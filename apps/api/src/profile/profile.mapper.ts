import type { Profile } from '@raffle-tracking/shared';
import type { User } from '../generated/prisma/client.js';

export function toProfile(user: User): Profile {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username ?? '',
    identify: user.identify,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
