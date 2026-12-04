import type { Profile, UpdateProfileInput } from '@raffle-tracking/shared';
import { api } from '@/lib/api';

export async function getProfile(): Promise<Profile> {
  const { data } = await api.get<Profile>('/profile');
  return data;
}

export async function updateProfile(input: UpdateProfileInput): Promise<Profile> {
  const { data } = await api.patch<Profile>('/profile', input);
  return data;
}
