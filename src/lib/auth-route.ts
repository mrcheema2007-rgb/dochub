import type { NextRequest, NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/supabase/route";

export async function getRouteUser(request: NextRequest, response: NextResponse) {
  const supabase = createSupabaseRouteClient(request, response);
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return { supabase, user: null, error };
  }

  return { supabase, user: data.user, error: null };
}
