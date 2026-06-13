import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { getDashboardHome, getDashboardRoleFromPath, getUserRole } from "@/lib/navigation";

const protectedPrefixes = ["/dashboard", "/api"];

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          response.cookies.set({ name, value: "", ...options, maxAge: 0 });
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();
  const role = getUserRole(data.user);
  const isProtected = protectedPrefixes.some((prefix) => request.nextUrl.pathname.startsWith(prefix));

  if (isProtected && !data.user) {
    const redirectUrl = new URL("/login", request.url);
    return NextResponse.redirect(redirectUrl);
  }

  if (data.user && (request.nextUrl.pathname === "/login" || request.nextUrl.pathname === "/register")) {
    return NextResponse.redirect(new URL(getDashboardHome(role), request.url));
  }

  if (request.nextUrl.pathname === "/dashboard" || request.nextUrl.pathname === "/dashboard/") {
    return NextResponse.redirect(new URL(getDashboardHome(role), request.url));
  }

  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    const requestedRole = getDashboardRoleFromPath(request.nextUrl.pathname);
    if (requestedRole && requestedRole !== role) {
      return NextResponse.redirect(new URL(getDashboardHome(role), request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/login", "/register", "/dashboard/:path*", "/api/:path*"],
};
