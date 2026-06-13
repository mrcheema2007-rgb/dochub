"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type DoctorRow = {
  id: string;
  user_id: string;
  specialization: string;
  experience: number;
  consultation_fee: number;
  bio: string | null;
};

type UserRow = {
  id: string;
  full_name: string | null;
  about: string | null;
  phone: string | null;
};

export default function DoctorSettingsPage() {
  const [user, setUser] = useState<UserRow | null>(null);
  const [doctor, setDoctor] = useState<DoctorRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadProfile() {
    const supabase = createSupabaseBrowserClient();
    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) return;

    const [{ data: userRow }, { data: doctorRow }] = await Promise.all([
      supabase.from("users").select("id, full_name, about, phone").eq("id", userId).maybeSingle(),
      supabase.from("doctors").select("id, user_id, specialization, experience, consultation_fee, bio").eq("user_id", userId).maybeSingle(),
    ]);

    setUser((userRow as UserRow | null) ?? null);
    setDoctor((doctorRow as DoctorRow | null) ?? null);
    setLoading(false);
  }

  useEffect(() => {
    void loadProfile();

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("doctor-settings-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => void loadProfile())
      .on("postgres_changes", { event: "*", schema: "public", table: "doctors" }, () => void loadProfile())
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  async function saveProfile() {
    if (!user || !doctor) return;
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: userError } = await supabase
        .from("users")
        .update({ full_name: user.full_name, about: user.about, phone: user.phone })
        .eq("id", user.id);
      if (userError) throw userError;

      const { error: doctorError } = await supabase
        .from("doctors")
        .update({
          specialization: doctor.specialization,
          experience: doctor.experience,
          consultation_fee: doctor.consultation_fee,
          bio: doctor.bio,
        })
        .eq("id", doctor.id);
      if (doctorError) throw doctorError;

      toast.success("Doctor settings saved");
      await loadProfile();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save doctor settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-400">Doctor settings</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">Manage your profile</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Update your name, speciality, experience, about section, and consultation fee from one place.
        </p>
      </div>

      <Card className="border-slate-800 bg-slate-900 shadow-sm">
        <CardHeader>
          <CardTitle>Profile settings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {loading ? (
            <div className="md:col-span-2 text-sm text-slate-300">Loading doctor profile...</div>
          ) : null}
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={user?.full_name ?? ""} onChange={(event) => setUser((current) => (current ? { ...current, full_name: event.target.value } : current))} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="specialization">Speciality</Label>
            <Input
              id="specialization"
              value={doctor?.specialization ?? ""}
              onChange={(event) => setDoctor((current) => (current ? { ...current, specialization: event.target.value } : current))}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="experience">Experience (years)</Label>
            <Input
              id="experience"
              type="number"
              value={doctor?.experience ?? 0}
              onChange={(event) => setDoctor((current) => (current ? { ...current, experience: Number(event.target.value) } : current))}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fee">Consultation fee</Label>
            <Input
              id="fee"
              type="number"
              value={doctor?.consultation_fee ?? 0}
              onChange={(event) =>
                setDoctor((current) => (current ? { ...current, consultation_fee: Number(event.target.value) } : current))
              }
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="about">About</Label>
            <Input id="about" value={user?.about ?? ""} onChange={(event) => setUser((current) => (current ? { ...current, about: event.target.value } : current))} />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="bio">Clinical bio</Label>
            <Input id="bio" value={doctor?.bio ?? ""} onChange={(event) => setDoctor((current) => (current ? { ...current, bio: event.target.value } : current))} />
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
