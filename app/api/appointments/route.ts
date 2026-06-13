import { type NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseRouteClient } from "@/lib/supabase/route";
import { appointmentCreateSchema } from "@/lib/validators";
import { attachCookies, badRequest, created, ok, serverError, unauthorized } from "@/lib/api";

export async function GET(request: NextRequest) {
  try {
    const response = new NextResponse(null);
    const supabase = createSupabaseRouteClient(request, response);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return unauthorized();

    const db = createSupabaseAdminClient();
    const { data, error } = await db
      .from("appointments")
      .select("*, patients(*), doctors(*), clinics(*), schedules(*)")
      .order("created_at", { ascending: false });

    if (error) return serverError(error.message);
    return attachCookies(response, ok({ appointments: data }));
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Appointment list failed");
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = appointmentCreateSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid appointment payload", parsed.error.flatten());

    const db = createSupabaseAdminClient();
    const patientUserId = body.patientUserId as string | undefined;
    if (!patientUserId) return badRequest("patientUserId is required");

    const { data: patient } = await db.from("patients").select("id").eq("user_id", patientUserId).single();
    if (!patient) return badRequest("Patient profile not found");

    const { data, error } = await db
      .from("appointments")
      .insert({
        patient_id: patient.id,
        doctor_id: parsed.data.doctorId,
        clinic_id: parsed.data.clinicId,
        schedule_id: parsed.data.scheduleId,
        appointment_date: parsed.data.appointmentDate,
        reason: body.reason ?? null,
        status: "Pending",
      })
      .select()
      .single();

    if (error) return badRequest(error.message);
    return created({ appointment: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Appointment creation failed");
  }
}
