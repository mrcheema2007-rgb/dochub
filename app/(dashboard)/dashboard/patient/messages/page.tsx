import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PatientMessagesPage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Communication</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Patient-doctor messages</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Realtime chat</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Conversation history and file sharing will connect to Supabase Realtime and the chat API.
        </CardContent>
      </Card>
    </section>
  );
}
