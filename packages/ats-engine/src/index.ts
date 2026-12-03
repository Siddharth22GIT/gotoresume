import {
  AtsAnalysisResult,
  BulletImprovement,
  ROLES,
  RoleDefinition,
  ShortlistedProfile,
} from '@gotoresume/shared';

const SECTION_PATTERNS: Record<string, RegExp> = {
  experience: /\b(experience|work history|employment|internships?|professional experience)\b/i,
  projects: /\b(projects?|personal projects|key projects|academic projects)\b/i,
  skills: /\b(skills|technical skills|core competencies|tech stack|technologies)\b/i,
  education: /\b(education|academic background|qualifications|b\.?tech|b\.?e\.?|bachelor|master)\b/i,
  summary: /\b(summary|objective|profile|about me)\b/i,
  certifications: /\b(certifications?|licenses?|achievements?|awards?)\b/i,
};

const WEAK_PHRASES = [
  'responsible for',
  'worked on',
  'helped with',
  'assisted in',
  'tasked with',
  'duties included',
  'familiar with',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasSkill(normalizedText: string, skill: string): boolean {
  const variants = [skill.toLowerCase()];
  if (skill.includes('.')) variants.push(skill.replace(/\./g, ''));
  if (skill === 'next.js') variants.push('nextjs');
  if (skill === 'node.js') variants.push('nodejs');
  if (skill === 'c++') {
    return /(?:^|[\s,;/|(])c\+\+(?:$|[\s,;/|)])/i.test(normalizedText);
  }
  return variants.some((v) => {
    const pattern = new RegExp(`(?:^|[\\s,;/|(])${escapeRegex(v)}(?:$|[\\s,;/|).])`, 'i');
    return pattern.test(normalizedText);
  });
}

export function extractNameFromResume(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1 && l.length < 60);

  const ignoreWords =
    /\b(resume|curriculum vitae|cv|email|phone|linkedin|github|portfolio|address|summary|experience|education|skills|objective)\b/i;

  for (const line of lines.slice(0, 8)) {
    if (ignoreWords.test(line)) continue;
    if (/@|http|www\.|\d{5,}/i.test(line)) continue;
    const clean = line.replace(/[|•·]/g, ' ').trim();
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 1 && words.length <= 4 && /^[a-zA-Z.\s'-]+$/.test(clean)) {
      return words
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }
  }
  return 'Candidate';
}

export function getFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first && first.length > 1 ? first : 'Candidate';
}

function extractBullets(text: string): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const bullets: string[] = [];
  for (const line of lines) {
    if (/^[•\-*▪◦►–]\s+/.test(line) || (line.length > 35 && line.length < 240 && /^[A-Z]/.test(line))) {
      const cleaned = line.replace(/^[•\-*▪◦►–]\s*/, '').trim();
      if (cleaned.split(/\s+/).length >= 5) {
        bullets.push(cleaned);
      }
    }
  }
  return bullets.slice(0, 35);
}

function buildDeterministicBulletImprovements(
  bullets: string[],
  role: RoleDefinition
): BulletImprovement[] {
  const improvements: BulletImprovement[] = [];
  for (const bullet of bullets) {
    const hasMetric = /\d+%|\$\d+|₹\d+|\d+x|\d+\s*(ms|s|sec|users|requests|qps|hrs|hours|days|k\+|m\+)/i.test(
      bullet
    );
    const hasWeak = WEAK_PHRASES.some((w) => bullet.toLowerCase().includes(w));
    if (!hasMetric || hasWeak) {
      const verb = role.actionVerbs[improvements.length % role.actionVerbs.length];
      const capVerb = verb.charAt(0).toUpperCase() + verb.slice(1);
      const trimmed = bullet.replace(/^(responsible for|worked on|helped with|assisted in)\s+/i, '');
      improvements.push({
        original: bullet,
        improved: `${capVerb} ${trimmed.charAt(0).toLowerCase() + trimmed.slice(1).replace(/\.$/, '')}, driving measurable improvements in performance and reliability (e.g., +25% efficiency / <120ms latency).`,
        reason: hasWeak
          ? 'Replaces passive phrasing with a strong role-specific action verb and quantifiable impact.'
          : 'Adds concrete metrics/scale so ATS and recruiters immediately see business & technical impact.',
      });
    }
    if (improvements.length >= 3) break;
  }
  return improvements;
}

async function callGroqJson<T>(
  groqApiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<T | null> {
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.25,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export async function analyzeResumeForRole(
  resumeText: string,
  roleId: string,
  groqApiKey?: string
): Promise<AtsAnalysisResult> {
  const role = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
  const normalized = resumeText.toLowerCase();
  const words = resumeText.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const matchedCoreSkills = role.coreSkills.filter((s) => hasSkill(normalized, s));
  const missingCoreSkills = role.coreSkills.filter((s) => !hasSkill(normalized, s));
  const matchedBonusSkills = role.bonusSkills.filter((s) => hasSkill(normalized, s));
  const missingBonusSkills = role.bonusSkills.filter((s) => !hasSkill(normalized, s));

  const coreRatio = matchedCoreSkills.length / Math.max(1, role.coreSkills.length);
  const bonusRatio = matchedBonusSkills.length / Math.max(1, role.bonusSkills.length);
  const keywordMatch = Math.min(100, Math.round(coreRatio * 75 + bonusRatio * 25 + (coreRatio > 0.4 ? 8 : 0)));

  const bullets = extractBullets(resumeText);
  const quantifiedBulletsCount = bullets.filter((b) =>
    /\d+%|\$\d+|₹\d+|\d+x|\d+\s*(ms|s|sec|users|requests|qps|hrs|hours|days|k|m|\+)/i.test(b)
  ).length;
  const actionVerbMatches = role.actionVerbs.filter((v) =>
    new RegExp(`\\b${escapeRegex(v)}\\b`, 'i').test(normalized)
  ).length;

  const metricRatio = bullets.length > 0 ? quantifiedBulletsCount / bullets.length : 0;
  const impactMetrics = Math.min(
    100,
    Math.round(metricRatio * 65 + Math.min(1, actionVerbMatches / 5) * 35)
  );

  const sectionsFound = Object.entries(SECTION_PATTERNS)
    .filter(([, regex]) => regex.test(resumeText))
    .map(([name]) => name);
  const sectionsMissing = role.mustHaveSections.filter((s) => !sectionsFound.includes(s));

  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);
  const hasPhone = /(\+?\d[\d\s\-()]{7,}\d)/.test(resumeText);
  const hasLinks = /(linkedin\.com|github\.com|portfolio|vercel\.app|netlify\.app)/i.test(resumeText);

  const formattingWarnings: string[] = [];
  let formattingParseability = 100;

  if (!hasEmail) {
    formattingWarnings.push('Missing a clearly parseable email address in the header.');
    formattingParseability -= 15;
  }
  if (!hasPhone) {
    formattingWarnings.push('Phone number not detected — include a standard contact number.');
    formattingParseability -= 8;
  }
  if (!hasLinks) {
    formattingWarnings.push('No GitHub, LinkedIn, or portfolio URL detected.');
    formattingParseability -= 10;
  }
  if (sectionsMissing.length > 0) {
    formattingWarnings.push(`Missing standard ATS section(s): ${sectionsMissing.join(', ')}.`);
    formattingParseability -= sectionsMissing.length * 10;
  }
  if (wordCount < 220) {
    formattingWarnings.push(`Resume is too brief (${wordCount} words). Aim for 400–750 words for strong ATS depth.`);
    formattingParseability -= 18;
  } else if (wordCount > 1100) {
    formattingWarnings.push(`Resume is quite dense (${wordCount} words). Trim to 1–2 crisp pages (450–800 words).`);
    formattingParseability -= 10;
  }
  if (bullets.length < 4) {
    formattingWarnings.push('Very few bullet points detected. Use concise, scannable bullet points under experience/projects.');
    formattingParseability -= 12;
  }
  formattingParseability = Math.max(20, Math.min(100, formattingParseability));

  const roleAlignment = Math.min(
    100,
    Math.round(keywordMatch * 0.55 + impactMetrics * 0.3 + (sectionsMissing.length === 0 ? 15 : 5))
  );

  const overallScore = Math.max(
    15,
    Math.min(
      99,
      Math.round(
        keywordMatch * 0.38 +
          impactMetrics * 0.27 +
          formattingParseability * 0.18 +
          roleAlignment * 0.17
      )
    )
  );

  const verdict: AtsAnalysisResult['verdict'] =
    overallScore >= 82
      ? 'ATS Ready'
      : overallScore >= 68
        ? 'Strong Contender'
        : overallScore >= 50
          ? 'Needs Optimization'
          : 'High Rejection Risk';

  const strengths: string[] = [];
  if (matchedCoreSkills.length >= Math.ceil(role.coreSkills.length * 0.5)) {
    strengths.push(
      `Strong core stack coverage for ${role.title}: ${matchedCoreSkills.slice(0, 6).join(', ')}.`
    );
  }
  if (quantifiedBulletsCount >= 3) {
    strengths.push(
      `Good use of quantifiable metrics across ${quantifiedBulletsCount} bullet points.`
    );
  }
  if (sectionsMissing.length === 0) {
    strengths.push('All essential ATS sections (Experience, Projects, Skills, Education) are clearly structured.');
  }
  if (hasLinks) {
    strengths.push('Includes verifiable professional links (GitHub/LinkedIn/Portfolio).');
  }
  if (strengths.length === 0) {
    strengths.push('Resume text is cleanly extractable by automated ATS parsers.');
  }

  const criticalFixes: string[] = [];
  if (missingCoreSkills.length > 0) {
    criticalFixes.push(
      `Add missing high-priority ${role.title} keywords where truthful: ${missingCoreSkills.slice(0, 6).join(', ')}.`
    );
  }
  if (quantifiedBulletsCount < 3) {
    criticalFixes.push(
      `Quantify more achievements. Target metrics for ${role.title}: ${role.keyMetricsHint}.`
    );
  }
  if (sectionsMissing.length > 0) {
    criticalFixes.push(`Add explicit headings for: ${sectionsMissing.join(', ')}.`);
  }

  let intelligentSuggestions: string[] = [
    `Tailor your top 3 project/experience bullets to mirror ${role.title} priorities (${role.tagline}).`,
    `Incorporate bonus differentiator skills like ${missingBonusSkills.slice(0, 4).join(', ')} if you have hands-on experience with them.`,
    `Lead every bullet with a high-impact verb (${role.actionVerbs.slice(0, 5).join(', ')}) followed by the measurable outcome.`,
  ];

  let bulletImprovements = buildDeterministicBulletImprovements(bullets, role);
  let extractedName = extractNameFromResume(resumeText);
  let engineUsed: AtsAnalysisResult['engineUsed'] = 'deterministic';

  if (groqApiKey && groqApiKey.trim().length > 10) {
    interface GroqAtsResponse {
      extractedName?: string;
      strengths?: string[];
      criticalFixes?: string[];
      intelligentSuggestions?: string[];
      bulletImprovements?: BulletImprovement[];
    }
    const groqData = await callGroqJson<GroqAtsResponse>(
      groqApiKey.trim(),
      `You are an elite technical recruiter and ATS optimization engine. Analyze the candidate resume for the target role "${role.title}". Return strict JSON with keys: extractedName (string), strengths (array of 3-4 concise strings), criticalFixes (array of 3-4 specific actionable strings), intelligentSuggestions (array of 4 high-signal role-specific career/resume suggestions), bulletImprovements (array of 3 objects with {original, improved, reason} rewriting weak bullets from the resume using STAR/XYZ metrics).`,
      `Target Role: ${role.title}\nMissing Core Skills Detected: ${missingCoreSkills.join(', ')}\nResume Text:\n${resumeText.slice(0, 7000)}`
    );

    if (groqData) {
      engineUsed = 'groq+deterministic';
      if (groqData.extractedName && groqData.extractedName.length > 1) {
        extractedName = groqData.extractedName;
      }
      if (Array.isArray(groqData.strengths) && groqData.strengths.length > 0) {
        strengths.splice(0, strengths.length, ...groqData.strengths.slice(0, 4));
      }
      if (Array.isArray(groqData.criticalFixes) && groqData.criticalFixes.length > 0) {
        criticalFixes.splice(0, criticalFixes.length, ...groqData.criticalFixes.slice(0, 4));
      }
      if (Array.isArray(groqData.intelligentSuggestions) && groqData.intelligentSuggestions.length > 0) {
        intelligentSuggestions = groqData.intelligentSuggestions.slice(0, 4);
      }
      if (Array.isArray(groqData.bulletImprovements) && groqData.bulletImprovements.length > 0) {
        bulletImprovements = groqData.bulletImprovements.slice(0, 3);
      }
    }
  }

  return {
    overallScore,
    verdict,
    roleId: role.id,
    roleTitle: role.title,
    subScores: {
      keywordMatch,
      impactMetrics,
      formattingParseability,
      roleAlignment,
    },
    matchedCoreSkills,
    missingCoreSkills,
    matchedBonusSkills,
    missingBonusSkills,
    sectionsFound,
    sectionsMissing,
    wordCount,
    quantifiedBulletsCount,
    totalBulletsCount: bullets.length,
    strengths,
    criticalFixes,
    intelligentSuggestions,
    bulletImprovements,
    formattingWarnings,
    extractedName,
    engineUsed,
  };
}

export async function analyzeShortlistedResumeOnBackend(params: {
  companyName: string;
  roleId: string;
  resumeText: string;
  groqApiKey?: string;
}): Promise<Omit<ShortlistedProfile, 'id' | 'createdAt'>> {
  const { companyName, roleId, resumeText, groqApiKey } = params;
  const role = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
  const ats = await analyzeResumeForRole(resumeText, roleId, groqApiKey);
  const fullName = ats.extractedName !== 'Candidate' ? ats.extractedName : extractNameFromResume(resumeText);
  const firstName = getFirstName(fullName);

  const bullets = extractBullets(resumeText);
  const metricsUsed = bullets
    .filter((b) => /\d+%|\$\d+|₹\d+|\d+x|\d+\s*(ms|s|users|requests|k|m)/i.test(b))
    .slice(0, 4);

  let headline = `${role.title} Shortlisted at ${companyName}`;
  let activelyLookedForSkills = [
    ...ats.matchedCoreSkills.slice(0, 6),
    ...ats.matchedBonusSkills.slice(0, 4),
  ];
  if (activelyLookedForSkills.length === 0) {
    activelyLookedForSkills = role.coreSkills.slice(0, 6);
  }

  let criticalWinningPoints = [
    `${companyName} actively filters for ${activelyLookedForSkills.slice(0, 4).join(', ')} in ${role.title} resumes.`,
    `Quantified impact: ${firstName} backed up claims with concrete numbers (${metricsUsed.length || 'multiple'} measurable outcomes).`,
    `Clean ATS structure with ${ats.sectionsFound.join(', ')} sections enabled instant recruiter scanning.`,
  ];

  let standoutProjects: ShortlistedProfile['standoutProjects'] = [
    {
      title: `${role.title} Production Initiative`,
      impact: metricsUsed[0] || `Demonstrated end-to-end ownership aligned with ${companyName}'s engineering bar.`,
      techStack: activelyLookedForSkills.slice(0, 4),
    },
  ];

  let experienceHighlights = bullets.slice(0, 4);
  let educationSummary = 'Bachelor’s / Master’s in Computer Science or relevant engineering discipline';
  let recruiterHook = `${firstName} combined strong ${role.title} fundamentals with measurable production impact.`;

  if (groqApiKey && groqApiKey.trim().length > 10) {
    interface GroqShortlistResponse {
      candidateName?: string;
      headline?: string;
      activelyLookedForSkills?: string[];
      criticalWinningPoints?: string[];
      standoutProjects?: Array<{ title: string; impact: string; techStack: string[] }>;
      experienceHighlights?: string[];
      educationSummary?: string;
      recruiterHook?: string;
    }

    const parsed = await callGroqJson<GroqShortlistResponse>(
      groqApiKey.trim(),
      `You are a backend resume intelligence parser. Given a resume that was shortlisted by "${companyName}" for "${role.title}", extract structured, gamified learning insights for aspiring candidates. Return strict JSON with keys: candidateName, headline, activelyLookedForSkills (6-10 skills ${companyName} looks for based on this resume), criticalWinningPoints (4-5 sharp insights candidates can learn), standoutProjects (array of 1-3 {title, impact, techStack}), experienceHighlights (3-5 key bullet highlights), educationSummary (string), recruiterHook (1-sentence summary of why ${companyName} shortlisted this profile).`,
      `Company: ${companyName}\nRole: ${role.title}\nResume Text:\n${resumeText.slice(0, 8000)}`
    );

    if (parsed) {
      const resolvedName = parsed.candidateName?.trim() || fullName;
      const resolvedFirst = getFirstName(resolvedName);
      if (parsed.headline) headline = parsed.headline;
      if (Array.isArray(parsed.activelyLookedForSkills) && parsed.activelyLookedForSkills.length > 0) {
        activelyLookedForSkills = parsed.activelyLookedForSkills.slice(0, 10);
      }
      if (Array.isArray(parsed.criticalWinningPoints) && parsed.criticalWinningPoints.length > 0) {
        criticalWinningPoints = parsed.criticalWinningPoints.slice(0, 5);
      }
      if (Array.isArray(parsed.standoutProjects) && parsed.standoutProjects.length > 0) {
        standoutProjects = parsed.standoutProjects.slice(0, 3);
      }
      if (Array.isArray(parsed.experienceHighlights) && parsed.experienceHighlights.length > 0) {
        experienceHighlights = parsed.experienceHighlights.slice(0, 5);
      }
      if (parsed.educationSummary) educationSummary = parsed.educationSummary;
      if (parsed.recruiterHook) recruiterHook = parsed.recruiterHook;

      return {
        companyName,
        roleId: role.id,
        roleTitle: role.title,
        candidateName: resolvedName,
        headline,
        displayBanner: `${resolvedFirst} got hired by ${companyName}. Check out how they made it`,
        activelyLookedForSkills,
        criticalWinningPoints,
        standoutProjects,
        experienceHighlights,
        educationSummary,
        resumeBlueprint: {
          estimatedAtsScore: Math.max(ats.overallScore, 84),
          sectionOrder: ats.sectionsFound.length > 0 ? ats.sectionsFound : role.mustHaveSections,
          keyMetricsUsed: metricsUsed,
          recruiterHook,
        },
        rawResumePreview: resumeText.slice(0, 1600),
      };
    }
  }

  return {
    companyName,
    roleId: role.id,
    roleTitle: role.title,
    candidateName: fullName,
    headline,
    displayBanner: `${firstName} got hired by ${companyName}. Check out how they made it`,
    activelyLookedForSkills,
    criticalWinningPoints,
    standoutProjects,
    experienceHighlights,
    educationSummary,
    resumeBlueprint: {
      estimatedAtsScore: Math.max(ats.overallScore, 82),
      sectionOrder: ats.sectionsFound.length > 0 ? ats.sectionsFound : role.mustHaveSections,
      keyMetricsUsed: metricsUsed,
      recruiterHook,
    },
    rawResumePreview: resumeText.slice(0, 1600),
  };
}
