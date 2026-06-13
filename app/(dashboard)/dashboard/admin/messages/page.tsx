import { ShieldCheck, MessageSquare, UserCog } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const accessRules = [
  {
    title: "Patient-doctor chat",
    description: "Allow direct messaging only for matched appointments and approved doctor profiles.",
    icon: MessageSquare,
  },
  {
    title: "Assistant moderation",
    description: "Support staff can review flagged chats and payment-linked conversations.",
    icon: UserCog,
  },
  {
    title: "Audit visibility",
    description: "Admins can review access patterns and keep a clear trail of messaging activity.",
    icon: ShieldCheck,
  },
];

export default function AdminMessagesPage() {
  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Messaging access</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Control who can message whom</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Messaging is available to patients, doctors, and assistants with admin visibility for moderation and audit.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {accessRules.map((rule) => (
          <Card key={rule.title} className="border-white/70 bg-white/90 shadow-sm">
            <CardHeader>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700">
                <rule.icon className="h-5 w-5" />
              </div>
              <CardTitle>{rule.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-slate-600">{rule.description}</CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-white/70 bg-slate-950 text-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-white">Access review</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm text-slate-200 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p>Messaging permissions are applied through the role saved on each account and can be reviewed by admins.</p>
            <p className="mt-2">
              Open patient messages, verify assistant visibility, and keep doctor communication safe and scoped.
            </p>
          </div>
          <Button asChild className="rounded-full" variant="secondary">
            <a href="/dashboard/patient/messages">View patient messages</a>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
