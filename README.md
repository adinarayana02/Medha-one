# Medha-One — AI Interview Preparation & Career Intelligence Platform

> **"Prepare Smarter. Think Better. Perform Better."**  
> *Your Intelligence Partner for Career Growth.*

Medha-One is an enterprise-grade SaaS platform designed to help students, developers, and experienced engineering professionals prepare for technical interviews, deconstruct complex algorithmic problems, master system design architectures, and achieve career readiness.

---

## 🏛 Architecture Overview

The platform is architected as a modular monorepo supporting web, backend, and cross-platform desktop clients with zero business logic duplication:

```mermaid
graph TD
    ClientWeb["Web Application (Next.js 14 App Router)"] --> API["FastAPI Backend (api.medha-one.com)"]
    ClientDesktop["Desktop Application (Electron)"] --> API
    API --> OpenRouter["OpenRouter Multi-Tier AI Registry (Claude 3.5 / GPT-4o / Gemini)"]
    API --> Razorpay["Razorpay / Stripe Payment Webhooks"]
    API --> DB[("PostgreSQL / SQLite with SQLAlchemy 2")]
    API --> Redis[("Redis Caching & Lock Store")]
```

### 1. `apps/web` (Frontend Web Application)
- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling & Aesthetics:** Tailwind CSS with Natively-inspired editorial SaaS design system (`#F8F6FC` primary canvas, `#F1EDF9` secondary surface, `#8B70D6` royal lavender accent, Playfair Display serif typography accents)
- **Animation & Transitions:** Framer Motion & CSS hardware-accelerated transitions
- **Key Modules:**
  - **Public Editorial Website:** Hero with live interactive mode switcher, verifiable metrics, 5 deep-dive feature blocks, 9 interview tracks explorer, candidates testimonials, pricing tiers, accessible accordion FAQ, and compliance footers.
  - **Authentication:** JWT session management, login, registration with password reveal and strength meter, forgot password flow.
  - **User Workspaces (`/app`):**
    - **Dashboard Overview (`/app`):** Quota gauge, readiness index, streak tracker, quick launch cards, and recent activity feed.
    - **AI Mock Interview (`/app/interview`):** 9 specialized tracks, live question generator, speech-to-text recording simulation, and STAR framework response evaluator (Clarity, Technical Depth, STAR Score, Strengths, Recommendations, Benchmark Answer).
    - **Question Analysis (`/app/analyze`):** Algorithmic pattern recognition, intuition synthesis, step-by-step optimal strategy, Big-O complexity comparison table, edge case checklists, and syntax-highlighted code.
    - **Coding Practice (`/app/coding`):** Multi-language interactive IDE (Python, JavaScript, TypeScript, Java, SQL), test case runner with actual vs expected outputs, and AI code review inspector.
    - **Resume Intelligence (`/app/resume`):** ATS keyword match scoring, gap analysis, and personalized question formulation based on candidate projects.
    - **Practice History (`/app/history`):** Complete searchable audit log with filter tabs and detailed evaluation modal.
    - **Plans & Billing (`/app/billing`):** Active plan management, usage progress bar, Razorpay test checkout modal, and invoice downloads.
    - **Account Settings (`/app/settings`):** Profile details, AI model router selector, and Electron Desktop Sync token generator.
    - **Admin Control Center (`/app/admin`):** Platform KPIs, user management table with credit allocation, and live AI streaming telemetry logs.

### 2. `apps/api` (Centralized Backend Engine)
- **Framework:** Python 3.12+, FastAPI, Pydantic v2
- **ORM & Database:** Supabase PostgreSQL & REST Service Layer (`SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`) with async SQLAlchemy 2.0 (`aiosqlite` / `asyncpg`)
- **Authentication & Security:** Supabase Auth, Passlib (Bcrypt), PyJWT, Role-Based Access Control (`user`, `admin`)
- **AI Service Layer:** OpenRouter API abstraction with Gemini & Claude model fallback, token usage logging, and credit deduction
- **Payment Gateway:** Razorpay payment verification with HMAC-SHA256 signature validation and subscription lifecycle management
- **Desktop Parity:** Direct API compatibility with Medha-One Electron desktop application using shared bearer tokens

---

## ⚡ Supabase Configuration & Keys

The application uses **Supabase** for database persistence, real-time auth, and user subscription state:

| Parameter | Value | Location |
| :--- | :--- | :--- |
| **Project URL** | `https://orjajmwdyzmqatphowxg.supabase.co` | Frontend & Backend `.env` |
| **Publishable Key** | `sb_publishable_QAzFabemdRHCW2NM6Xgc7Q_HxBi5aNZ` | `apps/web/.env.local` |
| **Secret Service Key** | `<YOUR_SUPABASE_SECRET_KEY>` *(set in `apps/api/.env`, never commit)* | `apps/api/.env` (Backend only) |
| **JWKS Endpoint** | `https://orjajmwdyzmqatphowxg.supabase.co/auth/v1/.well-known/jwks.json` | Token verification |
| **SQL Schema** | `supabase/schema.sql` | Ready to run in Supabase SQL editor |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Windows 32-bit & 64-bit)
- Python 3.11+
- Git

### 1. Running the FastAPI Backend
```bash
cd apps/api

# Create & activate virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1  # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Run database initialization and test suite
$env:PYTHONPATH="."
pytest tests/test_api.py -v -p no:asyncio

# Start development server on port 8000
uvicorn app.main:app --reload --port 8000
```
- API Documentation (Swagger UI): `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 2. Running the Next.js Frontend
```bash
cd apps/web

# Install dependencies
npm install

# Build production bundle
npm run build

# Start production server on port 3000
npm run start
```
- Marketing Website: `http://localhost:3000`
- User Dashboard: `http://localhost:3000/app`
- AI Interview Workspace: `http://localhost:3000/app/interview`
- Pricing & Subscriptions: `http://localhost:3000/pricing`

---

