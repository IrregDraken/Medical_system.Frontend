import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Loader2 } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { statusBadgeTone } from "@/lib/status";

export const Route = createFileRoute("/patient/appointments")({
  head: () => ({ meta: [{ title: "Appointments — Riverside General" }] }),
  component: () => (
    <PortalLayout role="patient">
      <Appointments />
    </PortalLayout>
  ),
});

function Appointments() {
  const { session } = useAuth();
  const id = session?.patient_id;
  const qc = useQueryClient();

  const doctorsQ = useQuery({ queryKey: ["doctors"], queryFn: () => api.getDoctors() });
  const apptsQ = useQuery({
    queryKey: ["patient_appointments", id],
    queryFn: () => api.getPatientAppointments(id!),
    enabled: !!id,
  });

  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");

  const book = useMutation({
    mutationFn: () =>
      api.createAppointment({
        patient_id: id,
        doctor_id: Number(doctorId),
        date,
        reason,
        status: "pending",
      }),
    onSuccess: () => {
      toast.success("Appointment requested");
      setDoctorId("");
      setDate("");
      setReason("");
      qc.invalidateQueries({ queryKey: ["patient_appointments", id] });
    },
    onError: (err: any) => toast.error(err?.message || "Booking failed"),
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !date) {
      toast.error("Please choose a doctor and date");
      return;
    }
    book.mutate();
  };

  const appts = Array.isArray(apptsQ.data) ? apptsQ.data : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Appointments</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Book new appointments and track your visit history.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Book a new appointment</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBook} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Doctor</Label>
              <Select value={doctorId} onValueChange={setDoctorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
                <SelectContent>
                  {(doctorsQ.data || []).map((d: any) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.full_name} — {d.specialty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
              <Label>Reason (optional)</Label>
              <Input value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={book.isPending}>
                {book.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Book appointment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {apptsQ.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : appts.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No appointments yet" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appts.map((a: any) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.date || a.appointment_date || "—"}</TableCell>
                      <TableCell>{a.doctor_name || `Doctor #${a.doctor_id}`}</TableCell>
                      <TableCell>{a.reason || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={statusBadgeTone(a.status)} className="capitalize">
                          {a.status || "pending"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
