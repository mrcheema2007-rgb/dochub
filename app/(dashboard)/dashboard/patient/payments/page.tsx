import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

export default function PatientPaymentsPage() {
  return (
    <section className="grid gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Payment upload</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Upload payment screenshot</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Payment verification request</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
            Drop screenshot here or use the upload button.
          </div>
          <Button className="rounded-xl">
            <Upload className="mr-2 h-4 w-4" />
            Upload screenshot
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
