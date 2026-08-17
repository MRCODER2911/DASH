import { Request, Response } from 'express';

import {
  getUserFromId,
  loginUser,
  registerUser
} from '../services/auth.service.js';

function setAuthCookie(
  res: Response,
  token: string
): void {

  res.cookie(
    'security_pulse_token',
    token,
    {
      httpOnly: true,

      secure:
        process.env.NODE_ENV ===
        'production',

      sameSite: 'lax',

      maxAge:
        15 * 60 * 1000,

      path: '/'
    }
  );
}

export async function register(
  req: Request,
  res: Response
): Promise<void> {

  try {

    const {
      username,
      email,
      password,
      role
    } = req.body;

    if (
      !username ||
      !email ||
      !password
    ) {

      res.status(400).json({
        success: false,
        message:
          'Username, email and password are required'
      });

      return;
    }

    if (password.length < 8) {

      res.status(400).json({
        success: false,
        message:
          'Password must contain at least 8 characters'
      });

      return;
    }

    const user =
      await registerUser(
        username.trim(),
        email.trim().toLowerCase(),
        password,
        role === 'ADMIN'
          ? 'ADMIN'
          : 'USER'
      );

    res.status(201).json({
      success: true,
      message:
        'User created successfully',
      user
    });

  } catch (error) {

    if (error instanceof Error) {

      if (
        error.message ===
        'USERNAME_EXISTS'
      ) {

        res.status(409).json({
          success: false,
          message:
            'Username already exists'
        });

        return;
      }

      if (
        error.message ===
        'EMAIL_EXISTS'
      ) {

        res.status(409).json({
          success: false,
          message:
            'Email already exists'
        });

        return;
      }
    }

    console.error(
      'Registration error:',
      error
    );

    res.status(500).json({
      success: false,
      message:
        'Unable to create user'
    });
  }
}

export async function login(
  req: Request,
  res: Response
): Promise<void> {

  try {

    const {
      username,
      password
    } = req.body;

    if (
      !username ||
      !password
    ) {

      res.status(400).json({
        success: false,
        message:
          'Username and password are required'
      });

      return;
    }

    const result =
      await loginUser(
        username.trim(),
        password
      );

    setAuthCookie(
      res,
      result.token
    );

    res.status(200).json({
      success: true,
      message:
        'Login successful',
      user: result.user
    });

  } catch (error) {

    if (error instanceof Error) {

      if (
        error.message ===
        'INVALID_CREDENTIALS'
      ) {

        res.status(401).json({
          success: false,
          message:
            'Invalid username or password'
        });

        return;
      }

      if (
        error.message ===
        'ACCOUNT_DISABLED'
      ) {

        res.status(403).json({
          success: false,
          message:
            'Account is disabled'
        });

        return;
      }
    }

    console.error(
      'Login error:',
      error
    );

    res.status(500).json({
      success: false,
      message:
        'Authentication failed'
    });
  }
}

export async function me(
  req: Request,
  res: Response
): Promise<void> {

  try {

    if (!req.user) {

      res.status(401).json({
        success: false,
        message:
          'Authentication required'
      });

      return;
    }

    const user =
      await getUserFromId(
        req.user.sub
      );

    if (!user) {

      res.status(401).json({
        success: false,
        message:
          'User account is no longer active'
      });

      return;
    }

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {

    console.error(
      'Current user error:',
      error
    );

    res.status(500).json({
      success: false,
      message:
        'Unable to retrieve user'
    });
  }
}

export function logout(
  _req: Request,
  res: Response
): void {

  res.clearCookie(
    'security_pulse_token',
    {
      httpOnly: true,
      secure:
        process.env.NODE_ENV ===
        'production',
      sameSite: 'lax',
      path: '/'
    }
  );

  res.status(200).json({
    success: true,
    message:
      'Logout successful'
  });
}