"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function DoctorClinicsPage() {
  const [clinicName, setClinicName] = useState("Seaview Heart Center");
  const [address, setAddress] = useState("Karachi, Pakistan");
  const [phone, setPhone] = useState("+92 300 1234567");
  const [hours, setHours] = useState("Mon-Sat, 10:00 - 18:00");

  function handleSave() {
    toast.success("Clinic settings saved");
  }

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Clinic management</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Manage clinics</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Update clinic details so patients always see the right location, contact info, and working hours.
        </p>
      </div>

      <Card className="border-white/70 bg-white/90 shadow-sm">
        <CardHeader>
          <CardTitle>Clinic records</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="clinicName">Clinic name</Label>
            <Input id="clinicName" value={clinicName} onChange={(event) => setClinicName(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Contact number</Label>
            <Input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={address} onChange={(event) => setAddress(event.target.value)} />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="hours">Working hours</Label>
            <Input id="hours" value={hours} onChange={(event) => setHours(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <Button type="button" className="rounded-full" onClick={handleSave}>
              Save clinic
            </Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => toast.success("New clinic form ready")}>
              Add clinic
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
