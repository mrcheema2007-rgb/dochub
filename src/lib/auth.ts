import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Role } from "@/types/domain";

export async function getCurrentSessionUser() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function requireRole(roles: Role[]) {
  const user = await getCurrentSessionUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const role = (user.app_metadata?.role ?? user.user_metadata?.role) as Role | undefined;
  if (!role || !roles.includes(role)) {
    throw new Error("Forbidden");
  }

  return { user, role };
}
