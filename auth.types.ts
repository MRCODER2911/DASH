import {
  UserRole
} from '../repositories/user.repository.js';

export interface JwtPayload {
  sub: number;
  username: string;
  role: UserRole;
}

export interface AuthenticatedUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
}