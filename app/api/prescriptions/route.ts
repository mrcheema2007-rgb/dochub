import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { badRequest, created, ok, serverError } from "@/lib/api";
import { prescriptionCreateSchema } from "@/lib/validators";

export async function GET() {
  try {
    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("prescriptions").select("*").order("created_at", { ascending: false });
    if (error) return serverError(error.message);
    return ok({ prescriptions: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Prescription lookup failed");
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = prescriptionCreateSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid prescription payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("prescriptions").insert(parsed.data).select().single();
    if (error) return badRequest(error.message);
    return created({ prescription: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Prescription creation failed");
  }
}
