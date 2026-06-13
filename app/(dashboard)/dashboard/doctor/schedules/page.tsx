"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function DoctorSchedulesPage() {
  const [dayRange, setDayRange] = useState("Mon-Sat");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("18:00");
  const [slotLength, setSlotLength] = useState("30");

  return (
    <section className="grid gap-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">Schedule management</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Manage schedules</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Control availability windows, slot length, and booking hours for each clinic.
        </p>
      </div>

      <Card className="border-white/70 bg-white/90 shadow-sm">
        <CardHeader>
          <CardTitle>Weekly availability</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="dayRange">Working days</Label>
            <Input id="dayRange" value={dayRange} onChange={(event) => setDayRange(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slotLength">Slot length (minutes)</Label>
            <Input id="slotLength" value={slotLength} onChange={(event) => setSlotLength(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="startTime">Start time</Label>
            <Input id="startTime" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="endTime">End time</Label>
            <Input id="endTime" value={endTime} onChange={(event) => setEndTime(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-2">
            <Button type="button" className="rounded-full" onClick={() => toast.success("Schedule published")}>
              Publish schedule
            </Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => toast.success("Holiday updated")}>
              Add holiday
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
