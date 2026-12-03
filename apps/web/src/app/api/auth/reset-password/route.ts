import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';

const schema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  newPassword: z.string().min(6).max(100),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Provide a valid email, 6-digit OTP, and password (min 6 chars).' },
        { status: 400 }
      );
    }

    const user = await db.findUserByEmail(parsed.data.email);
    if (!user || !user.otpHash || !user.otpExpiresAt) {
      return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 400 });
    }

    if (new Date(user.otpExpiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: 'OTP has expired. Please request a new one.' }, { status: 400 });
    }

    const valid = await bcrypt.compare(parsed.data.otp, user.otpHash);
    if (!valid) {
      return NextResponse.json({ error: 'Incorrect OTP.' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await db.updateUser(user.id, {
      passwordHash,
      otpHash: null,
      otpExpiresAt: null,
    });

    return NextResponse.json({ ok: true, message: 'Password reset successful. You can now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ error: 'Failed to reset password.' }, { status: 500 });
  }
}
