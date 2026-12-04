import type { UserRole } from '../schemas/profile.js';

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  identify: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
