'use client';

import React, { useState } from 'react';
import { PublicUser } from '@gotoresume/shared';
import { ArrowLeft, KeyRound, Loader2, Mail, Sparkles, X } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  initialTab?: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}

export function AuthModal({ open, initialTab = 'signup', onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'signup'>(initialTab);
  const [forgotMode, setForgotMode] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    setTab(initialTab);
    setForgotMode(false);
    setOtpSent(false);
    setError(null);
    setStatusMsg(null);
  }, [initialTab, open]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    setLoading(true);

    try {
      if (forgotMode) {
        if (!otpSent) {
          const res = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not send OTP');
          setOtpSent(true);
          setDevOtpHint(data.devOtp || null);
          setStatusMsg(data.message);
        } else {
          const res = await fetch('/api/auth/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp, newPassword }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Reset failed');
          setStatusMsg('Password reset! Please log in with your new password.');
          setForgotMode(false);
          setOtpSent(false);
          setOtp('');
          setNewPassword('');
          setTab('login');
        }
      } else if (tab === 'signup') {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Signup failed');
        onSuccess(data.user);
        onClose();
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');
        onSuccess(data.user);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0e0e12] p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-200">
            <Sparkles className="h-3 w-3" />3 Free ATS Checks on Signup
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
            {forgotMode
              ? 'Reset your password'
              : tab === 'signup'
                ? 'Create your gotoresume account'
                : 'Log in to gotoresume'}
          </h2>
          <p className="mt-1 text-xs text-neutral-400">
            {forgotMode
              ? 'Enter your registered email to receive a 6-digit OTP via Brevo.'
              : 'Save your resume on your profile so you never have to re-upload it.'}
          </p>
        </div>

        {/* Only Sign Up and Log In tabs */}
        {!forgotMode ? (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#141419] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setTab('signup');
                setError(null);
              }}
              className={`rounded-lg py-2 transition-colors ${
                tab === 'signup' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`rounded-lg py-2 transition-colors ${
                tab === 'login' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Log In
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setForgotMode(false);
              setOtpSent(false);
              setError(null);
            }}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Log In
          </button>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            {statusMsg}
            {devOtpHint && <div className="mt-1 font-mono text-amber-300">Dev OTP: {devOtpHint}</div>}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {!forgotMode && tab === 'signup' && (
            <div>
              <label className="mb-1 block text-xs font-medium text-neutral-300">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ayush Sharma"
                className="w-full rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-neutral-300">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          {!forgotMode && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-neutral-300">Password</label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setOtpSent(false);
                      setError(null);
                      setStatusMsg(null);
                    }}
                    className="text-[11px] font-medium text-neutral-300 underline decoration-white/30 hover:text-white"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none"
              />
            </div>
          )}

          {forgotMode && otpSent && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-300">6-Digit OTP</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-center font-mono text-base tracking-[0.4em] text-white focus:border-white/30 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-neutral-300">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-black hover:bg-neutral-200 disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : forgotMode ? (
              otpSent ? (
                <>
                  <KeyRound className="h-4 w-4" />
                  Verify OTP & Reset Password
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  Send OTP to Email
                </>
              )
            ) : tab === 'signup' ? (
              'Create Account & Unlock 3 Free Checks'
            ) : (
              'Log In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
