import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DoctorAppointmentsPage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Doctor workflow</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Today’s appointments</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Appointment queue</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          View confirmed patients, open consultations, and visit completion status here.
        </CardContent>
      </Card>
    </section>
  );
}
