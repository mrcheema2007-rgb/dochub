import type { Role } from "@/types/domain";

export const roleHome: Record<Role, string> = {
  patient: "/dashboard/patient",
  doctor: "/dashboard/doctor",
  assistant: "/dashboard/assistant",
  admin: "/dashboard/admin",
  super_admin: "/dashboard/super-admin",
};

export function getUserRole(user: {
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
} | null | undefined): Role {
  const rawRole = user?.app_metadata?.role ?? user?.user_metadata?.role;
  if (
    rawRole === "patient" ||
    rawRole === "doctor" ||
    rawRole === "assistant" ||
    rawRole === "admin" ||
    rawRole === "super_admin"
  ) {
    return rawRole;
  }

  return "patient";
}

export function getDashboardHome(role: Role) {
  return roleHome[role];
}

export function getDashboardRoleFromPath(pathname: string): Role | null {
  if (pathname.startsWith("/dashboard/super-admin")) return "super_admin";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/assistant")) return "assistant";
  if (pathname.startsWith("/dashboard/doctor")) return "doctor";
  if (pathname.startsWith("/dashboard/patient")) return "patient";
  return null;
}

export function getDashboardLinks(role: Role) {
  switch (role) {
    case "patient":
      return [
        { href: "/dashboard/patient/settings", label: "Settings" },
        { href: "/dashboard/patient/search", label: "Search doctors" },
        { href: "/dashboard/patient/appointments", label: "Book appointment" },
        { href: "/dashboard/patient/history", label: "Medical history" },
        { href: "/dashboard/patient/messages", label: "Messages" },
        { href: "/dashboard/patient/payments", label: "Payment upload" },
      ];
    case "doctor":
      return [
        { href: "/dashboard/doctor/settings", label: "Settings" },
        { href: "/dashboard/doctor/appointments", label: "Appointments" },
        { href: "/dashboard/doctor/clinics", label: "Clinics" },
        { href: "/dashboard/doctor/schedules", label: "Schedules" },
        { href: "/dashboard/doctor/prescriptions", label: "Prescriptions" },
      ];
    case "assistant":
      return [
        { href: "/dashboard/assistant/settings", label: "Settings" },
        { href: "/dashboard/assistant/payments", label: "Payment verification" },
      ];
    case "admin":
      return [
        { href: "/dashboard/admin/users", label: "Users, doctors, assistants" },
        { href: "/dashboard/admin/messages", label: "Messaging access" },
      ];
    case "super_admin":
      return [
        { href: "/dashboard/super-admin", label: "Platform metrics" },
        { href: "/dashboard/super-admin/settings", label: "Global settings" },
      ];
    default:
      return [];
  }
}
