import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { paymentVerifySchema } from "@/lib/validators";
import { badRequest, notFound, ok, serverError } from "@/lib/api";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = paymentVerifySchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid verification payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const patch: Record<string, unknown> = {
      status: parsed.data.status,
      remarks: parsed.data.remarks ?? null,
      reviewed_at: new Date().toISOString(),
    };

    const { data, error } = await db.from("payments").update(patch).eq("id", id).select().maybeSingle();
    if (error) return badRequest(error.message);
    if (!data) return notFound("Payment not found");
    return ok({ payment: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Payment verification failed");
  }
}
