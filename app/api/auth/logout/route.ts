import { type NextRequest, NextResponse } from "next/server";
import { attachCookies, ok, serverError } from "@/lib/api";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export async function POST(request: NextRequest) {
  try {
    const response = new NextResponse(null);
    const supabase = createSupabaseRouteClient(request, response);
    const { error } = await supabase.auth.signOut();
    if (error) {
      return serverError(error.message);
    }
    return attachCookies(response, ok({ message: "Logged out" }));
  } catch (error) {
    return serverError(error instanceof Error ? error.message : "Logout failed");
  }
}
