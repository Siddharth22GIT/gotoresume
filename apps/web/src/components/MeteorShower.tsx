'use client';

import React from 'react';

const METEORS = [
  { left: '24%', top: '-4%', delay: '0s', duration: '5.5s', length: '115px' },
  { left: '68%', top: '-6%', delay: '1.6s', duration: '5.5s', length: '130px' },
  { left: '46%', top: '16%', delay: '3.2s', duration: '5.5s', length: '105px' },
  { left: '86%', top: '8%', delay: '4.4s', duration: '5.5s', length: '120px' },
];

export function MeteorShower() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {METEORS.map((m, idx) => (
        <span
          key={idx}
          style={{
            left: m.left,
            top: m.top,
            width: m.length,
            animationDelay: m.delay,
            animationDuration: m.duration,
          }}
          className="animate-meteor absolute h-[2px] rounded-full bg-gradient-to-r from-white/75 via-white/35 to-transparent opacity-0"
        />
      ))}
    </div>
  );
}
