import type { Profile } from './profile.js';

export interface LoginResponse {
  accessToken: string;
  user: Profile;
}
