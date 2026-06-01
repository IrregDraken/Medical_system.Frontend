import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, FileText, Pill, User } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/patient/dashboard")({
  head: () => ({ meta: [{ title: "Patient Dashboard — Riverside General" }] }),
  component: () => (
    <PortalLayout role="patient">
      <PatientDashboard />
    </PortalLayout>
  ),
});

function PatientDashboard() {
  const { session } = useAuth();
  const id = session?.patient_id;

  const patientQ = useQuery({
    queryKey: ["patient", id],
    queryFn: () => api.getPatient(id!),
    enabled: !!id,
  });
  const apptQ = useQuery({
    queryKey: ["patient_appointments", id],
    queryFn: () => api.getPatientAppointments(id!),
    enabled: !!id,
  });
  const recQ = useQuery({
    queryKey: ["patient_records", id],
    queryFn: () => api.getPatientRecords(id!),
    enabled: !!id,
  });
  const prescQ = useQuery({
    queryKey: ["patient_prescriptions", id],
    queryFn: () => api.getPatientPrescriptions(id!),
    enabled: !!id,
  });

  const appts = Array.isArray(apptQ.data) ? apptQ.data : [];
  const upcoming = appts.filter((a: any) => {
    const s = (a.status || "").toLowerCase();
    return s === "pending" || s === "approved";
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome{patientQ.data?.full_name ? `, ${patientQ.data.full_name}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here's a quick look at your healthcare activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming Appointments" value={upcoming.length} icon={CalendarDays} />
        <StatCard
          label="Medical Records"
          value={Array.isArray(recQ.data) ? recQ.data.length : 0}
          icon={FileText}
          tone="secondary"
        />
        <StatCard
          label="Prescriptions"
          value={Array.isArray(prescQ.data) ? prescQ.data.length : 0}
          icon={Pill}
        />
        <StatCard
          label="Total Appointments"
          value={appts.length}
          icon={User}
          tone="muted"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Patient information</CardTitle>
          </CardHeader>
          <CardContent>
            {patientQ.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" /> <Skeleton className="h-4 w-48" />
              </div>
            ) : patientQ.data ? (
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <InfoRow label="Name" value={patientQ.data.full_name} />
                <InfoRow label="Age" value={patientQ.data.age} />
                <InfoRow label="Gender" value={patientQ.data.gender} />
                <InfoRow label="Phone" value={patientQ.data.phone} />
                <InfoRow label="Card #" value={patientQ.data.card_number} />
                <InfoRow label="Address" value={patientQ.data.address} />
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">No information available.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming appointments</CardTitle>
          </CardHeader>
          <CardContent>
            {apptQ.isLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
            ) : (
              <ul className="divide-y">
                {upcoming.slice(0, 5).map((a: any) => (
                  <li key={a.id} className="flex items-center justify-between py-2 text-sm">
                    <div>
                      <div className="font-medium text-foreground">
                        {a.date || a.appointment_date || "—"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {a.doctor_name || `Doctor #${a.doctor_id}`}
                      </div>
                    </div>
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs capitalize text-accent-foreground">
                      {a.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | number }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium text-foreground">{value || "—"}</dd>
    </div>
  );
}
