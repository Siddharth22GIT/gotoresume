export interface RoleDefinition {
  id: string;
  title: string;
  category: string;
  tagline: string;
  coreSkills: string[];
  bonusSkills: string[];
  actionVerbs: string[];
  keyMetricsHint: string;
  mustHaveSections: string[];
}

export interface CreditPack {
  id: 'pack_5' | 'pack_10';
  name: string;
  priceInr: number;
  checks: number;
  badge?: string;
  description: string;
}

export const CREDIT_PACKS: CreditPack[] = [
  {
    id: 'pack_5',
    name: 'Booster Pack',
    priceInr: 99,
    checks: 5,
    description: 'Add 5 full ATS & role-intelligence checks to your balance.',
  },
  {
    id: 'pack_10',
    name: 'Pro Career Pack',
    priceInr: 149,
    checks: 10,
    badge: 'Best Value • ₹14.9/check',
    description: 'Add 10 full ATS & role-intelligence checks to your balance.',
  },
];

export const ROLES: RoleDefinition[] = [
  {
    id: 'software-engineer',
    title: 'Software Engineer (SDE)',
    category: 'Engineering',
    tagline: 'DSA, system design, scalable services & production reliability',
    coreSkills: [
      'data structures',
      'algorithms',
      'system design',
      'git',
      'rest api',
      'sql',
      'typescript',
      'javascript',
      'python',
      'java',
      'c++',
      'unit testing',
      'ci/cd',
      'docker',
    ],
    bonusSkills: [
      'kubernetes',
      'redis',
      'kafka',
      'microservices',
      'aws',
      'graphql',
      'distributed systems',
      'prometheus',
      'terraform',
    ],
    actionVerbs: [
      'architected',
      'engineered',
      'optimized',
      'reduced',
      'scaled',
      'automated',
      'implemented',
      'refactored',
      'deployed',
      'accelerated',
    ],
    keyMetricsHint: 'Latency reductions (ms/%), QPS/throughput, uptime %, test coverage %, build time saved',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
  {
    id: 'fullstack-developer',
    title: 'Full-Stack Developer',
    category: 'Engineering',
    tagline: 'End-to-end web apps, APIs, databases & cloud deployment',
    coreSkills: [
      'react',
      'next.js',
      'typescript',
      'javascript',
      'node.js',
      'express',
      'postgresql',
      'mongodb',
      'rest api',
      'tailwind css',
      'html',
      'css',
      'git',
      'authentication',
    ],
    bonusSkills: [
      'prisma',
      'graphql',
      'redis',
      'docker',
      'vercel',
      'aws',
      'ci/cd',
      'playwright',
      'jest',
      'websockets',
    ],
    actionVerbs: [
      'built',
      'shipped',
      'integrated',
      'designed',
      'optimized',
      'migrated',
      'secured',
      'launched',
      'streamlined',
    ],
    keyMetricsHint: 'Lighthouse/Core Web Vitals, conversion lift %, API response time, active users served',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    category: 'Engineering',
    tagline: 'React/Next.js, state management, performance & accessibility',
    coreSkills: [
      'react',
      'next.js',
      'typescript',
      'javascript',
      'html5',
      'css3',
      'tailwind css',
      'responsive design',
      'state management',
      'redux',
      'accessibility',
      'git',
      'rest api',
    ],
    bonusSkills: [
      'framer motion',
      'webpack',
      'vite',
      'storybook',
      'jest',
      'cypress',
      'playwright',
      'web vitals',
      'graphql',
      'ssr',
    ],
    actionVerbs: [
      'crafted',
      'improved',
      'accelerated',
      'architected',
      'migrated',
      'implemented',
      'enhanced',
      'reduced',
    ],
    keyMetricsHint: 'Bundle size reduction %, LCP/CLS scores, accessibility compliance, UI reuse %',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    category: 'Engineering',
    tagline: 'APIs, distributed databases, caching, queues & security',
    coreSkills: [
      'node.js',
      'python',
      'java',
      'go',
      'sql',
      'postgresql',
      'mongodb',
      'rest api',
      'redis',
      'docker',
      'authentication',
      'microservices',
      'git',
    ],
    bonusSkills: [
      'kafka',
      'rabbitmq',
      'kubernetes',
      'grpc',
      'aws',
      'nginx',
      'ci/cd',
      'rate limiting',
      'observability',
    ],
    actionVerbs: [
      'engineered',
      'scaled',
      'optimized',
      'hardened',
      'automated',
      'designed',
      'partitioned',
      'reduced',
    ],
    keyMetricsHint: 'P99 latency, DB query speedup, requests/sec, error rate drop, cost savings',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
  {
    id: 'data-scientist-ml',
    title: 'Data Scientist / ML Engineer',
    category: 'Data & AI',
    tagline: 'Python, ML/DL models, feature engineering & production inference',
    coreSkills: [
      'python',
      'sql',
      'machine learning',
      'deep learning',
      'pandas',
      'numpy',
      'scikit-learn',
      'pytorch',
      'tensorflow',
      'statistics',
      'feature engineering',
      'data visualization',
    ],
    bonusSkills: [
      'llm',
      'rag',
      'transformers',
      'mlflow',
      'spark',
      'airflow',
      'fastapi',
      'docker',
      'a/b testing',
      'aws sagemaker',
    ],
    actionVerbs: [
      'trained',
      'evaluated',
      'deployed',
      'modeled',
      'improved',
      'engineered',
      'benchmarked',
      'automated',
    ],
    keyMetricsHint: 'F1/AUC/RMSE improvement, inference latency, revenue/retention lift, dataset scale',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    category: 'Product',
    tagline: 'Roadmaps, user research, PRDs, A/B experiments & GTM impact',
    coreSkills: [
      'product strategy',
      'roadmap',
      'prd',
      'user research',
      'a/b testing',
      'sql',
      'analytics',
      'agile',
      'scrum',
      'stakeholder management',
      'kpi',
      'go-to-market',
    ],
    bonusSkills: [
      'mixpanel',
      'amplitude',
      'figma',
      'jira',
      'funnel optimization',
      'pricing',
      'b2b saas',
      'ai product',
    ],
    actionVerbs: [
      'launched',
      'spearheaded',
      'prioritized',
      'drove',
      'increased',
      'defined',
      'aligned',
      'validated',
    ],
    keyMetricsHint: 'DAU/MAU growth %, retention lift, ARR impact, activation rate, cycle time reduction',
    mustHaveSections: ['experience', 'skills', 'education'],
  },
  {
    id: 'devops-cloud-engineer',
    title: 'DevOps / Cloud Engineer',
    category: 'Infrastructure',
    tagline: 'Kubernetes, Terraform, CI/CD pipelines, AWS/GCP & SRE',
    coreSkills: [
      'aws',
      'docker',
      'kubernetes',
      'terraform',
      'ci/cd',
      'github actions',
      'linux',
      'bash',
      'python',
      'monitoring',
      'networking',
      'git',
    ],
    bonusSkills: [
      'prometheus',
      'grafana',
      'ansible',
      'helm',
      'gcp',
      'azure',
      'argocd',
      'istio',
      'incident response',
    ],
    actionVerbs: [
      'automated',
      'provisioned',
      'hardened',
      'migrated',
      'orchestrated',
      'reduced',
      'monitored',
      'streamlined',
    ],
    keyMetricsHint: 'MTTR reduction, deployment frequency, cloud cost savings %, SLA uptime %',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    category: 'Design',
    tagline: 'Figma, design systems, user flows, prototyping & usability testing',
    coreSkills: [
      'figma',
      'wireframing',
      'prototyping',
      'user research',
      'design systems',
      'usability testing',
      'information architecture',
      'interaction design',
      'accessibility',
      'responsive design',
    ],
    bonusSkills: [
      'framer',
      'adobe xd',
      'html',
      'css',
      'design tokens',
      'micro-interactions',
      'wcag',
    ],
    actionVerbs: [
      'designed',
      'redesigned',
      'conducted',
      'prototyped',
      'standardized',
      'improved',
      'collaborated',
      'validated',
    ],
    keyMetricsHint: 'Task completion rate %, SUS score, conversion uplift, design-to-dev handoff speed',
    mustHaveSections: ['experience', 'projects', 'skills', 'education'],
  },
];

export interface SubScores {
  keywordMatch: number;
  impactMetrics: number;
  formattingParseability: number;
  roleAlignment: number;
}

export interface BulletImprovement {
  original: string;
  improved: string;
  reason: string;
}

export interface AtsAnalysisResult {
  overallScore: number;
  verdict: 'ATS Ready' | 'Strong Contender' | 'Needs Optimization' | 'High Rejection Risk';
  roleId: string;
  roleTitle: string;
  subScores: SubScores;
  matchedCoreSkills: string[];
  missingCoreSkills: string[];
  matchedBonusSkills: string[];
  missingBonusSkills: string[];
  sectionsFound: string[];
  sectionsMissing: string[];
  wordCount: number;
  quantifiedBulletsCount: number;
  totalBulletsCount: number;
  strengths: string[];
  criticalFixes: string[];
  intelligentSuggestions: string[];
  bulletImprovements: BulletImprovement[];
  formattingWarnings: string[];
  extractedName: string;
  engineUsed: 'groq+deterministic' | 'deterministic';
}

export interface ShortlistedProfile {
  id: string;
  companyName: string;
  roleId: string;
  roleTitle: string;
  candidateName: string;
  headline: string;
  displayBanner: string; // e.g., "Ayush got hired by Microsoft. Check out how he made it"
  activelyLookedForSkills: string[];
  criticalWinningPoints: string[];
  standoutProjects: Array<{
    title: string;
    impact: string;
    techStack: string[];
  }>;
  experienceHighlights: string[];
  educationSummary: string;
  resumeBlueprint: {
    estimatedAtsScore: number;
    sectionOrder: string[];
    keyMetricsUsed: string[];
    recruiterHook: string;
  };
  rawResumePreview: string;
  createdAt: string;
}

export interface SavedResumeInfo {
  fileName: string;
  fileType: string;
  extractedText: string;
  wordCount: number;
  updatedAt: string;
}

export interface AtsHistoryItem {
  id: string;
  roleId: string;
  roleTitle: string;
  fileName: string;
  overallScore: number;
  verdict: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  checksRemaining: number;
  totalChecksUsed: number;
  savedResume: SavedResumeInfo | null;
  history: AtsHistoryItem[];
  createdAt: string;
}
