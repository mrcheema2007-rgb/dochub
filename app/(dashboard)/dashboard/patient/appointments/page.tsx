import { AppointmentBookingForm } from "@/components/patient/appointment-booking-form";

type PatientAppointmentsPageProps = {
  searchParams?: Promise<{
    doctorId?: string;
  }>;
};

export default async function PatientAppointmentsPage({ searchParams }: PatientAppointmentsPageProps) {
  const params = await searchParams;

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Book appointment</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Create a booking request</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Choose a doctor and the clinic details will appear automatically so patients can confirm the booking faster.
        </p>
      </div>

      <AppointmentBookingForm initialDoctorId={params?.doctorId} />
    </section>
  );
}
