import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { badRequest, created, ok, serverError } from "@/lib/api";
import { historyCreateSchema } from "@/lib/validators";

export async function GET() {
  try {
    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("medical_history").select("*").order("created_at", { ascending: false });
    if (error) return serverError(error.message);
    return ok({ history: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "History lookup failed");
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = historyCreateSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid history payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("medical_history").insert(parsed.data).select().single();
    if (error) return badRequest(error.message);
    return created({ history: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "History creation failed");
  }
}
