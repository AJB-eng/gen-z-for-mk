# GEN Z FOR MK — Official Organisational Website

**Tagline:** *Young People. A Stronger Uganda.*  
**Core Message:** *Mobilise • Organise • Transform*

Complete multi-page organisational website and protected Executive Administration Portal built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **React Router v7**, and **Supabase** (PostgreSQL, Row Level Security, Auth, and Storage).

---

## 1. Local Development

```bash
npm install
npm run dev
```

Production build check:

```bash
npm run build
```

---

## 2. Supabase Backend Integration Checklist

In compliance with security best practices, no secret keys or service-role credentials are embedded in frontend code, and database writes/logins are **never simulated** when backend credentials are absent.

To activate live database storage, file uploads, and Executive Portal authentication:

1. **Create a Supabase Project** at https://supabase.com.
2. **Apply Database Schema & Row Level Security (RLS):**
   - Open the Supabase SQL Editor and run [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql).
   - *(Optional)* Run [`supabase/seed.sql`](./supabase/seed.sql) if you want initial editable placeholder rows in the database.
3. **Configure Frontend Environment Variables:**
   - Copy `.env.example` to `.env`:
     ```env
     VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
     VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
     ```
   - **Never** place `SUPABASE_SERVICE_ROLE_KEY` in `.env`.
4. **Provision the Initial `super_admin` Executive Account:**
   - In Supabase Dashboard → **Authentication → Users**, create/invite your initial administrator email and copy the generated User `UUID`.
   - In Supabase SQL Editor, grant `super_admin` access:
     ```sql
     insert into public.admin_profiles (id, email, full_name, role, is_active)
     values (
       'PASTE-AUTH-USER-UUID-HERE',
       'executive@genzformk.org',
       'National Secretariat Administrator',
       'super_admin',
       true
     );
     ```
5. Sign in via `/portal/login` (or click **Executive Portal 🔒** in the top bar).

---

## 3. Security & Privacy Architecture

- **Strict PII Non-Publication:** `membership_registrations`, `event_registrations`, and `contact_messages` allow public `INSERT` (with explicit consent) and **zero public `SELECT`**. Only authenticated executives with `super_admin` or `coordinator` roles can query registrations.
- **Role-Based Access Control (RBAC):** Enforced both in the UI and server-side in PostgreSQL RLS via `public.has_admin_role(text[])` across `super_admin`, `editor`, `coordinator`, and `viewer` roles.
- **Editorial Integrity:** All sample records are explicitly marked as editable organisational placeholders without fabricated personal identities, historical founding claims, or unverified statistics.
