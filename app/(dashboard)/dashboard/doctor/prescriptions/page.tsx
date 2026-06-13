"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function DoctorPrescriptionsPage() {
  const [patientName, setPatientName] = useState("Ayesha Malik");
  const [medicine, setMedicine] = useState("Paracetamol");
  const [dosage, setDosage] = useState("500mg");
  const [notes, setNotes] = useState("After meal, twice daily");

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Prescription module</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Create prescription</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Issue a prescription after consultation and keep the record consistent for follow-up care.
        </p>
      </div>

      <Card className="border-white/70 bg-white/90 shadow-sm">
        <CardHeader>
          <CardTitle>Immutable prescription record</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="patientName">Patient name</Label>
            <Input id="patientName" value={patientName} onChange={(event) => setPatientName(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="medicine">Medicine</Label>
            <Input id="medicine" value={medicine} onChange={(event) => setMedicine(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dosage">Dosage</Label>
            <Input id="dosage" value={dosage} onChange={(event) => setDosage(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Input id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <Button type="button" className="rounded-full" onClick={() => toast.success("Prescription created")}>
              Create prescription
            </Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => toast.success("PDF queued")}>
              Generate PDF
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
