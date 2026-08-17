import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import {
  createUser,
  findUserByEmail,
  findUserById,
  findUserByUsername,
  UserRole
} from '../repositories/user.repository.js';

import {
  AuthenticatedUser,
  JwtPayload
} from '../types/auth.types.js';

export interface LoginResult {
  user: AuthenticatedUser;
  token: string;
}

export async function registerUser(
  username: string,
  email: string,
  password: string,
  role: UserRole = 'USER'
): Promise<AuthenticatedUser> {

  const existingUsername =
    await findUserByUsername(username);

  if (existingUsername) {
    throw new Error('USERNAME_EXISTS');
  }

  const existingEmail =
    await findUserByEmail(email);

  if (existingEmail) {
    throw new Error('EMAIL_EXISTS');
  }

  const passwordHash =
    await bcrypt.hash(password, 12);

  const user = await createUser(
    username,
    email,
    passwordHash,
    role
  );

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role
  };
}

export async function loginUser(
  username: string,
  password: string
): Promise<LoginResult> {

  const user =
    await findUserByUsername(username);

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  if (!user.is_active) {
    throw new Error('ACCOUNT_DISABLED');
  }

  const passwordValid =
    await bcrypt.compare(
      password,
      user.password_hash
    );

  if (!passwordValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const secret =
    process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      'JWT_SECRET_NOT_CONFIGURED'
    );
  }

  const payload: JwtPayload = {
    sub: user.id,
    username: user.username,
    role: user.role
  };

  const token =
    jwt.sign(
      payload,
      secret,
      {
        expiresIn:
          process.env.JWT_EXPIRES_IN || '15m'
      } as jwt.SignOptions
    );

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    },
    token
  };
}

export async function getUserFromId(
  id: number
): Promise<AuthenticatedUser | null> {

  const user =
    await findUserById(id);

  if (!user || !user.is_active) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role
  };
}