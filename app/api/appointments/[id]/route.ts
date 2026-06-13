import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { appointmentUpdateSchema } from "@/lib/validators";
import { badRequest, notFound, ok, serverError } from "@/lib/api";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = appointmentUpdateSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid appointment update payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("appointments").update(parsed.data).eq("id", id).select().maybeSingle();
    if (error) return badRequest(error.message);
    if (!data) return notFound("Appointment not found");
    return ok({ appointment: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Appointment update failed");
  }
}
