import { type NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseRouteClient } from "@/lib/supabase/route";
import { badRequest, ok, serverError, unauthorized } from "@/lib/api";
import { getUserRole } from "@/lib/navigation";

export async function GET(request: NextRequest) {
  try {
    const response = new NextResponse(null);
    const supabase = createSupabaseRouteClient(request, response);
    const { data: auth } = await supabase.auth.getUser();
    const role = getUserRole(auth.user);
    if (role !== "admin" && role !== "super_admin") return unauthorized();

    const db = createSupabaseAdminClient();
    const { data, error } = await db.from("users").select("id, role, email, phone, status, full_name, about, created_at").order("created_at", { ascending: false });
    if (error) return serverError(error.message);

    return ok({ users: data });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "User lookup failed");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const response = new NextResponse(null);
    const supabase = createSupabaseRouteClient(request, response);
    const { data: auth } = await supabase.auth.getUser();
    const role = getUserRole(auth.user);
    if (role !== "admin" && role !== "super_admin") return unauthorized();

    const body = await request.json();
    const userId = body.id as string | undefined;
    if (!userId) return badRequest("User id is required");

    const db = createSupabaseAdminClient();
    const userUpdate = {
      email: body.email,
      phone: body.phone ?? null,
      status: body.status ?? "active",
      full_name: body.fullName ?? null,
      about: body.about ?? null,
      role: body.role,
    };

    const { error: userError } = await db.from("users").update(userUpdate).eq("id", userId);
    if (userError) return badRequest(userError.message);

    if (body.role) {
      await db.auth.admin.updateUserById(userId, {
        user_metadata: {
          role: body.role,
          phone: body.phone ?? null,
          full_name: body.fullName ?? null,
          about: body.about ?? null,
        },
        app_metadata: {
          role: body.role,
        },
      });
    }

    return ok({ message: "User updated" });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "User update failed");
  }
}
