import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Pill } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — Admin" }] }),
  component: () => (
    <PortalLayout role="admin">
      <AdminPrescriptions />
    </PortalLayout>
  ),
});

function AdminPrescriptions() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["prescriptions"], queryFn: () => api.getPrescriptions() });
  const patientsQ = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });
  const doctorsQ = useQuery({ queryKey: ["doctors"], queryFn: () => api.getDoctors() });

  const [form, setForm] = useState<any>({});

  const create = useMutation({
    mutationFn: () =>
      api.createPrescription({
        ...form,
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
      }),
    onSuccess: () => {
      toast.success("Prescription saved");
      setForm({});
      qc.invalidateQueries({ queryKey: ["prescriptions"] });
    },
    onError: (err: any) => toast.error(err?.message || "Failed"),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.drug_name || !form.dosage) {
      toast.error("All fields are required.");
      return;
    }
    create.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Prescriptions</h1>
      </div>

      <Card>
        <CardHeader><CardTitle>Create prescription</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Patient</Label>
              <Select value={form.patient_id || ""} onValueChange={(v) => setForm((f: any) => ({ ...f, patient_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Patient" /></SelectTrigger>
                <SelectContent>
                  {(patientsQ.data || []).map((p: any) => (
                    <SelectItem key={p.id} value={String(p.id)}>{p.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Doctor</Label>
              <Select value={form.doctor_id || ""} onValueChange={(v) => setForm((f: any) => ({ ...f, doctor_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Doctor" /></SelectTrigger>
                <SelectContent>
                  {(doctorsQ.data || []).map((d: any) => (
                    <SelectItem key={d.id} value={String(d.id)}>{d.full_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Drug name</Label>
              <Input value={form.drug_name || ""} onChange={(e) => setForm((f: any) => ({ ...f, drug_name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Dosage</Label>
              <Input value={form.dosage || ""} onChange={(e) => setForm((f: any) => ({ ...f, dosage: e.target.value }))} />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save prescription
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {q.isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : !q.data || q.data.length === 0 ? (
            <div className="p-6"><EmptyState icon={Pill} title="No prescriptions yet" /></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Drug</TableHead>
                    <TableHead>Dosage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {q.data.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.patient_name || `Patient #${p.patient_id}`}</TableCell>
                      <TableCell>{p.doctor_name || `Doctor #${p.doctor_id}`}</TableCell>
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
