import { type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { badRequest, created, ok, serverError } from "@/lib/api";
import { doctorSearchSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = doctorSearchSchema.safeParse(params);
    if (!parsed.success) {
      return badRequest("Invalid doctor search filters", parsed.error.flatten());
    }

    const db = createSupabaseAdminClient();
    const { data, error } = await db.rpc("search_doctors", {
      search_query: parsed.data.query,
      disease_filter: parsed.data.disease ?? null,
      specialization_filter: parsed.data.specialization ?? null,
      treatment_type_filter: parsed.data.treatmentType ?? null,
      city_filter: parsed.data.city ?? null,
      clinic_filter: parsed.data.clinic ?? null,
      min_fee: parsed.data.minFee ?? null,
      max_fee: parsed.data.maxFee ?? null,
      min_rating: parsed.data.minRating ?? null,
      min_experience: parsed.data.minExperience ?? null,
      page_number: parsed.data.page,
      page_size: parsed.data.pageSize,
      sort_by: parsed.data.sort,
    });

    if (error) return serverError(error.message);

    return ok({ items: data, page: parsed.data.page, pageSize: parsed.data.pageSize });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Doctor search failed");
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = createSupabaseAdminClient();
    const body = await request.json();
    const doctorPayload = {
      user_id: body.userId,
      specialization: body.specialization,
      treatment_type: body.treatmentType ?? "Allopathic",
      qualification: body.qualification ?? null,
      experience: body.experience ?? 0,
      consultation_fee: body.consultationFee ?? 0,
      rating: body.rating ?? 0,
      bio: body.bio ?? null,
      is_approved: body.isApproved ?? false,
      approved_at: body.isApproved ? new Date().toISOString() : null,
    };

    const { data, error } = await db.from("doctors").insert(doctorPayload).select().single();
    if (error) return badRequest(error.message);

    return created({ doctor: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Doctor creation failed");
  }
}
