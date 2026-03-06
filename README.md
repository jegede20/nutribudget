# NutriBudget — Setup & Deployment Guide

## Overview
NutriBudget is a budget-aware healthy meal planner PWA. It works in demo mode out of the box, and connects to Supabase for real auth and data persistence.

---

## File Structure
```
nutribudget/
├── index.html          — Landing page
├── app.html            — Main dashboard (meal planner, shopping list, budget health, history)
├── signin.html         — Login page
├── signup.html         — Registration page
├── profile.html        — Redirects to app.html (profile is inside app.html)
├── supabase-client.js  — Supabase client + demo/offline mock
├── manifest.json       — PWA manifest
├── sw.js               — Service worker (offline support)
├── icon-192.png        — App icon 192x192
└── icon-512.png        — App icon 512x512
```

---

## Quick Start (Demo Mode)
Open `index.html` in any browser. No setup needed. Uses offline mock.

---

## Supabase Setup (For Real Auth & Database)

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com) and create a free project.

### 2. Run these SQL queries in Supabase SQL Editor

```sql
-- Profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  budget numeric default 18000,
  location text default 'NG',
  city text,
  dietary_goal text default 'balanced',
  household_size int default 2,
  allergies text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can manage own profile" on public.profiles
  for all using (auth.uid() = id);

-- Meal plans table
create table public.meal_plans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  week_start date,
  total_estimated_cost numeric,
  budget_limit numeric,
  country text,
  goal text,
  created_at timestamptz default now()
);
alter table public.meal_plans enable row level security;
create policy "Users can manage own plans" on public.meal_plans
  for all using (auth.uid() = user_id);

-- Meals table
create table public.meals (
  id uuid default gen_random_uuid() primary key,
  plan_id uuid references public.meal_plans on delete cascade,
  day text,
  meal_type text,
  name text,
  description text,
  estimated_cost numeric,
  calories int,
  ingredients text,
  created_at timestamptz default now()
);
alter table public.meals enable row level security;
create policy "Users can manage own meals" on public.meals
  for all using (exists (select 1 from meal_plans where id = plan_id and user_id = auth.uid()));
```

### 3. Get your API keys
In Supabase dashboard → Settings → API:
- Copy **Project URL** → `SUPABASE_URL`
- Copy **anon/public key** → `SUPABASE_ANON_KEY`

### 4. Update supabase-client.js
```js
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';
```

---

## Deployment

### Vercel (Recommended)
1. Push files to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project
3. Import your repo
4. Deploy (no build step needed — static files)

### GitHub Pages
1. Push to GitHub repo
2. Go to repo Settings → Pages
3. Set source to main branch, root directory
4. Visit `https://yourusername.github.io/nutribudget`

### Netlify
1. Drag-drop the folder to [netlify.com/drop](https://app.netlify.com/drop)
2. Done!

---

## PWA Installation
Once deployed, users can install it as a mobile app:
- **iOS**: Safari → Share → Add to Home Screen
- **Android**: Chrome → Menu → Install App

---

## Features
- 7-day meal plan generator (21 meals)
- 5 dietary goals: Balanced, Weight Loss, Muscle Gain, Family, Student
- 50+ Nigerian meals across breakfast, lunch, dinner
- Auto shopping list with categories and cost estimates
- Budget health score and smart savings tips
- Light/dark mode
- PWA — installable as mobile app
- Works offline after first visit
- Supabase auth, profiles, and plan history
