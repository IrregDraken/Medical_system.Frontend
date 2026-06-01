import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/patient/records")({
  head: () => ({ meta: [{ title: "Medical Records — Riverside General" }] }),
  component: () => (
    <PortalLayout role="patient">
      <Records />
    </PortalLayout>
  ),
});

function Records() {
  const { session } = useAuth();
  const id = session?.patient_id;
  const { data, isLoading } = useQuery({
    queryKey: ["patient_records", id],
    queryFn: () => api.getPatientRecords(id!),
    enabled: !!id,
  });
  const records = Array.isArray(data) ? data : [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Medical records</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your diagnoses and treatments.</p>
      </div>
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : records.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={FileText} title="No medical records yet" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Diagnosis</TableHead>
                    <TableHead>Treatment</TableHead>
                    <TableHead>Doctor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.date || "—"}</TableCell>
                      <TableCell>{r.diagnosis}</TableCell>
                      <TableCell>{r.treatment}</TableCell>
                      <TableCell>{r.doctor_name || `Doctor #${r.doctor_id}`}</TableCell>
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
