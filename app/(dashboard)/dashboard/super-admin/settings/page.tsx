import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SuperAdminSettingsPage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Global control</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Platform settings</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>System policies</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-600">
          Configure audit access, feature flags, and high-level platform settings.
        </CardContent>
      </Card>
    </section>
  );
}
