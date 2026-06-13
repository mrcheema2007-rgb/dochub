import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SuperAdminDashboardPage() {
  return (
    <section className="grid gap-6">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">Super Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Platform metrics", href: "/dashboard/super-admin" },
          { title: "Audit logs", href: "/dashboard/super-admin" },
          { title: "Global settings", href: "/dashboard/super-admin/settings" },
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-3 text-sm text-slate-600">
              <span>Open the {item.title.toLowerCase()} view.</span>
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
