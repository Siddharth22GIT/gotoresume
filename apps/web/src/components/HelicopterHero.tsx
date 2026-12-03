'use client';

import React from 'react';

export function HelicopterHero() {
  return (
    <div className="relative flex h-[360px] w-full items-center justify-center overflow-visible sm:h-[420px]">
      {/* Atmospheric sky glow behind the helicopter */}
      <div className="pointer-events-none absolute right-6 top-8 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="animate-heli-stage relative w-full max-w-[520px] select-none">
        <svg
          viewBox="0 0 500 355"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full drop-shadow-[0_24px_38px_rgba(0,0,0,0.65)]"
          aria-label="Realistic helicopter flying in carrying an ATS-ready resume"
        >
          <defs>
            {/* Metallic fuselage gradient */}
            <linearGradient id="fuselageGrad" x1="120" y1="75" x2="310" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="45%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            {/* Indigo accent stripe */}
            <linearGradient id="accentStripe" x1="130" y1="110" x2="330" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            {/* Cockpit glass */}
            <linearGradient id="cockpitGlass" x1="118" y1="82" x2="195" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#0284c7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
            </linearGradient>
            {/* Rotor blur disc */}
            <radialGradient id="rotorBlur" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.28" />
              <stop offset="70%" stopColor="#64748b" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
            </radialGradient>
            {/* Resume paper gradient */}
            <linearGradient id="paperGrad" x1="175" y1="190" x2="295" y2="335" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
          </defs>

          {/* Subtle motion blur disc for spinning main rotor */}
          <ellipse cx="245" cy="62" rx="178" ry="12" fill="url(#rotorBlur)" />

          {/* Main Rotor Mast & Hub */}
          <rect x="240" y="60" width="10" height="18" rx="3" fill="#475569" />
          <ellipse cx="245" cy="62" rx="12" ry="5" fill="#94a3b8" />

          {/* Spinning Main Rotor Blades */}
          <g className="animate-main-rotor">
            <rect x="65" y="59" width="360" height="5" rx="2.5" fill="#cbd5e1" opacity="0.9" />
            <rect x="75" y="60" width="340" height="2" rx="1" fill="#f8fafc" opacity="0.7" />
          </g>

          {/* Tail Boom */}
          <path
            d="M295 100 L435 84 L440 94 L300 120 Z"
            fill="url(#fuselageGrad)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          {/* Tail Vertical Stabilizer Fin */}
          <path
            d="M418 86 L448 52 L458 55 L440 92 Z"
            fill="#1e293b"
            stroke="#6366f1"
            strokeWidth="1.2"
          />
          {/* Horizontal Tailplane */}
          <rect x="392" y="88" width="32" height="5" rx="2" fill="#334155" />

          {/* Tail Rotor Hub & Spinning Blades */}
          <circle cx="438" cy="78" r="5" fill="#94a3b8" />
          <g className="animate-tail-rotor">
            <rect x="435.5" y="54" width="5" height="48" rx="2.5" fill="#cbd5e1" opacity="0.88" />
            <rect x="414" y="75.5" width="48" height="5" rx="2.5" fill="#94a3b8" opacity="0.65" />
          </g>

          {/* Turbine Engine Cowling & Exhaust */}
          <path
            d="M205 76 C225 68, 275 68, 295 82 L305 98 L195 98 Z"
            fill="#1e293b"
            stroke="#475569"
            strokeWidth="1.2"
          />
          <ellipse cx="305" cy="88" rx="7" ry="5" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
          <ellipse cx="306" cy="88" rx="3.5" ry="2.5" fill="#38bdf8" opacity="0.45" />

          {/* Main Fuselage Body */}
          <path
            d="M112 126 C112 96, 150 80, 210 80 C268 80, 308 94, 312 118 C314 136, 286 146, 225 146 C158 146, 112 142, 112 126 Z"
            fill="url(#fuselageGrad)"
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Cockpit Windshield & Side Window */}
          <path
            d="M118 124 C120 99, 152 86, 194 87 L194 126 C158 128, 126 128, 118 124 Z"
            fill="url(#cockpitGlass)"
            stroke="#38bdf8"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          {/* Cockpit glass reflection streak */}
          <path d="M132 104 L168 92 L176 95 L140 112 Z" fill="#ffffff" opacity="0.32" />

          {/* Cabin Window */}
          <rect x="204" y="94" width="40" height="24" rx="5" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.4" />
          <rect x="252" y="96" width="26" height="20" rx="4" fill="#0f172a" stroke="#475569" />

          {/* Brand Accent Stripe along Fuselage */}
          <path d="M128 131 Q220 137 304 124" stroke="url(#accentStripe)" strokeWidth="4" strokeLinecap="round" />

          {/* Navigation Strobe Light */}
          <circle cx="298" cy="106" r="3" fill="#22d3ee" />
          <circle cx="298" cy="106" r="6" fill="#22d3ee" opacity="0.25" />

          {/* Landing Skids */}
          <line x1="175" y1="144" x2="165" y2="164" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="265" y1="144" x2="275" y2="164" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M136 160 Q144 166 160 166 L292 166 Q304 166 310 161"
            stroke="#94a3b8"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Winch & Swinging Resume Cargo */}
          <circle cx="235" cy="156" r="4.5" fill="#f59e0b" />
          <g className="animate-resume-sway">
            {/* Dual suspension cables */}
            <line x1="235" y1="158" x2="202" y2="195" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
            <line x1="235" y1="158" x2="268" y2="195" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />

            {/* Cargo Clamp */}
            <rect x="195" y="191" width="80" height="8" rx="3" fill="#475569" />

            {/* Crisp Resume Document */}
            <rect
              x="176"
              y="197"
              width="118"
              height="146"
              rx="8"
              fill="url(#paperGrad)"
              stroke="#cbd5e1"
              strokeWidth="1.5"
            />
            {/* Resume Header */}
            <rect x="190" y="211" width="54" height="7" rx="3" fill="#1e293b" />
            <rect x="190" y="222" width="38" height="4" rx="2" fill="#64748b" />

            {/* ATS Score Badge on the Resume */}
            <rect x="251" y="208" width="32" height="20" rx="6" fill="#4f46e5" />
            <text
              x="267"
              y="221"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
            >
              94%
            </text>

            {/* Resume Section Lines */}
            <rect x="190" y="238" width="90" height="2" rx="1" fill="#cbd5e1" />
            <rect x="190" y="246" width="32" height="4" rx="2" fill="#4f46e5" />
            <rect x="190" y="255" width="88" height="3.5" rx="1.5" fill="#64748b" />
            <rect x="190" y="262" width="76" height="3.5" rx="1.5" fill="#94a3b8" />
            <rect x="190" y="269" width="82" height="3.5" rx="1.5" fill="#94a3b8" />

            <rect x="190" y="283" width="40" height="4" rx="2" fill="#0ea5e9" />
            <rect x="190" y="292" width="86" height="3.5" rx="1.5" fill="#64748b" />
            <rect x="190" y="299" width="70" height="3.5" rx="1.5" fill="#94a3b8" />

            {/* Skill Pills on Resume */}
            <rect x="190" y="313" width="26" height="10" rx="4" fill="#e0e7ff" />
            <rect x="220" y="313" width="28" height="10" rx="4" fill="#e0f2fe" />
            <rect x="252" y="313" width="26" height="10" rx="4" fill="#dcfce7" />
          </g>
        </svg>
      </div>
    </div>
  );
}
