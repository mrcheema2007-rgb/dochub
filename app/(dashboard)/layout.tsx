import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/auth/logout-button";
import { cn } from "@/lib/utils";
import { roleLabels } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDashboardHome, getDashboardLinks, getUserRole } from "@/lib/navigation";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/login");
  }

  const role = getUserRole(data.user);
  const nav = getDashboardLinks(role);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href={getDashboardHome(role)} className="text-lg font-semibold tracking-tight text-slate-50">
            Doctor Hub
          </Link>
          <nav className="hidden gap-2 md:flex">
            {nav.map((item) => (
              <Button key={item.href} asChild variant="ghost" className="rounded-full">
                <Link href={item.href}>{item.label}</Link>
              </Button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{roleLabels[role]}</Badge>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-sm">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Workspace Routes</p>
          <div className="mb-4 rounded-2xl bg-cyan-500/10 px-3 py-3 text-sm text-cyan-200">
            {roleLabels[role]} workspace
          </div>
          <div className="grid gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn("rounded-xl px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800")}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
