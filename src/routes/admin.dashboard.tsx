import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, FileText, Pill, Stethoscope, Users } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { StatCard } from "@/components/StatCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{ title: "Admin Dashboard — Riverside General" }] }),
  component: () => (
    <PortalLayout role="admin">
      <AdminDashboard />
    </PortalLayout>
  ),
});

function AdminDashboard() {
  const pts = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });
  const docs = useQuery({ queryKey: ["doctors"], queryFn: () => api.getDoctors() });
  const apps = useQuery({ queryKey: ["appointments"], queryFn: () => api.getAppointments() });
  const recs = useQuery({ queryKey: ["records"], queryFn: () => api.getRecords() });
  const pres = useQuery({ queryKey: ["prescriptions"], queryFn: () => api.getPrescriptions() });

  const c = (q: any) => (Array.isArray(q.data) ? q.data.length : 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Admin dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Hospital-wide overview.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total Patients" value={c(pts)} icon={Users} />
        <StatCard label="Total Doctors" value={c(docs)} icon={Stethoscope} tone="secondary" />
        <StatCard label="Total Appointments" value={c(apps)} icon={CalendarDays} />
        <StatCard label="Total Records" value={c(recs)} icon={FileText} tone="muted" />
        <StatCard label="Total Prescriptions" value={c(pres)} icon={Pill} tone="secondary" />
      </div>
    </div>
  );
}
