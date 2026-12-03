import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { CREDIT_PACKS } from '@gotoresume/shared';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { packId } = (await req.json()) as { packId?: string };
    const pack = CREDIT_PACKS.find((p) => p.id === packId);
    if (!pack) {
      return NextResponse.json({ error: 'Invalid credit pack selected.' }, { status: 400 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({
          amount: pack.priceInr * 100,
          currency: 'INR',
          receipt: `gtr_${user.id.slice(0, 8)}_${Date.now()}`,
          notes: { userId: user.id, packId: pack.id, checks: String(pack.checks) },
        }),
      });

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        return NextResponse.json({ error: `Razorpay order failed: ${errText}` }, { status: 502 });
      }

      const order = (await rzpRes.json()) as { id: string; amount: number; currency: string };
      return NextResponse.json({
        mode: 'razorpay',
        keyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        pack,
      });
    }

    // Demo / Sandbox mode when Razorpay keys are not yet configured
    return NextResponse.json({
      mode: 'demo',
      orderId: `demo_order_${crypto.randomUUID().slice(0, 12)}`,
      amount: pack.priceInr * 100,
      currency: 'INR',
      pack,
    });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to initiate checkout.' },
      { status: 500 }
    );
  }
}
