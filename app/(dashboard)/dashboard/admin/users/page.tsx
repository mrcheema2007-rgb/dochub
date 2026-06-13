"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type ManagedRole = "patient" | "doctor" | "assistant";
type AccountStatus = "active" | "pending" | "disabled";

type ManagedUser = {
  id: string;
  role: ManagedRole;
  email: string;
  phone: string | null;
  status: AccountStatus;
  full_name: string | null;
  about: string | null;
};

const roleLabels: Record<ManagedRole, string> = {
  patient: "Patient",
  doctor: "Doctor",
  assistant: "Assistant",
};

const statusLabels: Record<AccountStatus, string> = {
  active: "Active",
  pending: "Pending",
  disabled: "Disabled",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadUsers() {
    const response = await fetch("/api/admin/users", { cache: "no-store" });
    const payload = (await response.json()) as { users?: ManagedUser[]; error?: string };
    if (!response.ok) {
      toast.error(payload.error ?? "Failed to load users");
      return;
    }
    setUsers(payload.users ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void loadUsers();

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("admin-users-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => {
        void loadUsers();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const grouped = useMemo(
    () => ({
      patient: users.filter((user) => user.role === "patient"),
      doctor: users.filter((user) => user.role === "doctor"),
      assistant: users.filter((user) => user.role === "assistant"),
    }),
    [users],
  );

  function updateUser(id: string, patch: Partial<ManagedUser>) {
    setUsers((current) => current.map((user) => (user.id === id ? { ...user, ...patch } : user)));
  }

  async function saveUser(user: ManagedUser) {
    setSavingId(user.id);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          fullName: user.full_name,
          about: user.about,
          role: user.role,
        }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(payload.error ?? "Save failed");
        return;
      }
      toast.success("User saved");
      void loadUsers();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Admin management</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">Edit patients, doctors, and assistants</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Changes are saved to the live database and refresh automatically when records update.
        </p>
      </div>

      {loading ? (
        <Card className="border-slate-800 bg-slate-900">
          <CardContent className="p-6 text-sm text-slate-300">Loading live user records...</CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(grouped) as ManagedRole[]).map((role) => (
          <Card key={role} className="border-slate-800 bg-slate-900 shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>{roleLabels[role]}s</CardTitle>
                <Badge variant="secondary">{grouped[role].length}</Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4">
              {grouped[role].map((user) => (
                <div key={user.id} className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div>
                    <p className="font-semibold text-slate-50">{user.full_name ?? "Unnamed account"}</p>
                    <p className="text-sm text-slate-400">{user.email}</p>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${user.id}-name`}>Name</Label>
                    <Input
                      id={`${user.id}-name`}
                      value={user.full_name ?? ""}
                      onChange={(event) => updateUser(user.id, { full_name: event.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${user.id}-email`}>Email</Label>
                    <Input
                      id={`${user.id}-email`}
                      type="email"
                      value={user.email}
                      onChange={(event) => updateUser(user.id, { email: event.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${user.id}-phone`}>Phone</Label>
                    <Input
                      id={`${user.id}-phone`}
                      value={user.phone ?? ""}
                      onChange={(event) => updateUser(user.id, { phone: event.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${user.id}-role`}>Role</Label>
                    <select
                      id={`${user.id}-role`}
                      className="h-11 rounded-xl border border-slate-700 bg-slate-950/70 px-3 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
                      value={user.role}
                      onChange={(event) => updateUser(user.id, { role: event.target.value as ManagedRole })}
                    >
                      {(["patient", "doctor", "assistant"] as ManagedRole[]).map((option) => (
                        <option key={option} value={option}>
                          {roleLabels[option]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${user.id}-status`}>Status</Label>
                    <select
                      id={`${user.id}-status`}
                      className="h-11 rounded-xl border border-slate-700 bg-slate-950/70 px-3 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
                      value={user.status}
                      onChange={(event) => updateUser(user.id, { status: event.target.value as AccountStatus })}
                    >
                      {(["active", "pending", "disabled"] as AccountStatus[]).map((option) => (
                        <option key={option} value={option}>
                          {statusLabels[option]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`${user.id}-about`}>About</Label>
                    <Input
                      id={`${user.id}-about`}
                      value={user.about ?? ""}
                      onChange={(event) => updateUser(user.id, { about: event.target.value })}
                      placeholder="Short profile note"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{statusLabels[user.status]}</Badge>
                    <Badge variant="secondary">{roleLabels[user.role]}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="rounded-full"
                      onClick={() => void saveUser(user)}
                      disabled={savingId === user.id}
                    >
                      {savingId === user.id ? "Saving..." : "Save changes"}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
