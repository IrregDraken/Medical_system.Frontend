import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/doctor/patients")({
  head: () => ({ meta: [{ title: "My Patients — Riverside General" }] }),
  component: () => (
    <PortalLayout role="doctor">
      <DoctorPatients />
    </PortalLayout>
  ),
});

function DoctorPatients() {
  const { session } = useAuth();
  const did = session?.doctor_id;
  const apptsQ = useQuery({ queryKey: ["appointments"], queryFn: () => api.getAppointments() });
  const patientsQ = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });

  const myPatients = useMemo(() => {
    const appts = apptsQ.data || [];
    const patients = patientsQ.data || [];
    const ids = new Set(
      appts.filter((a: any) => !did || a.doctor_id === did).map((a: any) => a.patient_id),
    );
    return patients.filter((p: any) => ids.has(p.id));
  }, [apptsQ.data, patientsQ.data, did]);

  const loading = apptsQ.isLoading || patientsQ.isLoading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Assigned patients</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Patients you have appointments with.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <Skeleton className="m-6 h-24" />
          ) : myPatients.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Users} title="No patients assigned yet" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Card #</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myPatients.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.full_name}</TableCell>
                      <TableCell>{p.age}</TableCell>
                      <TableCell>{p.gender}</TableCell>
                      <TableCell>{p.phone}</TableCell>
                      <TableCell>{p.card_number}</TableCell>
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
