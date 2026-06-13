"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type DoctorResult = {
  doctor_id: string;
  doctor_user_id: string;
  full_name: string;
  specialization: string;
  treatment_type: string;
  qualification: string | null;
  experience: number;
  consultation_fee: number;
  rating: number;
  city: string | null;
  clinic_name: string | null;
  matching_disease: string | null;
  relevance_score: number | null;
};

export default function PatientSearchPage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<DoctorResult[]>([]);

  async function runSearch() {
    setSearching(true);
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (city) params.set("city", city);
    if (specialization) params.set("specialization", specialization);
    const response = await fetch(`/api/doctors?${params.toString()}`, { cache: "no-store" });
    const payload = (await response.json()) as { items?: DoctorResult[]; error?: string };
    if (!response.ok) {
      toast.error(payload.error ?? "Search failed");
      setSearching(false);
      return;
    }
    setResults(payload.items ?? []);
    setSearching(false);
    setLoading(false);
  }

  useEffect(() => {
    void runSearch();

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("doctor-search-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "doctors" }, () => {
        void runSearch();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "clinics" }, () => {
        void runSearch();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "doctor_diseases" }, () => {
        void runSearch();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Search doctors</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">Find the right doctor</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Search the live doctor directory by city, specialization, and treatment style. Results refresh when records change.
        </p>
      </div>

      <Card className="border-slate-800 bg-slate-900">
        <CardContent className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-4">
          <Input placeholder="Query, disease, or clinic" value={query} onChange={(event) => setQuery(event.target.value)} />
          <Input placeholder="Specialization" value={specialization} onChange={(event) => setSpecialization(event.target.value)} />
          <Input placeholder="City" value={city} onChange={(event) => setCity(event.target.value)} />
          <Button className="rounded-xl" onClick={() => void runSearch()} disabled={searching}>
            <Search className="mr-2 h-4 w-4" />
            {searching ? "Searching..." : "Search"}
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <Card className="border-slate-800 bg-slate-900">
          <CardContent className="p-6 text-sm text-slate-300">Loading live doctors...</CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4">
        {results.map((doctor) => (
          <Card key={doctor.doctor_id} className="border-slate-800 bg-slate-900">
            <CardHeader>
              <CardTitle>{doctor.full_name}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
              <div>
                <p>{doctor.specialization}</p>
                <p>{doctor.city ?? "No city set"} {doctor.clinic_name ? `- ${doctor.clinic_name}` : ""}</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <span>Rs {doctor.consultation_fee}</span>
                <span>{doctor.rating} rating</span>
                <Button asChild className="rounded-full" size="sm">
                  <Link
                    href={{
                      pathname: "/dashboard/patient/appointments",
                      query: {
                        doctorId: doctor.doctor_id,
                      },
                    }}
                  >
                    Book appointment
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
