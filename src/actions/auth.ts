"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDashboardHome, getUserRole } from "@/lib/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { authRegisterSchema } from "@/lib/validators";

const loginSchema = authRegisterSchema.pick({ email: true, password: true });

export async function loginAction(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const payload = loginSchema.parse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  const { error } = await supabase.auth.signInWithPassword(payload);
  if (error) {
    return { error: error.message };
  }

  const { data } = await supabase.auth.getUser();
  redirect(getDashboardHome(getUserRole(data.user)));
}

export async function registerAction(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const payload = authRegisterSchema.parse({
    email: formData.get("email"),
    password: formData.get("password"),
    phone: formData.get("phone") || undefined,
    role: "patient",
  });

  const { error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: { data: { phone: payload.phone ?? null, role: payload.role } },
  });

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}

export async function forgotPasswordAction(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const email = z.string().email().parse(formData.get("email"));

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}
