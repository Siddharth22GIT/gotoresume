import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db, toPublicUser } from '@/lib/db';
import { setSessionCookie, signSessionToken } from '@/lib/auth';

const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid name, email, and password (min 6 chars).' },
        { status: 400 }
      );
    }

    const existing = await db.findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const role = adminEmail && parsed.data.email.toLowerCase() === adminEmail ? 'admin' : 'user';

    const user = await db.createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role,
    });

    const token = await signSessionToken({ userId: user.id, email: user.email, role: user.role });
    await setSessionCookie(token);

    return NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
  } catch (err) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 });
  }
}
