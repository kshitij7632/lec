# Lakshya Excellence Challenge (LEC) · Edition 2027

**Powered by Lakshya Private Tuitions**  
*Identify Talent. Reward Excellence. Inspire Futures.*

A competition management platform and public landing experience built with pure **HTML5**, **CSS3**, **Vanilla JavaScript (ES6+)**, and **Supabase** (PostgreSQL + Auth + Row Level Security).

## Project Structure

```text
.
├── index.html                  # Public competition landing page
├── registration.html           # Multi-step candidate registration flow
├── admin/
│   ├── index.html              # Secure Admin Portal (Login + Dashboard + Management)
│   ├── admin.css               # Admin UI styles matching LEC brand system
│   └── admin.js                # Dashboard analytics, filters, drawer, CSV, settings
├── supabase/
│   └── schema.sql              # PostgreSQL tables, RLS policies, RPC & triggers
├── scripts/
│   ├── config.js               # Default public LEC_CONFIG fallback
│   ├── utils.js                # Shared DOM, formatting & escaping utilities
│   ├── supabase-config.js      # Public Supabase URL & Anon Key configuration
│   ├── supabase-client.js      # Supabase client initializer & config guard
│   ├── auth.js                 # Admin Auth + admin_users authorization check
│   ├── data-service.js         # RPC submission, admin CRUD & RFC 4180 CSV export
│   ├── main.js                 # Landing page interactions & remote settings sync
│   └── registration.js         # 5-step registration validation & Supabase submission
├── styles/
│   ├── main.css                # Design tokens, typography, base & scroll reveals
│   ├── components.css          # Landing & registration component styles
│   └── responsive.css          # Mobile/tablet/desktop breakpoints
├── assets/logos/lec-mark.svg   # Geometric LEC emblem
├── .env.example                # Reference environment variables
└── README.md
```

## Supabase Backend Setup

1. **Create a Supabase Project** at [supabase.com](https://supabase.com).
2. **Run the Database Schema**:
   - Open **SQL Editor** in your Supabase Dashboard.
   - Paste and execute the contents of `supabase/schema.sql`.
   - This creates `admin_users`, `registrations`, `competition_settings`, the sequential `LEC27-C{class}-{seq}` ID generator, duplicate-candidate unique index, strict RLS policies, and the `submit_lec_registration` RPC.
3. **Create an Administrator Account**:
   - In Supabase Dashboard → **Authentication → Users → Add User**, create your admin user (email + password).
   - Copy that user's **User UID** and run in SQL Editor:
     ```sql
     INSERT INTO public.admin_users (user_id, email, role)
     VALUES ('<PASTE_USER_UID_HERE>', '<ADMIN_EMAIL>', 'super_admin');
     ```
   - Only users present in `public.admin_users` can sign in to `/admin/` and read/update student records.
4. **Configure Frontend Credentials**:
   - Copy your **Project URL** and **Anon (public) Key** from **Project Settings → API** into `scripts/supabase-config.js`.
   - **NEVER** put `SUPABASE_SERVICE_ROLE_KEY` in `scripts/supabase-config.js` or any frontend file.

## Running Locally

Serve the project root over HTTP:
```bash
python -m http.server 8080
```
- Public Website: `http://localhost:8080/index.html`
- Registration Flow: `http://localhost:8080/registration.html`
- Admin Portal: `http://localhost:8080/admin/`

> **Note:** Until `scripts/supabase-config.js` is populated with valid Supabase credentials, the registration page runs in **Local Preview Mode** (saving demo records to browser `localStorage` only) and `/admin/` displays a configuration notice on the login screen.
