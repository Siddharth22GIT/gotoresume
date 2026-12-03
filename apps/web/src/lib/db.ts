import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose, { Schema, Model } from 'mongoose';
import { AtsHistoryItem, PublicUser, SavedResumeInfo, ShortlistedProfile } from '@gotoresume/shared';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  checksRemaining: number;
  totalChecksUsed: number;
  savedResume: SavedResumeInfo | null;
  history: AtsHistoryItem[];
  payments: Array<{
    id: string;
    packId: string;
    amountInr: number;
    checksAdded: number;
    provider: string;
    status: string;
    createdAt: string;
  }>;
  otpHash?: string | null;
  otpExpiresAt?: string | null;
  createdAt: string;
}

const SEED_SHORTLISTED: ShortlistedProfile[] = [
  {
    id: 'seed-ayush-microsoft',
    companyName: 'Microsoft',
    roleId: 'software-engineer',
    roleTitle: 'Software Engineer (SDE)',
    candidateName: 'Ayush Sharma',
    headline: 'SDE-1 Shortlisted at Microsoft • Distributed Systems & Cloud',
    displayBanner: 'Ayush got hired by Microsoft. Check out how they made it',
    activelyLookedForSkills: [
      'Data Structures',
      'Algorithms',
      'System Design',
      'C++',
      'TypeScript',
      'Docker',
      'Kubernetes',
      'Redis',
      'SQL',
    ],
    criticalWinningPoints: [
      'Quantified every backend bullet with latency & throughput numbers (e.g., 42% P99 latency drop).',
      'Highlighted 2 production-grade projects with real user scale rather than 5 toy clones.',
      'Clean single-column ATS format with zero tables/icons — 94% parser readability.',
      'Explicitly demonstrated ownership: "Architected", "Scaled", "Reduced" at the start of bullets.',
    ],
    standoutProjects: [
      {
        title: 'Distributed Rate Limiter & API Gateway',
        impact: 'Handled 12,000+ req/sec with <4ms overhead using Redis sliding window & Go.',
        techStack: ['Go', 'Redis', 'Docker', 'Prometheus'],
      },
      {
        title: 'Real-Time Collaborative Code Runner',
        impact: 'Reduced container cold-start latency by 58% via pre-warmed sandbox pools.',
        techStack: ['TypeScript', 'Node.js', 'WebSockets', 'Kubernetes'],
      },
    ],
    experienceHighlights: [
      'Engineered an asynchronous event pipeline processing 1.4M+ daily events with 99.95% uptime.',
      'Optimized PostgreSQL composite indexes, cutting heavy reporting query time from 2.3s to 180ms.',
      'Automated CI/CD smoke tests in GitHub Actions, reducing release regressions by 35%.',
    ],
    educationSummary: 'B.Tech in Computer Science & Engineering • CGPA 8.9/10',
    resumeBlueprint: {
      estimatedAtsScore: 93,
      sectionOrder: ['Summary', 'Experience', 'Projects', 'Skills', 'Education'],
      keyMetricsUsed: ['42% P99 latency drop', '12,000+ req/sec', '58% faster cold-start', '1.4M+ daily events'],
      recruiterHook: 'Microsoft recruiters look for systems depth + measurable scale in under 15 seconds.',
    },
    rawResumePreview:
      'AYUSH SHARMA\nSoftware Engineer | C++, TypeScript, Distributed Systems\nEXPERIENCE: Engineered async event pipeline (1.4M+ daily events, 99.95% uptime)...',
    createdAt: new Date('2026-02-15T10:00:00Z').toISOString(),
  },
  {
    id: 'seed-priya-google',
    companyName: 'Google',
    roleId: 'fullstack-developer',
    roleTitle: 'Full-Stack Developer',
    candidateName: 'Priya Nair',
    headline: 'Full-Stack Engineer Shortlisted at Google • Web Perf & Next.js',
    displayBanner: 'Priya got hired by Google. Check out how they made it',
    activelyLookedForSkills: [
      'React',
      'Next.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'Web Vitals',
      'Accessibility',
      'GraphQL',
    ],
    criticalWinningPoints: [
      'Showcased Core Web Vitals improvements (LCP from 3.4s to 1.1s) — Google loves measurable UX impact.',
      'Included accessibility (WCAG AA) and automated E2E testing (Playwright) alongside feature delivery.',
      'Balanced frontend architecture with backend API & caching ownership.',
    ],
    standoutProjects: [
      {
        title: 'Edge-Cached Design & Docs Platform',
        impact: 'Served 45k monthly active users with 99/100 Lighthouse performance score.',
        techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
      },
    ],
    experienceHighlights: [
      'Architected a micro-frontend shell reducing bundle size by 38% across 4 product teams.',
      'Built GraphQL persisted queries and Redis caching, cutting API p95 response time by 61%.',
    ],
    educationSummary: 'B.E. in Information Technology • CGPA 9.1/10',
    resumeBlueprint: {
      estimatedAtsScore: 91,
      sectionOrder: ['Experience', 'Projects', 'Skills', 'Education'],
      keyMetricsUsed: ['LCP 3.4s -> 1.1s', '38% bundle reduction', '45k MAU', '61% faster API'],
      recruiterHook: 'Google values engineering rigor, web performance metrics, and accessibility.',
    },
    rawResumePreview:
      'PRIYA NAIR\nFull-Stack Developer | React, Next.js, TypeScript, Node.js\nEXPERIENCE: Architected micro-frontend shell reducing bundle size by 38%...',
    createdAt: new Date('2026-02-18T10:00:00Z').toISOString(),
  },
  {
    id: 'seed-rohan-razorpay',
    companyName: 'Razorpay',
    roleId: 'backend-developer',
    roleTitle: 'Backend Developer',
    candidateName: 'Rohan Verma',
    headline: 'Backend Engineer Shortlisted at Razorpay • High-Throughput Payments',
    displayBanner: 'Rohan got hired by Razorpay. Check out how they made it',
    activelyLookedForSkills: [
      'Go',
      'Node.js',
      'PostgreSQL',
      'Redis',
      'Kafka',
      'Microservices',
      'REST API',
      'Docker',
      'Rate Limiting',
    ],
    criticalWinningPoints: [
      'Emphasized idempotency, distributed locks, and zero-downtime DB migrations — critical for FinTech.',
      'Every bullet explicitly mentions failure handling, concurrency, or cost optimization.',
    ],
    standoutProjects: [
      {
        title: 'Idempotent Ledger & Webhook Dispatcher',
        impact: 'Guaranteed exactly-once payment state transitions across 80k+ simulated txns/hr.',
        techStack: ['Go', 'PostgreSQL', 'Kafka', 'Redis'],
      },
    ],
    experienceHighlights: [
      'Designed exponential backoff webhook retry engine, improving delivery reliability from 94% to 99.92%.',
      'Reduced AWS RDS compute spend by 28% via read-replica routing and query batching.',
    ],
    educationSummary: 'B.Tech in Computer Science • NIT',
    resumeBlueprint: {
      estimatedAtsScore: 90,
      sectionOrder: ['Experience', 'Projects', 'Skills', 'Education'],
      keyMetricsUsed: ['80k+ txns/hr', '99.92% delivery', '28% infra cost drop'],
      recruiterHook: 'FinTech teams prioritize reliability, idempotency, and database mastery.',
    },
    rawResumePreview:
      'ROHAN VERMA\nBackend Engineer | Go, PostgreSQL, Kafka, Redis\nEXPERIENCE: Designed idempotent webhook engine with 99.92% delivery reliability...',
    createdAt: new Date('2026-02-20T10:00:00Z').toISOString(),
  },
  {
    id: 'seed-ananya-amazon',
    companyName: 'Amazon',
    roleId: 'data-scientist-ml',
    roleTitle: 'Data Scientist / ML Engineer',
    candidateName: 'Ananya Gupta',
    headline: 'ML Engineer Shortlisted at Amazon • RecSys & LLM Evaluation',
    displayBanner: 'Ananya got hired by Amazon. Check out how they made it',
    activelyLookedForSkills: [
      'Python',
      'PyTorch',
      'SQL',
      'Machine Learning',
      'Feature Engineering',
      'A/B Testing',
      'LLM',
      'RAG',
      'FastAPI',
    ],
    criticalWinningPoints: [
      'Tied every ML model directly to business KPIs (CTR +6.4%, revenue lift, inference latency <45ms).',
      'Showed production deployment (FastAPI + Docker) rather than just Jupyter notebook experiments.',
    ],
    standoutProjects: [
      {
        title: 'Hybrid Semantic Search & RAG Reranker',
        impact: 'Improved retrieval MRR@10 by 19% while keeping p95 inference under 42ms.',
        techStack: ['Python', 'PyTorch', 'FastAPI', 'Docker'],
      },
    ],
    experienceHighlights: [
      'Built gradient-boosted churn prediction pipeline across 2.1M records, lifting retention by 4.8%.',
      'Designed automated offline/online A/B evaluation harness for ranking models.',
    ],
    educationSummary: 'M.Tech in AI & Data Science',
    resumeBlueprint: {
      estimatedAtsScore: 92,
      sectionOrder: ['Summary', 'Experience', 'Projects', 'Skills', 'Education'],
      keyMetricsUsed: ['+19% MRR@10', '<42ms p95', '2.1M records', '+4.8% retention'],
      recruiterHook: 'Amazon looks for applied ML that ships to production and moves customer metrics.',
    },
    rawResumePreview:
      'ANANYA GUPTA\nML Engineer | Python, PyTorch, RAG, FastAPI\nEXPERIENCE: Built churn pipeline on 2.1M records lifting retention by 4.8%...',
    createdAt: new Date('2026-02-22T10:00:00Z').toISOString(),
  },
];

// ---- Mongoose Models (used when MONGODB_URI is set) ----
const UserSchema = new Schema<UserRecord>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    checksRemaining: { type: Number, default: 3 },
    totalChecksUsed: { type: Number, default: 0 },
    savedResume: { type: Schema.Types.Mixed, default: null },
    history: { type: Schema.Types.Mixed, default: [] },
    payments: { type: Schema.Types.Mixed, default: [] },
    otpHash: { type: String, default: null },
    otpExpiresAt: { type: String, default: null },
    createdAt: { type: String, required: true },
  },
  { minimize: false }
);

const ShortlistedSchema = new Schema<ShortlistedProfile>({
  id: { type: String, required: true, unique: true, index: true },
  companyName: { type: String, required: true, index: true },
  roleId: { type: String, required: true, index: true },
  roleTitle: { type: String, required: true },
  candidateName: { type: String, required: true },
  headline: { type: String, required: true },
  displayBanner: { type: String, required: true },
  activelyLookedForSkills: { type: [String], default: [] },
  criticalWinningPoints: { type: [String], default: [] },
  standoutProjects: { type: Schema.Types.Mixed, default: [] },
  experienceHighlights: { type: [String], default: [] },
  educationSummary: { type: String, default: '' },
  resumeBlueprint: { type: Schema.Types.Mixed, required: true },
  rawResumePreview: { type: String, default: '' },
  createdAt: { type: String, required: true },
});

const UserModel: Model<UserRecord> =
  mongoose.models.User || mongoose.model<UserRecord>('User', UserSchema);
const ShortlistedModel: Model<ShortlistedProfile> =
  mongoose.models.ShortlistedProfile ||
  mongoose.model<ShortlistedProfile>('ShortlistedProfile', ShortlistedSchema);

let mongoConnected = false;
let adminSeeded = false;

async function buildDefaultAdminRecord(): Promise<UserRecord> {
  const passwordHash = await bcrypt.hash('220805', 10);
  return {
    id: 'admin-gotoresume-seed',
    name: 'Admin',
    email: 'admin@gotoresume.dev',
    passwordHash,
    role: 'admin',
    checksRemaining: 999,
    totalChecksUsed: 0,
    savedResume: null,
    history: [],
    payments: [],
    otpHash: null,
    otpExpiresAt: null,
    createdAt: new Date().toISOString(),
  };
}

async function ensureMongo(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return false;
  if (mongoConnected && mongoose.connection.readyState === 1) return true;
  await mongoose.connect(uri, { bufferCommands: false });
  mongoConnected = true;
  const count = await ShortlistedModel.countDocuments();
  if (count === 0) {
    await ShortlistedModel.insertMany(SEED_SHORTLISTED);
  }
  if (!adminSeeded) {
    const existingAdmin = await UserModel.findOne({ email: 'admin@gotoresume.dev' }).lean();
    if (!existingAdmin) {
      await UserModel.create(await buildDefaultAdminRecord());
    }
    adminSeeded = true;
  }
  return true;
}

// ---- Local JSON Fallback Store (when MONGODB_URI is not configured) ----
interface LocalDbShape {
  users: UserRecord[];
  shortlisted: ShortlistedProfile[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), '.data', 'db.json');

async function readLocalDb(): Promise<LocalDbShape> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as LocalDbShape;
    let dirty = false;
    if (!parsed.shortlisted || parsed.shortlisted.length === 0) {
      parsed.shortlisted = SEED_SHORTLISTED;
      dirty = true;
    }
    if (!parsed.users.some((u) => u.email === 'admin@gotoresume.dev')) {
      parsed.users.push(await buildDefaultAdminRecord());
      dirty = true;
    }
    if (dirty) {
      await writeLocalDb(parsed);
    }
    return parsed;
  } catch {
    const initial: LocalDbShape = {
      users: [await buildDefaultAdminRecord()],
      shortlisted: SEED_SHORTLISTED,
    };
    await writeLocalDb(initial);
    return initial;
  }
}

async function writeLocalDb(data: LocalDbShape): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export function toPublicUser(u: UserRecord): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    checksRemaining: u.checksRemaining,
    totalChecksUsed: u.totalChecksUsed,
    savedResume: u.savedResume,
    history: u.history ?? [],
    createdAt: u.createdAt,
  };
}

export const db = {
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (await ensureMongo()) {
      const doc = await UserModel.findOne({ email: normalized }).lean();
      return doc ? (doc as unknown as UserRecord) : null;
    }
    const local = await readLocalDb();
    return local.users.find((u) => u.email === normalized) ?? null;
  },

  async findUserById(id: string): Promise<UserRecord | null> {
    if (await ensureMongo()) {
      const doc = await UserModel.findOne({ id }).lean();
      return doc ? (doc as unknown as UserRecord) : null;
    }
    const local = await readLocalDb();
    return local.users.find((u) => u.id === id) ?? null;
  },

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: 'user' | 'admin';
  }): Promise<UserRecord> {
    const user: UserRecord = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role ?? 'user',
      checksRemaining: 3, // 3 free checks for every new user
      totalChecksUsed: 0,
      savedResume: null,
      history: [],
      payments: [],
      otpHash: null,
      otpExpiresAt: null,
      createdAt: new Date().toISOString(),
    };
    if (await ensureMongo()) {
      await UserModel.create(user);
      return user;
    }
    const local = await readLocalDb();
    local.users.push(user);
    await writeLocalDb(local);
    return user;
  },

  async updateUser(id: string, patch: Partial<UserRecord>): Promise<UserRecord | null> {
    if (await ensureMongo()) {
      const updated = await UserModel.findOneAndUpdate({ id }, { $set: patch }, { new: true }).lean();
      return updated ? (updated as unknown as UserRecord) : null;
    }
    const local = await readLocalDb();
    const idx = local.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    local.users[idx] = { ...local.users[idx], ...patch };
    await writeLocalDb(local);
    return local.users[idx];
  },

  async listShortlisted(roleId?: string): Promise<ShortlistedProfile[]> {
    if (await ensureMongo()) {
      const query = roleId ? { roleId } : {};
      const docs = await ShortlistedModel.find(query).sort({ createdAt: -1 }).lean();
      return docs as unknown as ShortlistedProfile[];
    }
    const local = await readLocalDb();
    const items = roleId
      ? local.shortlisted.filter((s) => s.roleId === roleId)
      : local.shortlisted;
    return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addShortlisted(
    profile: Omit<ShortlistedProfile, 'id' | 'createdAt'>
  ): Promise<ShortlistedProfile> {
    const record: ShortlistedProfile = {
      ...profile,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    if (await ensureMongo()) {
      await ShortlistedModel.create(record);
      return record;
    }
    const local = await readLocalDb();
    local.shortlisted.unshift(record);
    await writeLocalDb(local);
    return record;
  },
};
