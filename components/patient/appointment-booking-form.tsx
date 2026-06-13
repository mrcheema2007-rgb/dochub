"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Stethoscope, TimerReset } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type DoctorOption = {
  doctor_id: string;
  full_name: string;
  specialization: string;
  consultation_fee: number;
  rating: number;
  city: string | null;
  clinic_name: string | null;
};

type DoctorDetail = {
  id: string;
  user_id: string;
  specialization: string;
  treatment_type: string;
  experience: number;
  consultation_fee: number;
  rating: number;
  bio: string | null;
  users?: { full_name: string | null; email: string | null; phone: string | null; about: string | null } | null;
  clinics?: Array<{
    id: string;
    clinic_name: string;
    address: string;
    city: string;
    contact_number: string | null;
    working_hours: string | null;
  }>;
  schedules?: Array<{
    id: string;
    clinic_id: string;
    day: string;
    start_time: string;
    end_time: string;
    is_available: boolean;
  }>;
  doctor_diseases?: Array<{ disease: string }>;
};

type AppointmentBookingFormProps = {
  initialDoctorId?: string;
};

function toDateTimeLocal(value: Date) {
  const pad = (n: number) => `${n}`.padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

export function AppointmentBookingForm({ initialDoctorId }: AppointmentBookingFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [doctorOptions, setDoctorOptions] = useState<DoctorOption[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(initialDoctorId ?? "");
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDetail | null>(null);
  const [appointmentDate, setAppointmentDate] = useState(() => toDateTimeLocal(new Date()));
  const [reason, setReason] = useState("");

  const selectedClinic = useMemo(() => selectedDoctor?.clinics?.[0] ?? null, [selectedDoctor]);
  const selectedSchedule = useMemo(
    () => selectedDoctor?.schedules?.find((schedule) => schedule.is_available) ?? selectedDoctor?.schedules?.[0] ?? null,
    [selectedDoctor],
  );

  useEffect(() => {
    async function loadDoctors() {
      const response = await fetch("/api/doctors?pageSize=50", { cache: "no-store" });
      const payload = (await response.json()) as { items?: DoctorOption[]; error?: string };
      if (!response.ok) {
        toast.error(payload.error ?? "Failed to load doctors");
        return;
      }
      const nextDoctors = payload.items ?? [];
      setDoctorOptions(nextDoctors);
      setSelectedDoctorId((current) => current || nextDoctors[0]?.doctor_id || "");
    }

    void loadDoctors();

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("patient-doctor-search-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "doctors" }, () => {
        void loadDoctors();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "clinics" }, () => {
        void loadDoctors();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "schedules" }, () => {
        void loadDoctors();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!selectedDoctorId) return;

    async function loadDoctorDetail() {
      const response = await fetch(`/api/doctors/${selectedDoctorId}`, { cache: "no-store" });
      const payload = (await response.json()) as { doctor?: DoctorDetail; error?: string };
      if (!response.ok) {
        toast.error(payload.error ?? "Failed to load doctor details");
        return;
      }
      setSelectedDoctor(payload.doctor ?? null);
    }

    void loadDoctorDetail();
  }, [selectedDoctorId]);

  useEffect(() => {
    if (selectedSchedule) {
      setAppointmentDate(toDateTimeLocal(new Date()));
    }
  }, [selectedSchedule?.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data: userData } = await supabase.auth.getUser();

      if (!selectedDoctor || !selectedClinic || !selectedSchedule) {
        toast.error("Doctor, clinic, or schedule data is missing");
        return;
      }

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientUserId: userData.user?.id,
          doctorId: selectedDoctor.id,
          clinicId: selectedClinic.id,
          scheduleId: selectedSchedule.id,
          appointmentDate: new Date(appointmentDate).toISOString(),
          reason: reason || undefined,
        }),
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(payload.error ?? "Appointment booking failed");
        return;
      }

      toast.success("Appointment request submitted");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Appointment booking failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <Card className="border-slate-800 bg-slate-900 shadow-sm">
        <CardContent className="grid gap-5 p-6">
          <div>
            <div className="flex items-center gap-3 text-cyan-400">
              <CalendarDays className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-[0.35em]">Book appointment</span>
            </div>
            <CardTitle className="mt-3 text-3xl tracking-tight">Select a doctor and live details appear instantly</CardTitle>
          </div>

          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <Label htmlFor="doctor">Doctor</Label>
              <select
                id="doctor"
                className="h-11 rounded-xl border border-slate-700 bg-slate-950/70 px-3 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
                value={selectedDoctorId}
                onChange={(event) => setSelectedDoctorId(event.target.value)}
              >
                {doctorOptions.map((doctor) => (
                  <option key={doctor.doctor_id} value={doctor.doctor_id}>
                    {doctor.full_name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="clinic">Clinic</Label>
                <Input id="clinic" value={selectedClinic?.clinic_name ?? "Loading clinic..."} readOnly />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="slot">Schedule</Label>
                <Input
                  id="slot"
                  value={selectedSchedule ? `${selectedSchedule.day} ${selectedSchedule.start_time} - ${selectedSchedule.end_time}` : "Loading schedule..."}
                  readOnly
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="date">Appointment date</Label>
                <Input id="date" type="datetime-local" value={appointmentDate} onChange={(event) => setAppointmentDate(event.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reason">Reason for visit</Label>
                <Input
                  id="reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Describe symptoms or goal"
                />
              </div>
            </div>

            <Button type="submit" className="rounded-xl" disabled={loading}>
              <CalendarDays className="h-4 w-4" />
              {loading ? "Submitting..." : "Submit booking request"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Card className="border-slate-800 bg-slate-900 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Doctor details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-slate-300">
            <div className="rounded-2xl bg-slate-950/70 p-4">
              <p className="text-lg font-semibold text-slate-50">{selectedDoctor?.users?.full_name ?? "Select a doctor"}</p>
              <p>{selectedDoctor?.specialization ?? "Speciality loads from the database"}</p>
              <p>{selectedDoctor?.treatment_type ?? "Treatment type"}</p>
            </div>
            <div className="grid gap-3 rounded-2xl bg-slate-950/70 p-4 text-slate-200">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-cyan-400" />
                {selectedClinic ? `${selectedClinic.city} - ${selectedClinic.clinic_name}` : "Clinic details will appear here"}
              </div>
              <div className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-cyan-400" />
                Rs {selectedDoctor?.consultation_fee ?? 0} consultation fee
              </div>
              <div className="flex items-center gap-2">
                <TimerReset className="h-4 w-4 text-cyan-400" />
                {selectedDoctor?.experience ?? 0} years experience - {selectedDoctor?.rating ?? 0} rating
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800 bg-slate-950 text-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white">Booking summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-slate-200">
            <p>
              Doctor: <span className="font-medium text-white">{selectedDoctor?.users?.full_name ?? "Not selected"}</span>
            </p>
            <p>
              Clinic: <span className="font-medium text-white">{selectedClinic?.clinic_name ?? "Not selected"}</span>
            </p>
            <p>
              Schedule: <span className="font-medium text-white">{selectedSchedule ? selectedSchedule.day : "Not selected"}</span>
            </p>
            <p>Doctor details are loaded from the live database and refresh automatically if the record changes.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
