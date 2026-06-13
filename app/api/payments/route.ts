import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { badRequest, created, ok, serverError } from "@/lib/api";
import { z } from "zod";

const createPaymentSchema = z.object({
  appointmentId: z.string().uuid(),
  screenshotUrl: z.string().url(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createPaymentSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid payment payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const { data, error } = await db
      .from("payments")
      .insert({
        appointment_id: parsed.data.appointmentId,
        screenshot_url: parsed.data.screenshotUrl,
        status: "Pending",
      })
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created({ payment: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Payment creation failed");
  }
}

export async function GET() {
  try {
    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("payments").select("*, appointments(*)").order("created_at", { ascending: false });
    if (error) return serverError(error.message);
    return ok({ payments: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Payment list failed");
  }
}
