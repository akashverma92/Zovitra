# Zovitra V2 — Next.js + Tailwind CSS + Supabase

Full-stack Indian travel discovery, verified stay booking, and local partner showcase built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **Supabase**.

---

## Folder Structure

```text
zovitra-v2/
├── supabase/
│   └── schema.sql               # PostgreSQL tables, RLS policies, grants, storage bucket & seed data
├── src/
│   ├── app/
│   │   ├── page.js              # Home (Hero slider, floating search, featured destinations)
│   │   ├── destinations/        # Explorer with search, category filters & price sort
│   │   ├── destinations/[id]/   # Destination detail, stay estimator & approved partner gallery
│   │   ├── book/[id]/           # 2-step hotel reservation & price breakdown
│   │   ├── my-trips/            # Traveler bookings & saved wishlist
│   │   ├── partner-upload/      # Partner Portal for uploading property photos
│   │   ├── admin/               # Admin CRUD (Destinations, Photo moderation, Bookings)
│   │   ├── login/               # Glassmorphic sign-in
│   │   ├── register/            # Account creation (Traveler / Partner)
│   │   ├── forgot-password/     # Password reset
│   │   └── about/               # Platform & contact information
│   ├── components/
│   │   ├── ui/                  # Reusable Button, Card, Badge, Input, Select, Modal, Toast
│   │   ├── layout/              # Sticky glassmorphic Navbar & 4-column Footer
│   │   └── destinations/        # Shared DestinationCard with wishlist toggle
│   ├── context/
│   │   └── AuthContext.js       # Global auth session & wishlist state
│   └── lib/
│       ├── supabase/client.js   # Safe Supabase client
│       ├── dataService.js       # Unified Supabase + local demo fallback service
│       └── seedData.js          # Default seed destinations & demo accounts
├── .env.example                 # Required Supabase environment variables
└── next.config.mjs              # Next.js 16 configuration
```

---

## Setup & Scripts

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   Copy `.env.example` to `.env.local` and set:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```
   Then run `supabase/schema.sql` inside your **Supabase Dashboard → SQL Editor**.

3. **Available commands**:
   * `npm run dev` — Start development server at `http://localhost:3000`
   * `npm run build` — Production build
   * `npm run start` — Start production server
   * `npm run lint` — Run ESLint

---

## Role-Based Access Control (RBAC)

* **Traveler (`user`)**: Explore destinations, manage wishlist, reserve hotels, view/cancel own bookings.
* **Local Partner (`partner`)**: Everything above + submit property photos via `/partner-upload` for admin approval.
* **Administrator (`admin`)**: Full destination CRUD, partner photo approval/rejection, and booking status management at `/admin`.

To promote a user to admin in Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```
