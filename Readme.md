# 🚀 gotoresume

**Role-Precision ATS Resume Checker & Career Intelligence**

`gotoresume` helps candidates optimize their CVs/resumes for specific target roles with deep ATS scoring, actionable bullet rewrites, and saved profile resumes.

---

## ✨ Key Features

- **Role-Based ATS Scoring Engine (`@gotoresume/ats-engine`)**:
  - Evaluates resumes across **Keyword & Skill Match**, **Impact & Quantifiable Metrics**, **Formatting & Parseability**, and **Role Alignment**.
  - Supports deterministic deep parsing + **Groq LLM** (`llama-3.3-70b-versatile`) for intelligent role-specific suggestions and STAR/XYZ bullet rewrites.
- **Saved Profile Resume (`/profile`)**:
  - Upload your CV once and keep it saved on your profile so you never have to re-upload on subsequent logins — click **Update Resume** only when you want to replace it.
- **Freemium Credits & INR Top-Ups**:
  - **3 Free ATS Checks** on signup.
  - Recharge anytime with **₹99 (+5 checks)** or **₹149 (+10 checks)** via Razorpay (or built-in demo checkout when Razorpay keys are omitted).
- **Auth + Brevo OTP Password Reset**:
  - Email/password signup & login with HTTP-only JWT sessions, plus **Forgot Password** with 6-digit OTP delivery via **Brevo**.

---

## 🏗️ Monorepo Structure (Vercel-Only Deployment)

```text
├── apps/
│   └── web/                  # Next.js 15 App Router (UI + Serverless API Routes)
├── packages/
│   ├── ats-engine/           # Deterministic + Groq hybrid ATS & shortlisted resume parser
│   └── shared/               # Shared TypeScript types, role definitions & credit packs
├── vercel.json               # Vercel monorepo build configuration
└── .env.example              # Environment variables template
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env.local` (or configure in Vercel Project Settings):

- `MONGODB_URI` — MongoDB Atlas connection string *(optional locally; falls back to `.data/db.json` if omitted)*
- `JWT_SECRET` — Secret key for signing session cookies
- `GROQ_API_KEY` — Groq API key for AI bullet rewrites & deep resume intelligence
- `BREVO_API_KEY` & `BREVO_SENDER_EMAIL` — For sending Forgot Password OTP emails
- `ADMIN_SECRET` — Secret key for `/admin` shortlisted resume uploads
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Optional live INR payments (uses sandbox checkout if omitted)

---

## 🛠️ Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
