import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Pill } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/patient/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — Riverside General" }] }),
  component: () => (
    <PortalLayout role="patient">
      <Prescriptions />
    </PortalLayout>
  ),
});

function Prescriptions() {
  const { session } = useAuth();
  const id = session?.patient_id;
  const { data, isLoading } = useQuery({
    queryKey: ["patient_prescriptions", id],
    queryFn: () => api.getPatientPrescriptions(id!),
    enabled: !!id,
  });
  const items = Array.isArray(data) ? data : [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Prescriptions</h1>
        <p className="mt-1 text-sm text-muted-foreground">Active and historical prescriptions.</p>
      </div>
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Pill} title="No prescriptions yet" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Drug</TableHead>
                    <TableHead>Dosage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.drug_name}</TableCell>
                      <TableCell>{p.dosage}</TableCell>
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
