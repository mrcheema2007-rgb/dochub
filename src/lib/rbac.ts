import type { Role } from "@/types/domain";

export const roleLabels: Record<Role, string> = {
  patient: "Patient",
  doctor: "Doctor",
  assistant: "Assistant",
  admin: "Admin",
  super_admin: "Super Admin",
};

export function canAccessDashboard(role: Role, target: Role) {
  if (role === "super_admin") return true;
  if (role === "admin") return target !== "super_admin";
  return role === target;
}
