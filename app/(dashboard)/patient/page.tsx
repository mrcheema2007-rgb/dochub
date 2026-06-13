import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PatientDashboardPage() {
  const patientTools = [
    { title: "Settings", href: "/dashboard/patient/settings", description: "Edit your name, age, contact information, and about section." },
    { title: "Search doctors", href: "/dashboard/patient/search", description: "Compare specialists and open the booking flow." },
    { title: "Book appointment", href: "/dashboard/patient/appointments", description: "Review the selected doctor and submit a booking request." },
    { title: "Medical history", href: "/dashboard/patient/history", description: "Track visits, prescriptions, and progress over time." },
    { title: "Messages", href: "/dashboard/patient/messages", description: "Continue your care conversation with the clinic." },
  ];

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">Patient workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">Manage your appointments, history, and messages</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Keep your care journey organized from one place, from search to booking to follow-up communication.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {patientTools.map((item) => (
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
      </div>
    </section>
  );
}
