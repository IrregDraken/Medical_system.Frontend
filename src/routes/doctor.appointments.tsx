import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarDays } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { statusBadgeTone } from "@/lib/status";

export const Route = createFileRoute("/doctor/appointments")({
  head: () => ({ meta: [{ title: "Appointments — Riverside General" }] }),
  component: () => (
    <PortalLayout role="doctor">
      <DoctorAppointments />
    </PortalLayout>
  ),
});

function DoctorAppointments() {
  const { session } = useAuth();
  const did = session?.doctor_id;
  const qc = useQueryClient();

  const q = useQuery({ queryKey: ["appointments"], queryFn: () => api.getAppointments() });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.updateAppointment(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      toast.success("Appointment updated");
    },
    onError: (err: any) => toast.error(err?.message || "Update failed"),
  });

  const appts = (q.data || []).filter((a: any) => !did || a.doctor_id === did);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Appointments</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve, reject, or complete patient appointments.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          {q.isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : appts.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={CalendarDays} title="No appointments" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appts.map((a: any) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.date || a.appointment_date || "—"}</TableCell>
                      <TableCell>{a.patient_name || `Patient #${a.patient_id}`}</TableCell>
                      <TableCell>{a.reason || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={statusBadgeTone(a.status)} className="capitalize">
                          {a.status || "pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={update.isPending}
                            onClick={() => update.mutate({ id: a.id, status: "approved" })}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={update.isPending}
                            onClick={() => update.mutate({ id: a.id, status: "rejected" })}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            disabled={update.isPending}
                            onClick={() => update.mutate({ id: a.id, status: "completed" })}
                          >
                            Complete
                          </Button>
                        </div>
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
