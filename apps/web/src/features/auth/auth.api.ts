import type { LoginInput, LoginResponse } from '@raffle-tracking/shared';
import { api } from '@/lib/api';

export async function login(input: LoginInput): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', input);
  return data;
}
