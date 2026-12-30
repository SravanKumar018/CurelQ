# MedPulse CRM — Medical CRM & Hospital Management System

A production-ready Next.js 15 + TypeScript + Tailwind CSS healthcare SaaS application featuring **4 role-based portals** (**Patient**, **Doctor**, **Nurse**, **Admin**) and integrated **multilingual AI Voice Calling** (**Sarvam AI + Twilio**).

Runs **immediately out of the box** with rich, realistic mock data (including sample patient **John Doe** with active condition **Chronic Sinusitis** and resolved condition **Sinus**, 24 patients, 6 doctors, 8 nurses, 18 beds, 12 lab reports, vitals, payments, webhook events, and AI call logs).

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use the **1-click Login Screen** or the **top-bar Role Switcher** (`Patient` / `Doctor` / `Nurse` / `Admin`) to demo all 4 portals seamlessly.

---

## Portals Included

1. **Patient Portal**
   - Open Health Summary (health index, vitals snapshot, active vs. resolved conditions, recent visits)
   - Medications & Daily Schedule (Morning / Afternoon / Night matrix synced from Doctor prescriptions)
   - Lab Reports (status badges, inline preview modal, one-click **Download as PDF** via `jsPDF`)
   - Appointments (upcoming/past visits + working **Book Appointment** flow)
   - Patient AI Care Assistant (interactive drawer + full tab with safe precautionary guidance & 1-click booking)

2. **Doctor Portal**
   - Dashboard & Triage Queues (**Emergency**, **Urgent**, **Lab Ready**, **Routine**)
   - Searchable Patient Roster (24 patients with language tags & AI Call button)
   - Detailed Patient Profile (active vs. resolved conditions, vitals trend chart, clinical timeline, attachments, lab reports viewer)
   - Prescriptions Module (create/edit/delete — synced live to Patient Portal)
   - AI Daily Summary (one-click shift report generator & copy button)
   - Internal Staff Chat (real-time multi-channel messaging across doctors/nurses/admin)

3. **Nurse Portal**
   - Ward, Bed & Room Management (interactive Grid & Table views with status controls)
   - Assigned Patients & Urgency list
   - Fast Vitals Entry Workspace (auto-synced to Doctor Profile & Patient Health Summary)
   - Daily Tasks Checklist (pending/completed toggle with completion timestamps + Add Task)
   - Today's Ward Visits & Doctor Rounds
   - Handover & Discharge Tracker

4. **Admin Portal**
   - Hospital Operations & Analytics (interactive **Recharts** hourly volume, 7-day trend, department load, and doctor performance table)
   - Financials & Billing (KPI cards, payments table, record payment modal, CSV export, financial audit logs)
   - Master Directories (full CRUD for **Patients**, **Doctors**, **Nurses**, and **Appointments**)
   - AI Calls & Webhook Dashboard (7-language Sarvam AI prompt config, live webhook event log with exact failure reasons, and Mock Mode test runner)
   - System & Audio Audit Logs (searchable compliance table with transcript snippets & CSV export)

---

## Connecting Supabase (Primary PostgreSQL Database)

1. Open your Supabase Dashboard → **SQL Editor** → paste and run [supabase/schema.sql](supabase/schema.sql).
2. Copy `.env.local.example` to `.env.local` and fill in your Supabase URL & keys:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase (Primary PostgreSQL Database)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Optional Firebase fallback (Firestore + Auth + Storage)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abcdef123456

# Sarvam AI (Multilingual Voice Agent)
SARVAM_API_KEY=your_sarvam_api_key

# Twilio Telephony (Incoming & Outgoing Calls)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+15005550006
```

3. Restart `npm run dev`, open the **Settings (gear icon)** modal in the top bar, and click **Seed Demo Data to Supabase** to upload all 15 tables with the starter hospital dataset.

## Supabase Auth & Protected Routes

This app uses `@supabase/ssr` with cookie-synced sessions, verified JWT claims (`supabase.auth.getClaims()`), and optional strict role enforcement across:
- **Public routes:** `/login`, `/signup`, `/auth/confirm`, `/auth/callback`, `/auth/error`, `/unauthorized`, `/api/health`, `/api/webhooks/twilio`, `/api/twilio/incoming`
- **Portal routes:** `/patient`, `/doctor`, `/nurse`, `/admin` (directly openable in default demo mode; strictly gated via `app_metadata.role` when `NEXT_PUBLIC_STRICT_AUTH=true`)
- **API routes:** `POST /api/ai-call`, `POST /api/assistant` (return `401` when unauthenticated and `NEXT_PUBLIC_STRICT_AUTH=true`)

### Enable Strict Production Auth & Role-Based RLS
Set `NEXT_PUBLIC_STRICT_AUTH=true` in `.env.local` (or Vercel Environment Variables), then:
1. Open your Supabase Dashboard → **SQL Editor** and run [supabase/auth_migration.sql](supabase/auth_migration.sql).
2. In **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/confirm` to **Redirect URLs**.
3. Sign up at `/signup` — new accounts automatically receive the **`patient`** role via the `handle_new_user()` trigger (never editable from the client).
4. To promote a user to `doctor`, `nurse`, or `admin`, run in the SQL Editor (then sign out and back in):
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
   WHERE email = 'you@medpulse.health';

   UPDATE public.profiles SET role = 'admin' WHERE email = 'you@medpulse.health';
   ```

### API Routes
- `POST /api/ai-call` — Generates the Sarvam AI multilingual prompt payload (`en-IN`, `te-IN`, `hi-IN`, `ta-IN`, `ml-IN`, `te-en`, `hi-en`) and triggers Twilio outbound calling (gracefully falls back to Simulation/Mock Mode when keys are missing).
- `POST /api/webhooks/twilio` — Receives Twilio & Sarvam AI status callbacks (`Completed`, `Failed`, `No Answer`) and records exact failure reasons.
- `POST /api/twilio/incoming` — Handles incoming Twilio voice calls with TwiML structured for Sarvam AI appointment triage.
- `POST /api/assistant` — Powers the Patient AI Care Assistant with safe precautionary responses and 1-click booking suggestions.
- `GET /api/health` — Reports cloud integration status without leaking secrets.

### Automatic Fallback Mode
Without `.env.local` keys, the app uses a clean repository layer (`src/lib/repository.ts`) backed by `localStorage` so every edit, vitals entry, prescription, appointment, payment, chat message, and mock AI call persists locally across reloads.

---

## Build for Production

```bash
npm run build
npm run start
```
