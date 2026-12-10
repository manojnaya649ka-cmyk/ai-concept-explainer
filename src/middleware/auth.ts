import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateUser } from '../db/users.ts';
import type { DbUser } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUser;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Please sign in with Google to continue.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Please sign in with Google to continue.' });
    return;
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    const email =
      typeof decodedToken.email === 'string' && decodedToken.email.trim()
        ? decodedToken.email.trim()
        : `${decodedToken.uid}@users.conceptly.local`;
    const displayName =
      typeof decodedToken.name === 'string' && decodedToken.name.trim()
        ? decodedToken.name.trim()
        : null;

    req.dbUser = await getOrCreateUser(decodedToken.uid, email, displayName);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token or syncing user:', error);
    const message =
      error instanceof Error &&
      error.message.includes('Unable to verify your student account')
        ? error.message
        : null;
    if (message) {
      res.status(500).json({ error: message });
      return;
    }
    res.status(401).json({
      error: 'Your sign-in session expired or is invalid. Please sign in again.',
    });
  }
};
