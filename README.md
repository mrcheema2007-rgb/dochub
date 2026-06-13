# Doctor Hub

Healthcare consultation and patient history platform built with Next.js 15, Supabase, Tailwind CSS, Shadcn UI, Zustand, React Hook Form, and Zod.

## Basic Requirements

- Doctor search and filtering
- Appointment booking system
- Medical history sharing
- Prescription management
- Payment verification system
- Doctor assistant management
- Clinic and schedule management
- Patient-doctor communication system

## User Roles

- Patient: Book appointments, manage history, upload reports.
- Doctor: Add prescriptions, manage schedules and clinics.
- Assistant: Verify payments and bookings.
- Admin: Manage doctors and users.
- Super Admin: Full system control.

## What’s included

- Next.js App Router scaffold
- Supabase auth helpers and middleware
- PostgreSQL schema with RLS policies and immutable medical records
- Core API routes for auth, doctors, appointments, payments, history, prescriptions, and chat
- Dashboard shells for patient, doctor, assistant, admin, and super admin
- Deployment configuration for Vercel

## Setup

1. Copy `.env.example` to `.env.local`
2. Fill in the Supabase URL, anon key, and service role key
3. Run the SQL in `supabase/schema.sql` inside Supabase
4. Install dependencies and start the app

```bash
npm install
npm run dev
```

## Notes

- `medical_history` and `prescriptions` are append-only and protected by triggers.
- The `search_doctors` RPC powers filtering, pagination, and sorting.
- Realtime chat is modeled through the `chats` table and can be subscribed to from Supabase Realtime.

