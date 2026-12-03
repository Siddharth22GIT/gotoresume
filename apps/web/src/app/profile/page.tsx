'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PublicUser } from '@gotoresume/shared';
import {
  CheckCircle2,
  Clock,
  FileText,
  KeyRound,
  Loader2,
  PlusCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
  User,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AuthModal } from '@/components/AuthModal';
import { TopUpModal } from '@/components/TopUpModal';
import { ScrollReveal } from '@/components/ScrollReveal';

export default function ProfilePage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [topUpOpen, setTopUpOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .finally(() => setLoading(false));
  }, []);

  async function handleUploadSavedResume(file: File) {
    setUploading(true);
    setMsg(null);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/profile/resume', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setUser(data.user);
      setMsg('Saved resume updated! You can now run ATS checks without re-uploading.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveResume() {
    const res = await fetch('/api/profile/resume', { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      setMsg('Saved resume removed from profile.');
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwLoading(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password update failed');
      setMsg(data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Password update failed');
    } finally {
      setPwLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <div className="min-h-screen bg-gotocodes-grid text-neutral-100">
      <Navbar
        user={user}
        onOpenAuth={(t = 'login') => {
          setAuthTab(t);
          setAuthOpen(true);
        }}
        onOpenTopUp={() => setTopUpOpen(true)}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-neutral-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : !user ? (
          <ScrollReveal>
            <div className="rounded-2xl border border-white/10 bg-[#0e0e12] p-10 text-center">
              <User className="mx-auto h-10 w-10 text-white" />
              <h1 className="mt-4 text-2xl font-bold text-white">Sign in to view your Profile</h1>
              <p className="mt-2 text-sm text-neutral-400">
                Store your CV once on your profile, track ATS check history, and manage your check balance.
              </p>
              <button
                onClick={() => {
                  setAuthTab('login');
                  setAuthOpen(true);
                }}
                className="mt-6 rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-black hover:bg-neutral-200"
              >
                Log In / Sign Up
              </button>
            </div>
          </ScrollReveal>
        ) : (
          <div className="space-y-8">
            {/* Profile Header */}
            <ScrollReveal>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0e0e12] p-6">
                <div>
                  <h1 className="text-2xl font-bold text-white">{user.name}</h1>
                  <p className="font-mono text-xs text-neutral-400">{user.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-white/15 bg-[#141419] px-4 py-2 text-right">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Balance</div>
                    <div className="text-lg font-bold text-white">{user.checksRemaining} Checks</div>
                  </div>
                  <button
                    onClick={() => setTopUpOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-3 text-xs font-bold text-black hover:bg-neutral-200"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Checks
                  </button>
                </div>
              </div>
            </ScrollReveal>

            {msg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4" />
                {msg}
              </div>
            )}
            {err && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {err}
              </div>
            )}

            {/* Saved Resume Section */}
            <ScrollReveal delayMs={80}>
              <div className="rounded-2xl border border-white/10 bg-[#0e0e12] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white">Saved Profile Resume / CV</h2>
                    <p className="text-xs text-neutral-400">
                      Kept on your profile so you never have to re-upload every time you log in.
                    </p>
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadSavedResume(f);
                    }}
                  />

                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#141419] px-4 py-2 text-xs font-semibold text-white hover:border-white/30"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : user.savedResume ? (
                      <RefreshCw className="h-4 w-4" />
                    ) : (
                      <UploadCloud className="h-4 w-4" />
                    )}
                    {user.savedResume ? 'Update Resume' : 'Upload Resume'}
                  </button>
                </div>

                {user.savedResume ? (
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#141419] p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-7 w-7 text-white" />
                      <div>
                        <div className="text-sm font-bold text-white">{user.savedResume.fileName}</div>
                        <div className="font-mono text-xs text-neutral-400">
                          {user.savedResume.wordCount} words • Updated{' '}
                          {new Date(user.savedResume.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveResume}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-neutral-400">
                    No resume saved yet. Click &ldquo;Upload Resume&rdquo; above to save your CV.
                  </div>
                )}
              </div>
            </ScrollReveal>

            {/* Change Password */}
            <ScrollReveal delayMs={140}>
              <form
                onSubmit={handleChangePassword}
                className="rounded-2xl border border-white/10 bg-[#0e0e12] p-6"
              >
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <KeyRound className="h-5 w-5 text-neutral-300" />
                  Change Password
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min 6 chars)"
                    className="rounded-xl border border-white/10 bg-[#141419] px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-white/30 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={pwLoading}
                    className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-black hover:bg-neutral-200 disabled:opacity-60"
                  >
                    {pwLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </ScrollReveal>

            {/* ATS History */}
            <ScrollReveal delayMs={200}>
              <div className="rounded-2xl border border-white/10 bg-[#0e0e12] p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Clock className="h-5 w-5 text-neutral-300" />
                  Recent ATS Check History
                </h2>
                {user.history && user.history.length > 0 ? (
                  <div className="mt-4 divide-y divide-white/10">
                    {user.history.map((h) => (
                      <div key={h.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                        <div>
                          <div className="font-semibold text-white">{h.roleTitle}</div>
                          <div className="font-mono text-xs text-neutral-400">
                            {h.fileName} • {new Date(h.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <span className="rounded-full border border-white/15 bg-[#141419] px-3 py-1 font-mono text-xs font-bold text-white">
                          {h.overallScore}/100 • {h.verdict}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-neutral-400">No ATS checks run yet.</p>
                )}
              </div>
            </ScrollReveal>
          </div>
        )}
      </main>

      <AuthModal
        open={authOpen}
        initialTab={authTab}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => setUser(u)}
      />
      <TopUpModal
        open={topUpOpen}
        checksRemaining={user?.checksRemaining ?? 0}
        onClose={() => setTopUpOpen(false)}
        onSuccess={(u) => setUser(u)}
      />
    </div>
  );
}
