import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const adminTools = [
    {
      title: "Users, doctors, assistants",
      href: "/dashboard/admin/users",
      description: "Review accounts, approve clinician profiles, and keep role access tidy.",
    },
    {
      title: "Messaging access",
      href: "/dashboard/admin/messages",
      description: "Open moderation and access controls for patient-doctor conversations.",
    },
  ];

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Admin console</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Manage users, clinicians, and access</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Keep doctor approvals, assistant access, and messaging permissions organized from one dashboard.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {adminTools.map((item) => (
          <Card key={item.title} className="border-white/70 bg-white/90 shadow-sm">
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm text-slate-600">
              <p>{item.description}</p>
              <Button asChild variant="outline" size="sm" className="w-fit rounded-full">
                <Link href={item.href}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
