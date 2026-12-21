# Assemblies Of God (Upper Room) — Ashalaja

Church website built with React, Vite, Tailwind CSS, React Router, and Supabase.

## Features

- **Home, About, Services & Ministries, Events, Contact** with church location in Amasaman, Ashalaja and email `upperroomashalaja@gmail.com`
- **Sermons**: Clean empty state ready for future uploads
- **Photo & Video Gallery**: Supports photos, direct video uploads, and YouTube/Vimeo links with filtering and lightbox viewer
- **Admin Portal (`/admin`)**: Protected with Supabase Auth (`admin_users` role table) to upload/delete gallery media, manage events, edit/add/delete service times and ministries, and read contact messages

## Local Development

```bash
npm install
npm run dev
```

## Supabase Setup

1. Run `supabase/schema.sql` in your Supabase project's **SQL Editor** to create tables, Row Level Security (RLS) policies, seed data, and the `church-media` storage bucket.
2. Copy `.env.example` to `.env` (for local dev) and fill in your Supabase project values:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In Supabase **Authentication → Users**, create your admin user (e.g. `upperroomashalaja@gmail.com`), then add their user ID to `public.admin_users`:
   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users
   where email = 'upperroomashalaja@gmail.com'
   on conflict (user_id) do nothing;
   ```

## Deploying to Vercel

This project includes `vercel.json` configured for Vite with SPA routing rewrites for React Router and immutable caching for built assets.

1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Vercel automatically detects:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. Any future changes to environment variables require a redeploy so Vite injects them into the build.
