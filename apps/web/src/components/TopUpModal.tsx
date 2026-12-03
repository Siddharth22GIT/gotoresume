'use client';

import React, { useState } from 'react';
import { CREDIT_PACKS, PublicUser } from '@gotoresume/shared';
import { CheckCircle2, CreditCard, Loader2, Sparkles, X } from 'lucide-react';

interface TopUpModalProps {
  open: boolean;
  checksRemaining: number;
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}

export function TopUpModal({ open, checksRemaining, onClose, onSuccess }: TopUpModalProps) {
  const [loadingPack, setLoadingPack] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  async function handleBuy(packId: 'pack_5' | 'pack_10') {
    setError(null);
    setSuccessMsg(null);
    setLoadingPack(packId);
    try {
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packId }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || 'Could not start checkout');

      if (orderData.mode === 'demo') {
        const verifyRes = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            packId,
            mode: 'demo',
            orderId: orderData.orderId,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) throw new Error(verifyData.error || 'Verification failed');
        setSuccessMsg(`+${verifyData.checksAdded} ATS checks added to your balance!`);
        onSuccess(verifyData.user);
        setTimeout(() => {
          setSuccessMsg(null);
          onClose();
        }, 1100);
      } else {
        // Razorpay live checkout
        const win = window as unknown as {
          Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
        };
        if (!win.Razorpay) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
            document.body.appendChild(script);
          });
        }
        const RazorpayCtor = (
          window as unknown as {
            Razorpay: new (opts: Record<string, unknown>) => {
              open: () => void;
              on?: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
            };
          }
        ).Razorpay;
        const rzp = new RazorpayCtor({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'gotoresume',
          description: orderData.pack.name,
          order_id: orderData.orderId,
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                packId,
                mode: 'razorpay',
                ...response,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              setSuccessMsg(`+${verifyData.checksAdded} ATS checks added to your balance!`);
              onSuccess(verifyData.user);
              setTimeout(() => {
                setSuccessMsg(null);
                onClose();
              }, 1100);
            } else {
              setError(verifyData.error || 'Payment verification failed');
            }
          },
          modal: {
            ondismiss: () => setLoadingPack(null),
          },
          theme: { color: '#111115' },
        });
        rzp.on?.('payment.failed', (resp) => {
          setError(resp?.error?.description || 'Razorpay payment failed. Please try again.');
        });
        rzp.open();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoadingPack(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-2xl border border-white/10 bg-[#0e0e12] p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Current Balance: {checksRemaining} {checksRemaining === 1 ? 'Check' : 'Checks'}
          </div>
          <h2 className="mt-3 text-xl font-bold text-white">Top Up ATS Check Credits</h2>
          <p className="mt-1 text-xs text-slate-400">
            Every new account includes 3 free checks. Whenever your checks run out, recharge instantly with a pack below.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            {successMsg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {CREDIT_PACKS.map((pack) => (
            <div
              key={pack.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                pack.id === 'pack_10'
                  ? 'border-white/30 bg-[#15151b]'
                  : 'border-white/10 bg-[#121217]'
              }`}
            >
              {pack.badge && (
                <span className="absolute -top-2.5 right-4 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-black">
                  {pack.badge}
                </span>
              )}
              <div>
                <div className="text-sm font-semibold text-slate-200">{pack.name}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">₹{pack.priceInr}</span>
                  <span className="text-xs text-slate-400">/ {pack.checks} checks</span>
                </div>
                <p className="mt-2 text-xs text-slate-400">{pack.description}</p>
              </div>

              <button
                onClick={() => handleBuy(pack.id)}
                disabled={loadingPack !== null}
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-colors ${
                  pack.id === 'pack_10'
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'border border-white/15 bg-[#1b1b22] text-white hover:bg-white/10'
                }`}
              >
                {loadingPack === pack.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Pay ₹{pack.priceInr} for +{pack.checks} Checks
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
