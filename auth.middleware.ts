import {
  NextFunction,
  Request,
  Response
} from 'express';

import jwt from 'jsonwebtoken';

import {
  JwtPayload
} from '../types/auth.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {

  try {

    const token =
      req.cookies?.security_pulse_token;

    if (!token) {

      res.status(401).json({
        success: false,
        message: 'Authentication required'
      });

      return;
    }

    const secret =
      process.env.JWT_SECRET;

    if (!secret) {

      res.status(500).json({
        success: false,
        message: 'JWT secret is not configured'
      });

      return;
    }

    const decoded = jwt.verify(
      token,
      secret
    );

    /*
     * jsonwebtoken returns:
     *
     * string | JwtPayload
     *
     * We validate the decoded value manually
     * before assigning it to req.user.
     */

    if (typeof decoded === 'string') {

      res.status(401).json({
        success: false,
        message: 'Invalid authentication token'
      });

      return;
    }

    const userId =
      Number(decoded.sub);

    const username =
      decoded.username;

    const role =
      decoded.role;

    if (
      !Number.isInteger(userId) ||
      typeof username !== 'string' ||
      (role !== 'ADMIN' && role !== 'USER')
    ) {

      res.status(401).json({
        success: false,
        message: 'Invalid authentication token'
      });

      return;
    }

    req.user = {
      sub: userId,
      username,
      role
    };

    next();

  } catch (error) {

    console.error(
      'JWT authentication error:',
      error
    );

    res.status(401).json({
      success: false,
      message:
        'Invalid or expired authentication token'
    });
  }
}