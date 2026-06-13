import { type NextRequest } from "next/server";
import { z } from "zod";
import { badRequest, ok, serverError } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid email payload", parsed.error.flatten());
    }

    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${request.nextUrl.origin}/reset-password`,
    });

    if (error) return badRequest(error.message);
    return ok({ message: "Recovery email sent" });
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Password reset failed");
  }
}
