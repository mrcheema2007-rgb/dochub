import { type NextRequest, NextResponse } from "next/server";
import { authRegisterSchema } from "@/lib/validators";
import { attachCookies, badRequest, ok, serverError } from "@/lib/api";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

const loginSchema = authRegisterSchema.pick({ email: true, password: true });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid login payload", parsed.error.flatten());
    }

    const response = new NextResponse(null);
    const supabase = createSupabaseRouteClient(request, response);
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return badRequest(error.message);

    return attachCookies(response, ok({ user: data.user, session: data.session }));
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Login failed");
  }
}
