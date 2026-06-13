import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AssistantDashboardPage() {
  const assistantTools = [
    {
      title: "Settings",
      href: "/dashboard/assistant/settings",
      description: "Edit your name, age, contact information, and about section.",
    },
    {
      title: "Payment verifications",
      href: "/dashboard/assistant/payments",
      description: "Review uploaded proof and clear bookings for confirmation.",
    },
    {
      title: "Booking reviews",
      href: "/dashboard/patient/appointments",
      description: "Support appointment workflow and spot missing details quickly.",
    },
  ];

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">Assistant workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">Manage operational tasks and booking support</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Keep the support queue moving with payment verification and booking follow-up in one workspace.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {assistantTools.map((item) => (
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
