'use client';

import React from 'react';

export function HelicopterHero() {
  return (
    <div className="relative flex h-[320px] w-full items-center justify-center overflow-visible sm:h-[460px] lg:h-[540px]">
      <div className="animate-heli-arrive relative w-full max-w-[780px] select-none">
        <div className="animate-heli-float relative w-full">
          {/* Realistic Helicopter Body */}
          <div className="relative w-full">
            <img
              src="/helicopter-real.png"
              alt="Twin-engine helicopter carrying a job-ready resume"
              className="h-auto w-full object-contain"
              draggable={false}
            />

            {/* Live Spinning Main Rotor Motion-Blur Overlay */}
            <div
              className="pointer-events-none absolute left-[41.3%] top-[12.8%] -translate-x-1/2 -translate-y-1/2"
              style={{ width: '82%', height: '22px' }}
            >
              <div className="animate-real-rotor h-full w-full rounded-full bg-gradient-to-r from-transparent via-neutral-200/30 to-transparent" />
              <div className="animate-real-rotor-fast absolute inset-x-[6%] top-[42%] h-[3px] rounded-full bg-gradient-to-r from-transparent via-white/55 to-transparent" />
            </div>

            {/* Live Spinning Fenestron Tail Rotor Shimmer */}
            <div
              className="pointer-events-none absolute left-[90.4%] top-[47.4%] -translate-x-1/2 -translate-y-1/2"
              style={{ width: '8.2%', aspectRatio: '1 / 1' }}
            >
              <div className="animate-spin-fast h-full w-full rounded-full border border-white/10 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.22)_25deg,transparent_60deg,rgba(255,255,255,0.18)_140deg,transparent_180deg,rgba(255,255,255,0.2)_260deg,transparent_300deg)]" />
            </div>

            {/* Aviation Anti-Collision Strobe Beacon on Tail Fin */}
            <span className="pointer-events-none absolute left-[93.2%] top-[7.5%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500 animate-pulse" />
          </div>

          {/* Steel Cargo Sling + Swinging Realistic Resume Document */}
          <div
            className="animate-real-resume-sway relative mx-auto -mt-3 flex flex-col items-center sm:-mt-5"
            style={{ width: '190px', transform: 'translateX(-11%)' }}
          >
            <svg
              viewBox="0 0 180 56"
              className="-mb-1 h-8 w-32 overflow-visible sm:h-12 sm:w-44"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="90" cy="6" r="4.5" fill="#9ca3af" stroke="#18181b" strokeWidth="1.5" />
              <line x1="90" y1="9" x2="34" y2="54" stroke="#a1a1aa" strokeWidth="1.6" />
              <line x1="90" y1="9" x2="146" y2="54" stroke="#a1a1aa" strokeWidth="1.6" />
              <rect x="28" y="50" width="124" height="6" rx="2" fill="#3f3f46" stroke="#71717a" strokeWidth="1" />
            </svg>

            {/* Crisp Suspended Resume Document */}
            <div className="w-[142px] rounded-xl border border-neutral-300/80 bg-gradient-to-b from-white to-neutral-100 p-2.5 text-neutral-900 shadow-2xl sm:w-[178px] sm:p-3.5">
              <div className="flex items-start justify-between gap-1.5 border-b border-neutral-200 pb-1.5 sm:pb-2">
                <div>
                  <div className="text-[9px] font-extrabold tracking-tight text-neutral-900 sm:text-[11px]">
                    AYUSH SHARMA
                  </div>
                  <div className="font-mono text-[6.5px] font-medium text-neutral-500 sm:text-[8px]">
                    SOFTWARE ENGINEER
                  </div>
                </div>
                <span className="rounded-md bg-neutral-900 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-400 sm:text-[9px]">
                  94 ATS
                </span>
              </div>

              <div className="mt-1.5 space-y-1 sm:mt-2 sm:space-y-1.5">
                <div className="font-mono text-[6px] font-bold uppercase tracking-wider text-neutral-500 sm:text-[7px]">
                  Experience
                </div>
                <div className="h-1 w-full rounded bg-neutral-300 sm:h-1.5" />
                <div className="h-1 w-5/6 rounded bg-neutral-200 sm:h-1.5" />
                <div className="h-1 w-11/12 rounded bg-neutral-200 sm:h-1.5" />
              </div>

              <div className="mt-2 space-y-1 sm:mt-2.5 sm:space-y-1.5">
                <div className="font-mono text-[6px] font-bold uppercase tracking-wider text-neutral-500 sm:text-[7px]">
                  Projects & Impact
                </div>
                <div className="h-1 w-full rounded bg-neutral-300 sm:h-1.5" />
                <div className="h-1 w-4/5 rounded bg-neutral-200 sm:h-1.5" />
              </div>

              <div className="mt-2 flex flex-wrap gap-1 sm:mt-2.5">
                <span className="rounded bg-neutral-200 px-1 py-0.5 font-mono text-[6px] font-semibold text-neutral-800 sm:px-1.5 sm:text-[7px]">
                  TypeScript
                </span>
                <span className="rounded bg-neutral-200 px-1 py-0.5 font-mono text-[6px] font-semibold text-neutral-800 sm:px-1.5 sm:text-[7px]">
                  Next.js
                </span>
                <span className="rounded bg-emerald-100 px-1 py-0.5 font-mono text-[6px] font-semibold text-emerald-800 sm:px-1.5 sm:text-[7px]">
                  +42% Perf
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
