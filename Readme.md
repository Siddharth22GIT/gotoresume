# 🚀 Uniqly

**AI-powered professional document platform (Beta)**

Uniqly is a career-focused SaaS platform that helps students and working professionals create **high-quality professional documents** using **structured templates + AI** — fast, consistent, and ready to send.

---

## ✨ What is Uniqly?

Writing resumes, cover letters, and professional emails is stressful and time-consuming.

Uniqly solves this by:

- collecting minimal user context  
- applying structured, professional templates  
- using AI (coming soon) to generate **polished, job-ready documents**

> **Context in → Professional document out.**

No guides.  
No samples.  
Just final, usable documents.

---

## 🎯 Current Beta Scope

Uniqly currently supports the following document categories (UI ready):

- Resume / CV  
- Cover Letter  
- Job Application Email  
- HR / Recruiter Follow-up Email  
- LinkedIn “About” Section  
- Referral Request Email  

More document types will be added progressively.

---

## 🔐 Authentication (Completed)

Uniqly has a fully working authentication system:

- Google OAuth 2.0 login & signup  
- Secure sessions using Passport.js  
- MongoDB user storage  
- Dashboard access after login  
- Logout functionality  

This forms the foundation for personalized documents and saved history.

---

## 🧠 How It Will Work (Upcoming Flow)

1. User logs in with Google  
2. User selects a document type from the dashboard  
3. User provides role-specific context (skills, experience, tone, etc.)  
4. Uniqly applies a structured template  
5. AI generates a **ready-to-send professional document**  
6. User can edit, regenerate, copy, or save  

---

## 🏗️ Tech Stack

### Frontend (Current)

- HTML  
- CSS  
- Vanilla JavaScript  

*(React + Tailwind planned in next phase)*  

### Backend

- Node.js  
- Express.js  
- Passport.js (Google OAuth)  

### Database

- MongoDB Atlas  

### Authentication

- Google OAuth 2.0  
- Express Sessions  

### AI Layer (Planned)

- OpenAI / LLM API  
- Template + Prompt hybrid engine  

---

## 📂 Current Project Structure

uniqly/
├── client/ # Static frontend
│ ├── index.html
│ ├── login.html
│ ├── signup.html
│ └── dashboard.html
│
├── server/ # Express backend
│ ├── .env # Environment variables (ignored by git)
│ ├── package.json
│ └── src/
│ ├── index.js # Bootstrap (loads env first)
│ ├── server.js # Server entry
│ ├── app.js # Express + sessions + passport
│ │
│ ├── config/
│ │ ├── db.js
│ │ └── passport.js
│ │
│ ├── routes/
│ │ ├── auth.routes.js
│ │ └── user.routes.js
│ │
│ └── models/
│ └── User.model.js
│
└── README.md

### 🔐 Security Notes

.env is ignored using .gitignore

Google secrets are never committed

Sessions are securely handled using Passport + Express Session

### 🚧 Roadmap
## Phase 1 – Beta (Current)

✅ Google OAuth authentication

✅ User database (MongoDB)

✅ Professional dashboard UI

⏳ Protect dashboard route

⏳ Display user profile (name, avatar)

## Phase 2 – Core Product

Resume / Email / Cover Letter generators

Context input forms

Template system

AI integration (OpenAI / LLM)

Save generated documents

User history dashboard

## Phase 3 – Advanced

Resume upload & parsing

PDF / DOCX export

Tone & style controls

Multi-language support

Chrome extension

Team & enterprise features

### 📌 Vision

Uniqly is not a writing guide.

It is a professional output engine — designed to support people across their entire career journey.

From first internship…
to job switches…
to senior leadership.

### 🤝 Contributing

Uniqly is in early development.

Feedback, ideas, and contributions are welcome.

Fork the repo

Create a feature branch

Submit a pull request

### 🧠 Founder Note

This project is being built step-by-step as a real startup product —
focusing first on authentication, structure, and reliability,
before scaling into full AI document generation.