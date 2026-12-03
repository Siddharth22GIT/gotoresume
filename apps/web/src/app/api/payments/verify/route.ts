import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { CREDIT_PACKS } from '@gotoresume/shared';
import { getCurrentUser } from '@/lib/auth';
import { db, toPublicUser } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = (await req.json()) as {
      packId: string;
      mode: 'razorpay' | 'demo';
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      orderId?: string;
    };

    const pack = CREDIT_PACKS.find((p) => p.id === body.packId);
    if (!pack) {
      return NextResponse.json({ error: 'Invalid credit pack.' }, { status: 400 });
    }

    if (body.mode === 'razorpay') {
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (!keySecret || !body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
        return NextResponse.json({ error: 'Missing Razorpay verification fields.' }, { status: 400 });
      }
      const expected = crypto
        .createHmac('sha256', keySecret)
        .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
        .digest('hex');

      if (expected !== body.razorpay_signature) {
        return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });
      }
    }

    const paymentRecord = {
      id: body.razorpay_payment_id || body.orderId || crypto.randomUUID(),
      packId: pack.id,
      amountInr: pack.priceInr,
      checksAdded: pack.checks,
      provider: body.mode,
      status: 'paid',
      createdAt: new Date().toISOString(),
    };

    const updated = await db.updateUser(user.id, {
      checksRemaining: (user.checksRemaining || 0) + pack.checks,
      payments: [paymentRecord, ...(user.payments || [])],
    });

    return NextResponse.json({
      ok: true,
      checksAdded: pack.checks,
      user: updated ? toPublicUser(updated) : toPublicUser(user),
    });
  } catch (err) {
    console.error('Payment verify error:', err);
    return NextResponse.json({ error: 'Payment verification failed.' }, { status: 500 });
  }
}
