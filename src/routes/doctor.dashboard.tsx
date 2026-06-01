import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, FileText, Pill, Users } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { statusBadgeTone } from "@/lib/status";

export const Route = createFileRoute("/doctor/dashboard")({
  head: () => ({ meta: [{ title: "Doctor Dashboard — Riverside General" }] }),
  component: () => (
    <PortalLayout role="doctor">
      <DoctorDashboard />
    </PortalLayout>
  ),
});

function DoctorDashboard() {
  const { session } = useAuth();
  const did = session?.doctor_id;

  const apptQ = useQuery({ queryKey: ["appointments"], queryFn: () => api.getAppointments() });
  const recQ = useQuery({ queryKey: ["records"], queryFn: () => api.getRecords() });
  const prQ = useQuery({ queryKey: ["prescriptions"], queryFn: () => api.getPrescriptions() });

  const myAppts = (apptQ.data || []).filter(
    (a: any) => !did || a.doctor_id === did,
  );
  const myRecs = (recQ.data || []).filter((r: any) => !did || r.doctor_id === did);
  const myPr = (prQ.data || []).filter((p: any) => !did || p.doctor_id === did);
  const patientIds = new Set(myAppts.map((a: any) => a.patient_id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Doctor dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Today's clinical overview.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Patients" value={patientIds.size} icon={Users} />
        <StatCard label="Total Appointments" value={myAppts.length} icon={CalendarDays} tone="secondary" />
        <StatCard label="Total Records" value={myRecs.length} icon={FileText} />
        <StatCard label="Total Prescriptions" value={myPr.length} icon={Pill} tone="muted" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RecentCard
          title="Recent appointments"
          loading={apptQ.isLoading}
          items={myAppts.slice(0, 5).map((a: any) => ({
            primary: a.date || a.appointment_date || "—",
            secondary: a.patient_name || `Patient #${a.patient_id}`,
            badge: a.status,
          }))}
        />
        <RecentCard
          title="Recent records"
          loading={recQ.isLoading}
          items={myRecs.slice(0, 5).map((r: any) => ({
            primary: r.diagnosis,
            secondary: r.date || "—",
          }))}
        />
        <RecentCard
          title="Recent prescriptions"
          loading={prQ.isLoading}
          items={myPr.slice(0, 5).map((p: any) => ({
            primary: p.drug_name,
            secondary: p.dosage,
          }))}
        />
      </div>
    </div>
  );
}

function RecentCard({
  title,
  loading,
  items,
}: {
  title: string;
  loading: boolean;
  items: { primary: string; secondary?: string; badge?: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-20 w-full" />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing yet.</p>
        ) : (
          <ul className="divide-y">
            {items.map((it, i) => (
              <li key={i} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <div className="font-medium text-foreground">{it.primary}</div>
                  {it.secondary && (
                    <div className="text-xs text-muted-foreground">{it.secondary}</div>
                  )}
                </div>
                {it.badge && (
                  <Badge variant={statusBadgeTone(it.badge)} className="capitalize">
                    {it.badge}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
