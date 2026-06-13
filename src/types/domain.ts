export type Role = "patient" | "doctor" | "assistant" | "admin" | "super_admin";

export type AppointmentStatus =
  | "Pending"
  | "Payment Submitted"
  | "Under Verification"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Pending" | "Verified" | "Rejected";

export type TreatmentType = "Allopathic" | "Homeopathic" | "Herbal";

export type DoctorSearchFilters = {
  query?: string;
  disease?: string;
  specialization?: string;
  treatmentType?: TreatmentType;
  city?: string;
  clinic?: string;
  availability?: string;
  minFee?: number;
  maxFee?: number;
  minRating?: number;
  minExperience?: number;
  page?: number;
  pageSize?: number;
  sort?: "relevance" | "rating" | "fee_asc" | "fee_desc" | "experience_desc";
};
