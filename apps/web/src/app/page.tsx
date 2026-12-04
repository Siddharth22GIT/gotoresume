'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AtsAnalysisResult, PublicUser, ROLES } from '@gotoresume/shared';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Target,
  UploadCloud,
  Wand2,
  Zap,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { HelicopterHero } from '@/components/HelicopterHero';
import { AuthModal } from '@/components/AuthModal';
import { TopUpModal } from '@/components/TopUpModal';
import { ScrollReveal } from '@/components/ScrollReveal';
import { MeteorShower } from '@/components/MeteorShower';

export default function HomePage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(ROLES[0].id);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [forceUploadNew, setForceUploadNew] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AtsAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('signup');
  const [topUpOpen, setTopUpOpen] = useState(false);

  const checkerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, []);

  const currentRole = ROLES.find((r) => r.id === selectedRoleId) ?? ROLES[0];
  const hasSavedResume = Boolean(user?.savedResume && !forceUploadNew);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setForceUploadNew(false);
  }

  async function runAtsCheck() {
    setErrorMsg(null);
    if (!user) {
      setAuthTab('signup');
      setAuthOpen(true);
      return;
    }
    if (user.checksRemaining <= 0) {
      setTopUpOpen(true);
      return;
    }
    if (!selectedFile && !hasSavedResume) {
      setErrorMsg('Please upload your CV/resume (PDF, DOCX, or TXT) to run the ATS check.');
      return;
    }

    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('roleId', selectedRoleId);
      if (selectedFile) {
        formData.append('file', selectedFile);
      } else if (hasSavedResume) {
        formData.append('useSavedResume', 'true');
      }

      const res = await fetch('/api/ats/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (res.status === 401) {
        setAuthTab('login');
        setAuthOpen(true);
        return;
      }
      if (res.status === 402) {
        setTopUpOpen(true);
        return;
      }
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysis(data.analysis);
      setUser(data.user);
      setSelectedFile(null);
      setForceUploadNew(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setAnalyzing(false);
    }
  }

  const scoreColor =
    (analysis?.overallScore ?? 0) >= 80
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
      : (analysis?.overallScore ?? 0) >= 65
        ? 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10'
        : 'text-amber-400 border-amber-500/40 bg-amber-500/10';

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gotocodes-grid text-neutral-100">
      <MeteorShower />
      <Navbar
        user={user}
        onOpenAuth={(tab = 'signup') => {
          setAuthTab(tab);
          setAuthOpen(true);
        }}
        onOpenTopUp={() => setTopUpOpen(true)}
        onLogout={handleLogout}
      />

      {/* FIRST VIEW HERO SECTION: Left copy + Right Helicopter flying in carrying a resume */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="z-10 space-y-6 lg:col-span-5">
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.06]">
              Prepare Job-Ready Resumes.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-neutral-400">
              Pick the exact role you are applying for, upload your CV once to keep it saved on your profile, and get
              deep ATS scoring, intelligent suggestions, and actionable bullet rewrites.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={() => checkerRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-black hover:bg-neutral-200 transition-colors"
              >
                <Zap className="h-4 w-4" />
                Check My Resume
                <ArrowRight className="h-4 w-4" />
              </button>

              {!user && (
                <button
                  onClick={() => {
                    setAuthTab('signup');
                    setAuthOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#121216] px-5 py-3 text-sm font-semibold text-neutral-200 hover:border-white/30 hover:text-white transition-colors"
                >
                  Claim 3 Free Checks
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 font-mono text-xs text-neutral-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />3 Free Checks
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-neutral-300" />
                Saved Profile Resume
              </span>
            </div>
          </div>

          {/* Right Half: Helicopter flying in from right and hovering in air */}
          <div className="relative z-10 flex items-center justify-center lg:col-span-7">
            <HelicopterHero />
          </div>
        </div>
      </section>

      {/* MAIN WORKSPACE: ROLE SELECTOR + ATS CHECKER */}
      <main ref={checkerRef} className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6">
        {/* Step 1: Select Target Role */}
        <ScrollReveal>
          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  Step 01
                </span>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                  Select the Role You Are Applying For
                </h2>
              </div>
              <span className="font-mono text-xs text-neutral-400">
                ATS weights & intelligent suggestions adapt to your selected role
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ROLES.map((role, idx) => {
                const active = role.id === selectedRoleId;
                return (
                  <ScrollReveal key={role.id} delayMs={idx * 45}>
                    <button
                      onClick={() => setSelectedRoleId(role.id)}
                      className={`group h-full w-full rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-white bg-white/10 shadow-lg'
                          : 'border-white/10 bg-[#0e0e12] hover:border-white/25 hover:bg-[#141419]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md border border-white/10 bg-[#17171d] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-300">
                          {role.category}
                        </span>
                        {active && <CheckCircle2 className="h-4 w-4 text-white" />}
                      </div>
                      <div className="mt-2.5 text-sm font-bold text-white">{role.title}</div>
                      <p className="mt-1 line-clamp-2 text-xs text-neutral-400">{role.tagline}</p>
                    </button>
                  </ScrollReveal>
                );
              })}
            </div>
          </section>
        </ScrollReveal>

        {/* Step 2: Upload or Use Saved Resume + Run ATS */}
        <ScrollReveal>
          <section className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#0e0e12] p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
                      Step 02
                    </span>
                    <h3 className="mt-1 text-xl font-bold text-white">Your Resume / CV</h3>
                  </div>
                  {user && (
                    <span className="rounded-full border border-white/15 bg-[#141419] px-3 py-1 font-mono text-xs font-semibold text-neutral-300">
                      {user.checksRemaining} checks left
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-neutral-400">
                  Target Role: <strong className="text-white">{currentRole.title}</strong>
                </p>

                {hasSavedResume && user?.savedResume ? (
                  <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                    <div className="flex items-start gap-3">
                      <FileText className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      <div>
                        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          Saved on Your Profile
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-white">
                          {user.savedResume.fileName}
                        </div>
                        <div className="mt-0.5 text-[11px] text-neutral-300">
                          {user.savedResume.wordCount} words • Ready without re-uploading
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setForceUploadNew(true);
                        setTimeout(() => fileInputRef.current?.click(), 50);
                      }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#141419] px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:border-white/30 hover:text-white transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Update Resume
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/15 bg-[#121216] p-7 text-center hover:border-white/35 transition-all"
                  >
                    <UploadCloud className="h-9 w-9 text-neutral-300" />
                    <div className="mt-3 text-sm font-semibold text-white">
                      {selectedFile ? selectedFile.name : 'Click to upload your Resume / CV'}
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">
                      Supports PDF, DOCX, or TXT • Saved automatically to your profile
                    </p>
                    {forceUploadNew && user?.savedResume && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setForceUploadNew(false);
                          setSelectedFile(null);
                        }}
                        className="mt-2 text-xs text-neutral-300 underline"
                      >
                        Cancel and use saved resume ({user.savedResume.fileName})
                      </button>
                    )}
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setSelectedFile(f);
                    setErrorMsg(null);
                  }}
                />

                {errorMsg && (
                  <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                    {errorMsg}
                  </div>
                )}

                <button
                  onClick={runAtsCheck}
                  disabled={analyzing}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-bold text-black hover:bg-neutral-200 disabled:opacity-60 transition-all"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Running Deep ATS Analysis...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      {user
                        ? user.checksRemaining > 0
                          ? `Analyze ATS Score for ${currentRole.title.split(' ')[0]} (1 Check)`
                          : 'Balance Exhausted — Top Up Checks'
                        : 'Sign Up & Run Free ATS Check'}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* ATS Results Dashboard */}
            <div className="lg:col-span-7">
              {analysis ? (
                <div className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e12] p-4 font-poppins shadow-xl sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <div className="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        ATS Score Report • {analysis.roleTitle}
                      </div>
                      <h3 className="mt-1 text-xl font-bold text-white">
                        {analysis.extractedName !== 'Candidate'
                          ? `${analysis.extractedName}'s Resume Audit`
                          : 'Resume Audit'}
                      </h3>
                      <div className="mt-1 flex items-center gap-2 font-mono text-xs text-neutral-400">
                        <span>{analysis.wordCount} words</span>
                        <span>•</span>
                        <span>
                          {analysis.quantifiedBulletsCount}/{analysis.totalBulletsCount} quantified bullets
                        </span>
                      </div>
                    </div>

                    <div className={`flex flex-col items-center rounded-2xl border px-5 py-3 ${scoreColor}`}>
                      <span className="text-3xl font-extrabold">{analysis.overallScore}</span>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                        {analysis.verdict}
                      </span>
                    </div>
                  </div>

                  {/* 4 Sub-scores */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { label: 'Role Keyword Match', val: analysis.subScores.keywordMatch },
                      { label: 'Impact & Metrics', val: analysis.subScores.impactMetrics },
                      { label: 'Formatting & Parseability', val: analysis.subScores.formattingParseability },
                      { label: 'Role Alignment', val: analysis.subScores.roleAlignment },
                    ].map((sub) => (
                      <div key={sub.label} className="rounded-xl border border-white/10 bg-[#141419] p-3.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-neutral-300">{sub.label}</span>
                          <span className="font-mono text-white">{sub.val}%</span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-white"
                            style={{ width: `${sub.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Skills Gap */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                      <div className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Matched Core Skills ({analysis.matchedCoreSkills.length})
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {analysis.matchedCoreSkills.length > 0 ? (
                          analysis.matchedCoreSkills.map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-200"
                            >
                              ✓ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-neutral-400">No core keywords matched yet.</span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                      <div className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                        Missing High-Impact Keywords ({analysis.missingCoreSkills.length})
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {analysis.missingCoreSkills.slice(0, 10).map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-200"
                          >
                            + {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Critical Fixes & Intelligent Suggestions */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#141419] p-4">
                      <h4 className="flex items-center gap-1.5 font-poppins text-xs font-bold uppercase tracking-wider text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        What Could Be Better
                      </h4>
                      <ul className="mt-2.5 space-y-2 font-poppins text-xs leading-relaxed text-neutral-300">
                        {analysis.criticalFixes.map((fix, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                            <span>{fix}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#141419] p-4">
                      <h4 className="flex items-center gap-1.5 font-poppins text-xs font-bold uppercase tracking-wider text-white">
                        <Wand2 className="h-3.5 w-3.5" />
                        Intelligent Suggestions ({analysis.roleTitle})
                      </h4>
                      <ul className="mt-2.5 space-y-2 font-poppins text-xs leading-relaxed text-neutral-300">
                        {analysis.intelligentSuggestions.map((sug, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                            <span>{sug}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Bullet Rewrites */}
                  {analysis.bulletImprovements.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-[#141419] p-4 font-poppins">
                      <h4 className="flex items-center gap-1.5 font-poppins text-xs font-bold uppercase tracking-wider text-cyan-300">
                        <Target className="h-3.5 w-3.5" />
                        High-Impact Bullet Rewrites
                      </h4>
                      <div className="mt-3 space-y-3">
                        {analysis.bulletImprovements.map((b, i) => (
                          <div key={i} className="break-words rounded-lg border border-white/10 bg-[#0a0a0d] p-3 text-xs leading-relaxed">
                            <div className="text-neutral-400 line-through">{b.original}</div>
                            <div className="mt-1.5 font-medium text-emerald-300">→ {b.improved}</div>
                            <div className="mt-1 text-[11px] text-neutral-400">{b.reason}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0e0e12]/60 p-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#141419] text-white">
                    <Target className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">
                    Your Role-Specific ATS Report Appears Here
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-400">
                    Select a target role on Step 01, upload your resume (or use your saved profile resume), and get
                    instant keyword matching, impact scoring, formatting checks, and AI bullet rewrites.
                  </p>
                </div>
              )}
            </div>
          </section>
        </ScrollReveal>
      </main>

      <footer className="border-t border-white/10 px-4 py-8 text-center font-poppins text-xs text-neutral-400">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-400">
            <span>What! You&apos;re not in the goto-gang? Become a member today </span>
            <a
              href="https://gotocodes.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="relative inline-flex items-center gap-1 overflow-hidden rounded-md border border-white/15 bg-[#121216] px-2.5 py-1 text-[11px] font-semibold hover:border-white/35 hover:bg-white/10 transition-colors"
            >
              <span
                aria-hidden="true"
                className="animate-btn-flash pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <span className="animate-text-shimmer relative z-10">GotoCodes</span>
              <ExternalLink className="relative z-10 h-2.5 w-2.5 text-neutral-300 opacity-80" />
            </a>
          </div>
          <p className="text-neutral-500">Crafted for job hunters by Sid 🤍</p>
        </div>
      </footer>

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
