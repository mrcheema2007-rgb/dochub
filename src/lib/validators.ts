import { z } from "zod";
import { appointmentStatuses, paymentStatuses, roles, treatmentTypes } from "@/lib/constants";

export const authRegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().min(7).optional(),
  role: z.enum(roles).default("patient"),
});

export const doctorSearchSchema = z.object({
  query: z.string().optional().default(""),
  disease: z.string().optional(),
  specialization: z.string().optional(),
  treatmentType: z.enum(treatmentTypes).optional(),
  city: z.string().optional(),
  clinic: z.string().optional(),
  availability: z.string().optional(),
  minFee: z.coerce.number().optional(),
  maxFee: z.coerce.number().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  minExperience: z.coerce.number().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(["relevance", "rating", "fee_asc", "fee_desc", "experience_desc"]).default("relevance"),
});

export const appointmentCreateSchema = z.object({
  doctorId: z.string().uuid(),
  clinicId: z.string().uuid(),
  scheduleId: z.string().uuid(),
  appointmentDate: z.string().datetime(),
  reason: z.string().min(3).max(1000).optional(),
});

export const appointmentUpdateSchema = z.object({
  status: z.enum(appointmentStatuses).optional(),
  notes: z.string().max(2000).optional(),
});

export const paymentVerifySchema = z.object({
  status: z.enum(paymentStatuses),
  remarks: z.string().max(2000).optional(),
});

export const historyCreateSchema = z.object({
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),
  diagnosis: z.string().min(2),
  notes: z.string().min(2),
  symptoms: z.array(z.string()).default([]),
  reportIds: z.array(z.string().uuid()).default([]),
  labResults: z.record(z.string(), z.unknown()).default({}),
});

export const prescriptionCreateSchema = z.object({
  appointmentId: z.string().uuid(),
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),
  medicines: z.array(
    z.object({
      name: z.string().min(1),
      dosage: z.string().min(1),
      frequency: z.string().min(1),
      duration: z.string().min(1),
      notes: z.string().optional(),
    }),
  ).min(1),
});
