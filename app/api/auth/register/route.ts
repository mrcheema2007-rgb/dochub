import { type NextRequest, NextResponse } from "next/server";
import { authRegisterSchema } from "@/lib/validators";
import { attachCookies, badRequest, created, serverError } from "@/lib/api";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = authRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid registration payload", parsed.error.flatten());
    }

    const response = new NextResponse(null);
    const supabase = createSupabaseRouteClient(request, response);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          phone: parsed.data.phone ?? null,
          role: "patient",
        },
      },
    });

    if (error) return badRequest(error.message);

    return attachCookies(
      response,
      created({
      user: data.user,
      session: data.session,
      message: "Registration completed. Verify your email to continue.",
      }),
    );
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Registration failed");
  }
}
