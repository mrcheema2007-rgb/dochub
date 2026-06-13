import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  Users2,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const roleCards = [
  {
    title: "Patients",
    description: "Search doctors, book appointments, manage your profile, and keep messages and history in one place.",
    icon: Users2,
  },
  {
    title: "Doctors",
    description: "Update profile details, clinics, schedules, and prescriptions while keeping appointments organized.",
    icon: Stethoscope,
  },
  {
    title: "Assistants",
    description: "Verify payments, support bookings, and manage your own workspace settings with operational clarity.",
    icon: ClipboardList,
  },
  {
    title: "Admins",
    description: "Manage users, roles, and messaging access while keeping the platform’s data and workflow aligned.",
    icon: ShieldCheck,
  },
];

const workflow = [
  {
    step: "1",
    title: "Create your account",
    description: "Patients, doctors, and assistants can sign up with role-based access. Admins can manage the rest.",
    icon: BadgeCheck,
  },
  {
    step: "2",
    title: "Use your workspace",
    description: "Each role lands on a dedicated dashboard with the right tools instead of a one-size-fits-all app.",
    icon: Workflow,
  },
  {
    step: "3",
    title: "Stay connected",
    description: "Search, booking, messaging, and approvals are backed by the live Supabase database and realtime updates.",
    icon: CalendarDays,
  },
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden bg-slate-950 text-slate-50">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.12),transparent_30%)]" />
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-4 py-2 text-sm text-slate-300 shadow-sm backdrop-blur">
              <HeartPulse className="h-4 w-4 text-cyan-400" />
              Doctor Hub is a live healthcare workspace for patients, doctors, assistants, and admins.
            </div>
            <h1 className="mt-6 max-w-2xl text-5xl font-semibold tracking-tight text-white md:text-7xl" style={{ fontFamily: "var(--font-cormorant)" }}>
              One platform for appointments, care coordination, and clinical operations.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 md:text-xl">
              Doctor Hub connects the full care journey: patients can search and book, doctors can manage their practice,
              assistants can handle operations, and admins can supervise access and keep the system in sync.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link href="/login">
                  Login
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-6">
                <Link href="/register">Signup</Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="rounded-full px-6">
                <Link href="/flowchart">
                  Workflow overview
                  <Workflow className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
                <p className="text-2xl font-semibold text-white">Live data</p>
                <p className="mt-1 text-sm leading-6 text-slate-300">Powered by Supabase tables, policies, and realtime subscriptions.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
                <p className="text-2xl font-semibold text-white">Role based</p>
                <p className="mt-1 text-sm leading-6 text-slate-300">Every account opens a dedicated workspace with the right tools.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
                <p className="text-2xl font-semibold text-white">Care flow</p>
                <p className="mt-1 text-sm leading-6 text-slate-300">From doctor search to booking, messaging, and verification.</p>
              </div>
            </div>
          </div>

          <Card className="glass border-slate-800 shadow-2xl">
            <CardContent className="p-6">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                <p className="text-sm font-medium uppercase tracking-[0.3em] text-cyan-400">How Doctor Hub works</p>
                <div className="mt-5 grid gap-4">
                  {workflow.map((item) => (
                    <div key={item.title} className="flex gap-4 rounded-2xl bg-slate-900 p-4 shadow-sm">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-300">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">{item.step}</span>
                          <h2 className="font-semibold text-white">{item.title}</h2>
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-300">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-5">
                  <div className="flex items-center gap-2 text-sm text-cyan-300">
                    <HeartPulse className="h-4 w-4" />
                    Built for the whole care team
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-200">
                    Doctor Hub keeps patient booking, doctor profile management, assistant verification, and admin control
                    in one connected system so work moves faster and the experience stays clear.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {roleCards.map((role) => (
            <Card key={role.title} className="border-slate-800 bg-slate-900/80 shadow-sm">
              <CardContent className="p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300">
                  <role.icon className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold text-white">{role.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{role.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
