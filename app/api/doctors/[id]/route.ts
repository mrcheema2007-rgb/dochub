import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { badRequest, notFound, ok, serverError } from "@/lib/api";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = createSupabaseAdminClient();
    const { data, error } = await db
      .from("doctors")
      .select("*, users(full_name, email, phone, about), clinics(*), schedules(*), doctor_diseases(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) return serverError(error.message);
    if (!data) return notFound("Doctor not found");
    return ok({ doctor: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Doctor lookup failed");
  }
}
