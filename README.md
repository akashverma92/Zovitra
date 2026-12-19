# Zovitra V2 — Discover India's Hidden Gems & Verified Stays

Zovitra is a full-stack Indian travel discovery, hotel reservation, and local hospitality partner platform built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL + Auth + Storage + Row-Level Security).

> **Repository Layout**: The application lives inside [`zovitra-v2/`](./zovitra-v2). When deploying on Vercel, set **Root Directory** to `zovitra-v2`.

---

## Key Features

* **Traveler Experience**:
  * Hero showcase with rotating highlights and floating state/city search bar
  * Filterable Destinations catalog (`/destinations`) by category (`Beach`, `Mountain`, `Backwaters`, `Historical`, `Wildlife`, `Religious`) and price sorting
  * Destination detail pages (`/destinations/[id]`) with best time to visit, recommended activities, live approved partner photos, and an interactive stay duration estimator
  * 2-step Hotel Reservation flow (`/book/[id]`) with room tier multipliers, meal options, and dynamic pricing
  * **My Trips & Wishlist** (`/my-trips`) with saved destinations and booking cancellation
* **Local Hospitality Partner Portal (`/partner-upload`)**:
  * Role-gated portal (`partner` or `admin`) to upload property images to Supabase Storage (`partner-uploads` bucket) for admin moderation
* **Admin CRUD Dashboard (`/admin`)**:
  * Role-protected control panel with live analytics, **Destinations CRUD** (create/edit/delete), **Partner Photo Moderation** (approve/reject), and **Bookings Status Management**
* **Hybrid Demo Fallback**:
  * Automatically falls back to a `localStorage`-backed demo store when Supabase environment variables are not configured

---

## Tech Stack

* **Frontend / Fullstack Framework**: Next.js 16 (App Router, Turbopack), React 19
* **Styling & UI**: Tailwind CSS v4 + custom reusable UI primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Modal`, `Toast`) + `lucide-react`
* **Backend & Database**: Supabase (PostgreSQL, Auth, Storage, RLS policies)

---

## Quick Start (Local Development)

1. **Install dependencies**:
   ```bash
   cd zovitra-v2
   npm install
   ```

2. **Configure Supabase** (optional for demo mode, required for cloud DB):
   * Create a project on [Supabase](https://supabase.com).
   * Open **SQL Editor** and run [`zovitra-v2/supabase/schema.sql`](./zovitra-v2/supabase/schema.sql).
   * Copy `zovitra-v2/.env.example` to `zovitra-v2/.env.local` and fill in your credentials:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Creating an Admin Account

Public registration at `/register` only allows `user` (Traveler) or `partner` (Local Hospitality Partner) roles—enforced by both the UI and the PostgreSQL `handle_new_user()` trigger.

To promote a registered account to **Admin**, run in **Supabase SQL Editor**:
```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

---

## Deploying to Vercel

1. Import this GitHub repository into [Vercel](https://vercel.com/new).
2. Set **Root Directory** to `zovitra-v2`.
3. Add Environment Variables:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy, then update **Supabase Dashboard → Authentication → URL Configuration**:
   * **Site URL**: `https://your-vercel-domain.vercel.app`
   * **Redirect URLs**: `https://your-vercel-domain.vercel.app/**`

---

## Documentation

See [`ZOVITRA_PROJECT_OVERVIEW.txt`](./ZOVITRA_PROJECT_OVERVIEW.txt) for architectural background and planning notes from V1 → V2.
