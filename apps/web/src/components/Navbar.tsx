'use client';

import React from 'react';
import Link from 'next/link';
import { PublicUser } from '@gotoresume/shared';
import { ExternalLink, LogOut, PlusCircle, Sparkles, User, Zap } from 'lucide-react';

interface NavbarProps {
  user: PublicUser | null;
  onOpenAuth: (tab?: 'login' | 'signup') => void;
  onOpenTopUp: () => void;
  onLogout: () => void;
}

export function Navbar({ user, onOpenAuth, onOpenTopUp, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#08080a]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-3.5">
        <Link href="/" className="shrink-0 text-base font-extrabold tracking-tight text-white sm:text-lg">
          gotoresume
        </Link>

        {/* Single navigation button: GotoCodes */}
        <nav className="flex items-center">
          <a
            href="https://gotocodes.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#121216] px-2.5 py-1.5 font-poppins text-[11px] font-medium text-neutral-200 hover:border-white/30 hover:text-white transition-colors sm:gap-1.5 sm:px-4 sm:text-xs"
          >
            GotoCodes
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {user ? (
            <>
              <button
                onClick={onOpenTopUp}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-poppins text-xs font-medium transition-all ${
                  user.checksRemaining > 0
                    ? 'border-white/15 bg-[#121216] text-neutral-200 hover:border-white/30'
                    : 'border-amber-500/50 bg-amber-500/15 text-amber-200 animate-pulse'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{user.checksRemaining} Checks</span>
                <PlusCircle className="h-3.5 w-3.5 opacity-80" />
              </button>

              <Link
                href="/profile"
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121216] px-3 py-1.5 font-poppins text-xs font-medium text-neutral-200 hover:border-white/30"
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
              </Link>

              <button
                onClick={onLogout}
                title="Sign out"
                className="rounded-lg border border-white/10 bg-[#121216] p-2 text-neutral-400 hover:border-rose-500/30 hover:text-rose-300 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onOpenAuth('login')}
                className="px-2 py-1.5 font-poppins text-[11px] font-medium text-neutral-300 hover:text-white transition-colors sm:px-3 sm:py-2 sm:text-xs"
              >
                Log in
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-black hover:bg-neutral-200 transition-colors sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
              >
                <Zap className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Join now
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
