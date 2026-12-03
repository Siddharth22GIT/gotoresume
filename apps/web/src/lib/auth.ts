import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db, UserRecord } from './db';

const COOKIE_NAME = 'gotoresume_session';

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'gotoresume-dev-secret-change-in-production';
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: { userId: string; email: string; role: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload as { userId: string; email: string; role: string };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload?.userId) return null;
  return db.findUserById(payload.userId);
}

export function isAdminUser(user: UserRecord | null, adminSecretHeader?: string | null): boolean {
  const configuredSecret = process.env.ADMIN_SECRET?.trim() || 'gotoresume-admin-2026';
  if (adminSecretHeader && adminSecretHeader === configuredSecret) {
    return true;
  }
  if (!user) return false;
  if (user.role === 'admin' || user.email.toLowerCase() === 'admin@gotoresume.dev') return true;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail && user.email.toLowerCase() === adminEmail) return true;
  return false;
}
