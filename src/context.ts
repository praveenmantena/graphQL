import { Request } from 'express';
import jwt from 'jsonwebtoken';
import DataLoader from 'dataloader';
import { User, Context } from './types';
import { UserAPI } from './datasources/UserAPI';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_dev_secret';

interface JwtPayload {
  userId: string;
}

function createUserLoader(): DataLoader<string, User | null> {
  return new DataLoader<string, User | null>(async (ids: readonly string[]) => {
    // Batch-fetch users by ids
    return ids.map((id) => UserAPI.findById(id) ?? null);
  });
}

export async function createContext({
  req,
}: {
  req: Request;
}): Promise<Context> {
  const userLoader = createUserLoader();
  let currentUser: User | null = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
      currentUser = UserAPI.findById(payload.userId) ?? null;
    } catch {
      // Invalid or expired token — currentUser stays null
    }
  }

  return { currentUser, userLoader };
}

export function signToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}
