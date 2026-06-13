"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type PatientRow = {
  id: string;
  user_id: string;
  age: number | null;
  emergency_contact: string | null;
};

type UserRow = {
  id: string;
  full_name: string | null;
  about: string | null;
  phone: string | null;
};

export default function PatientSettingsPage() {
  const [user, setUser] = useState<UserRow | null>(null);
  const [patient, setPatient] = useState<PatientRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadProfile() {
    const supabase = createSupabaseBrowserClient();
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) return;

    const [{ data: userRow }, { data: patientRow }] = await Promise.all([
      supabase.from("users").select("id, full_name, about, phone").eq("id", userId).maybeSingle(),
      supabase.from("patients").select("id, user_id, age, emergency_contact").eq("user_id", userId).maybeSingle(),
    ]);

    setUser((userRow as UserRow | null) ?? null);
    setPatient((patientRow as PatientRow | null) ?? null);
    setLoading(false);
  }

  useEffect(() => {
    void loadProfile();

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("patient-settings-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => void loadProfile())
      .on("postgres_changes", { event: "*", schema: "public", table: "patients" }, () => void loadProfile())
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  async function saveProfile() {
    if (!user || !patient) return;
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: userError } = await supabase
        .from("users")
        .update({ full_name: user.full_name, about: user.about, phone: user.phone })
        .eq("id", user.id);
      if (userError) throw userError;

      const { error: patientError } = await supabase
        .from("patients")
        .update({ age: patient.age, emergency_contact: patient.emergency_contact ?? user.phone })
        .eq("id", patient.id);
      if (patientError) throw patientError;

      toast.success("Patient settings saved");
      await loadProfile();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save patient settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">Patient settings</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">Manage your profile</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Edit your name, age, contact information, and a short about section for your care team.
        </p>
      </div>

      <Card className="border-slate-800 bg-slate-900 shadow-sm">
        <CardHeader>
          <CardTitle>Profile settings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {loading ? <div className="md:col-span-2 text-sm text-slate-300">Loading patient profile...</div> : null}
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={user?.full_name ?? ""}
              onChange={(event) => setUser((current) => (current ? { ...current, full_name: event.target.value } : current))}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              value={patient?.age ?? ""}
              onChange={(event) => setPatient((current) => (current ? { ...current, age: Number(event.target.value) } : current))}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="contact">Contact</Label>
            <Input
              id="contact"
              value={user?.phone ?? ""}
              onChange={(event) => setUser((current) => (current ? { ...current, phone: event.target.value } : current))}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="emergency">Emergency contact</Label>
            <Input
              id="emergency"
              value={patient?.emergency_contact ?? ""}
              onChange={(event) => setPatient((current) => (current ? { ...current, emergency_contact: event.target.value } : current))}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="about">About</Label>
            <Input
              id="about"
              value={user?.about ?? ""}
              onChange={(event) => setUser((current) => (current ? { ...current, about: event.target.value } : current))}
            />
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <Button type="button" className="rounded-full" onClick={() => void saveProfile()} disabled={saving}>
              {saving ? "Saving..." : "Save settings"}
            </Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => void loadProfile()}>
              Reload
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
