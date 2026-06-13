export const roles = ["patient", "doctor", "assistant", "admin", "super_admin"] as const;
export const treatmentTypes = ["Allopathic", "Homeopathic", "Herbal"] as const;
export const appointmentStatuses = [
  "Pending",
  "Payment Submitted",
  "Under Verification",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;
export const paymentStatuses = ["Pending", "Verified", "Rejected"] as const;
