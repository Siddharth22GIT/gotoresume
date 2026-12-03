import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { sendBrevoOtpEmail } from '@/lib/brevo';

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const user = await db.findUserByEmail(parsed.data.email);
    if (!user) {
      // Avoid user enumeration while still being clear in dev
      return NextResponse.json({
        ok: true,
        message: 'If this email is registered, an OTP has been sent.',
      });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 8);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await db.updateUser(user.id, { otpHash, otpExpiresAt });

    const emailResult = await sendBrevoOtpEmail({
      toEmail: user.email,
      toName: user.name,
      otp,
    });

    if (!emailResult.sent) {
      return NextResponse.json(
        { error: `Could not send OTP via Brevo: ${emailResult.error}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: emailResult.mode,
      message:
        emailResult.mode === 'brevo'
          ? 'A 6-digit OTP has been sent to your registered email via Brevo.'
          : 'OTP generated (BREVO_API_KEY not set — check server console or use devOtp).',
      ...(emailResult.mode === 'dev-console' ? { devOtp: otp } : {}),
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Failed to process OTP request.' }, { status: 500 });
  }
}
