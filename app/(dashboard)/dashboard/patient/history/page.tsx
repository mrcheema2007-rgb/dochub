import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PatientHistoryPage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Medical history</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">View shared records</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Append-only timeline</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-slate-600">
          <p>Diagnosis, notes, reports, lab results, and prescriptions appear here in chronological order.</p>
          <p>Doctors can append new records, but old entries remain immutable.</p>
        </CardContent>
      </Card>
    </section>
  );
}
