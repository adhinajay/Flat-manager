# Flat Management — flat, room & shop rent manager

A mobile-first web app (installable on iPhone and Android) for managing monthly rentals:
units (rooms and shops), tenants, deposits, monthly rent and payments.

Built with **Next.js 15** + **Supabase** (database + login). Hosts free on Vercel.

## Features
- Email/password login; every owner sees only their own data (Row Level Security)
- Dashboard: rent collected this month, occupied / vacant / overdue, overdue list
- Units: rooms & shops, filter (All / Rooms / Shops / Vacant), search
- Unit page: add tenant, deposit, due day, record payments (UPI / Cash / Bank, partial payments OK),
  payment history, WhatsApp rent reminder, move-out, past tenants
- Rent ledger: any month, Paid / Due / Partial / Overdue per tenant

## Setup (about 10 minutes)

1. **Supabase** — create a free project at supabase.com.
   - SQL Editor → paste `supabase/schema.sql` → Run.
   - Project Settings → API → copy the *Project URL* and *anon public key*.
   - (Optional, personal use) Authentication → Providers → Email → turn off "Confirm email".
2. **Run locally**
   ```bash
   cp .env.example .env.local   # paste your URL and key
   npm install
   npm run dev                  # http://localhost:3000
   ```
   Click "Create account", then sign in.
3. **Deploy to Vercel**
   - Push this folder to a GitHub repo → vercel.com → New Project → import it.
   - Add the two env variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) → Deploy.
4. **Install on phone** — iPhone: Safari → Share → Add to Home Screen. Android: Chrome → Install app.

> After creating your own account you can turn off sign-ups in Supabase
> (Authentication → Providers → Email → "Allow new users to sign up") so nobody else can register.

## Ideas for next steps
- Upload agreement / ID photos (Supabase Storage)
- Electricity meter readings and bills per unit
- Expense log and yearly income report
- Auto monthly reminders via a Vercel Cron job
