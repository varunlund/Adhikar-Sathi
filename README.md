# ADHIKAAR SAATHI (अधिकार साथी)
> **“Know Your Adhikaar. Discover What You Deserve.”**

ADHIKAAR SAATHI is a responsive, full-stack welfare discovery web application that empowers Indian citizens to identify relevant central and state government schemes, scholarships, farming subsidies, and welfare benefits without wading through hundreds of complex government portals.

---

## 🏛️ Key Features

1. **Dual Entry Points on Home Page:**
   - **Type Your Requirement:** Natural language requirement discovery supporting Indian English, Hindi, Hinglish, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, and Punjabi.
   - **Speak Your Requirement:** Interactive two-way voice workflow with real-time speech-to-text, audio wave detection, text-to-speech synthesized questions in regional languages, repeat, edit, and typed fallback.
2. **Deterministic TypeScript Eligibility Engine:**
   - Evaluates citizen profiles deterministically against explicit rule configurations (Age boundaries, Gender restrictions, Domicile state criteria, Family income ceilings, Social caste categories, Student status, Land holdings).
   - Returns clear, transparent verdicts:
     - `LIKELY_ELIGIBLE` (with exact matched rules)
     - `MORE_INFO_REQUIRED` (with exact missing parameters)
     - `DOES_NOT_MATCH` (with exact disbarment criteria)
   - **Zero AI Hallucination:** Gemini is never permitted to determine eligibility—all decisions are strictly computed by the deterministic TypeScript engine.
3. **Multimodal Document Upload & Verification (Option B):**
   - Supports uploading Aadhaar Cards, Income Certificates (Aay Praman Patra), Marksheets, and Ration Cards.
   - Server-side Gemini 3.8 Flash multimodal OCR extraction.
   - Editable verification table allowing citizens to review, edit, and confirm extracted data before eligibility matching.
4. **Dedicated AI Citizen Assistant (Sawaal Saathi):**
   - Separate conversational helpline for general queries: Direct Benefit Transfer (DBT), NPCI Aadhaar seeding, obtaining Tehsil certificates, PFMS tracking, and scholarship timelines.
   - Clearly disclaims that it provides advisory guidance and cannot guarantee government sanctions.
5. **Verified Scheme Repository:**
   - Detailed dossiers for Centrally Sponsored & State schemes (NSP Post-Matric, PM-Kisan, Ayushman Bharat PM-JAY, PMAY-G, PM Vishwakarma, Sukanya Samriddhi, UP Post-Matric, Maharashtra MahaDBT, PM SVANidhi, NMMSS).
   - Official direct portal application links, step-by-step procedures, required document checklists, and verification dates.
6. **Citizen Dashboard & CSC Slip Print:**
   - Bookmarked schemes and saved citizen profiles.
   - Printable slip formatted for Jan Seva Kendra / Common Service Centre (CSC) operators.

---

## 💻 Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide Icons, Motion.
- **Backend:** Express API server (`server.ts`) with Vite middleware.
- **AI Engine:** Google Gemini API (`@google/genai` with model `gemini-3.8-flash`) accessed strictly server-side.
- **Database:** Supabase PostgreSQL with Row Level Security (RLS).
- **Authentication:** Supabase Auth with guest demonstration mode fallback.
- **Storage:** Supabase Storage for private document uploads.
- **Eligibility Engine:** Deterministic TypeScript rule evaluator (`src/engine/eligibilityEngine.ts`).

---

## 🚀 Local Development Setup

### 1. Prerequisites
- Node.js 20+ installed
- npm or pnpm

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```
Populate the values:
```env
GEMINI_API_KEY="your-google-gemini-api-key"
PORT=3000

# Optional Supabase credentials (App runs in Demonstration Mode if omitted):
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="eyJhbGci..."
```

### 4. Run the Full-Stack Dev Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Supabase PostgreSQL Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Run the migration script in:
   ```
   supabase/migrations/20261024_init.sql
   ```
   This creates:
   - `public.schemes` (with public read RLS policy)
   - `public.user_profiles` (with user-isolated RLS policy)
   - `public.saved_schemes` (with user-isolated RLS policy)
   - `public.eligibility_audits` (with audit trail RLS policy)
4. Run the seed script in:
   ```
   supabase/seed.sql
   ```
5. Copy your **Project URL** and **anon public key** from *Project Settings → API* into `.env`.

---

## ☁️ Google Cloud Run Deployment

ADHIKAAR SAATHI is structured for one-command container deployment to Google Cloud Run.

### 1. Build the production assets
```bash
npm run build
```

### 2. Deploy using Google Cloud CLI
```bash
gcloud run deploy adhikaar-saathi \
  --source . \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY="YOUR_KEY",SUPABASE_URL="YOUR_URL",SUPABASE_ANON_KEY="YOUR_ANON_KEY"
```

### Dockerfile (for custom containers)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run build
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
```

---

## 🔒 Privacy & Security

- **Server-Side AI Access:** Gemini API keys are never exposed in browser bundles or client code.
- **Document Privacy:** Uploaded documents are processed in memory on the server for OCR field extraction. Full identity numbers (12-digit Aadhaar / bank accounts) are masked and never persisted.
- **Row-Level Security (RLS):** Supabase PostgreSQL policies guarantee that citizens cannot read or alter other citizens' saved schemes or profile data.
- **Transparent Disclaimer:** The platform prominently reminds citizens that all results are advisory and that formal sanction decisions remain with the respective government department.
