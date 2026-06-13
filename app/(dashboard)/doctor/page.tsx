import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DoctorDashboardPage() {
  const doctorTools = [
    {
      title: "Settings",
      href: "/dashboard/doctor/settings",
      description: "Edit your name, speciality, experience, about text, and consultation fee.",
    },
    {
      title: "Clinics",
      href: "/dashboard/doctor/clinics",
      description: "Manage clinic locations, contact details, and working hours.",
    },
    {
      title: "Schedules",
      href: "/dashboard/doctor/schedules",
      description: "Set availability, holidays, and booking windows for each clinic.",
    },
    {
      title: "Prescriptions",
      href: "/dashboard/doctor/prescriptions",
      description: "Create prescription records after each consultation.",
    },
  ];

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">Doctor workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
          Manage settings, clinics, schedules, and prescriptions
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Keep the clinical workspace up to date from one place so patients always see the right availability and care flow.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {doctorTools.map((item) => (
          <Card key={item.title} className="border-slate-800 bg-slate-900 shadow-sm">
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm text-slate-300">
              <p>{item.description}</p>
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link href={item.href}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
        <Card className="border-slate-800 bg-slate-900 shadow-sm">
          <CardHeader>
            <CardTitle>Today&apos;s appointments</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm text-slate-300">
            <p>Review booked visits, patient context, and follow-up status for the day.</p>
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link href="/dashboard/doctor/appointments">Open</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
