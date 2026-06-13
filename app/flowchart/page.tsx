import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarDays, MessageSquare, ShieldCheck, Stethoscope, Upload, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const steps = [
  {
    title: "1. Patient searches doctor",
    description: "Filter by disease, specialization, treatment type, city, clinic, fee, rating, and availability.",
    icon: Stethoscope,
    href: "/dashboard/patient",
  },
  {
    title: "2. Patient books appointment",
    description: "Choose doctor, clinic, schedule, and submit the booking request.",
    icon: CalendarDays,
    href: "/dashboard/patient/appointments",
  },
  {
    title: "3. Payment screenshot upload",
    description: "Upload proof of payment to the payments bucket for assistant review.",
    icon: Upload,
    href: "/dashboard/patient/payments",
  },
  {
    title: "4. Assistant verifies payment",
    description: "Assistant approves or rejects payment and confirms the booking.",
    icon: ShieldCheck,
    href: "/dashboard/assistant/payments",
  },
  {
    title: "5. Consultation and chat",
    description: "Patient and doctor communicate securely with realtime messaging.",
    icon: MessageSquare,
    href: "/dashboard/patient/messages",
  },
  {
    title: "6. History and prescription",
    description: "Doctor appends medical history and creates an immutable prescription PDF record.",
    icon: FileText,
    href: "/dashboard/doctor/prescriptions",
  },
  {
    title: "7. Reports and follow-up",
    description: "Patient uploads reports and views ongoing care history.",
    icon: BookOpenCheck,
    href: "/dashboard/patient/history",
  },
];

export default function FlowchartPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">MVP flowchart</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">Doctor Hub basic workflow</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            This is the core end-to-end flow for the MVP version of Doctor Hub.
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/dashboard/patient">
            Open dashboard
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {steps.map((step, index) => (
          <Card key={step.title} className="overflow-hidden border-slate-200">
            <CardContent className="flex items-start gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
                <step.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">Step {index + 1}</p>
                <h2 className="mt-1 text-xl font-semibold text-slate-950">{step.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
              </div>
              <Button asChild variant="ghost" className="rounded-full">
                <Link href={step.href}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
