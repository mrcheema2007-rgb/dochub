import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AssistantPaymentsPage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Assistant verification</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Verify payments and bookings</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pending review</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-slate-600">
          <p>Review screenshots, approve or reject, and confirm the appointment.</p>
          <Button className="rounded-xl" variant="outline">Open queue</Button>
        </CardContent>
      </Card>
    </section>
  );
}
