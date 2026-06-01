import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { FileText, Loader2 } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

export const Route = createFileRoute("/admin/records")({
  head: () => ({ meta: [{ title: "Records — Admin" }] }),
  component: () => (
    <PortalLayout role="admin">
      <AdminRecords />
    </PortalLayout>
  ),
});

function AdminRecords() {
  const qc = useQueryClient();
  const recordsQ = useQuery({ queryKey: ["records"], queryFn: () => api.getRecords() });
  const patientsQ = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });
  const doctorsQ = useQuery({ queryKey: ["doctors"], queryFn: () => api.getDoctors() });

  const [form, setForm] = useState<any>({});
  const create = useMutation({
    mutationFn: () =>
      api.createRecord({
        ...form,
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
      }),
    onSuccess: () => {
      toast.success("Record saved");
      setForm({});
      qc.invalidateQueries({ queryKey: ["records"] });
    },
    onError: (err: any) => toast.error(err?.message || "Failed"),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.diagnosis || !form.treatment) {
      toast.error("All fields are required.");
      return;
    }
    create.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Records</h1>
      </div>

      <Card>
        <CardHeader><CardTitle>Create record</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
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
              <Label>Date</Label>
              <Input type="date" value={form.date || ""} onChange={(e) => setForm((f: any) => ({ ...f, date: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Diagnosis</Label>
              <Input value={form.diagnosis || ""} onChange={(e) => setForm((f: any) => ({ ...f, diagnosis: e.target.value }))} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Treatment</Label>
              <Textarea rows={3} value={form.treatment || ""} onChange={(e) => setForm((f: any) => ({ ...f, treatment: e.target.value }))} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save record
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {recordsQ.isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : !recordsQ.data || recordsQ.data.length === 0 ? (
            <div className="p-6"><EmptyState icon={FileText} title="No records yet" /></div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Diagnosis</TableHead>
                    <TableHead>Treatment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recordsQ.data.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.date || "—"}</TableCell>
                      <TableCell>{r.patient_name || `Patient #${r.patient_id}`}</TableCell>
                      <TableCell>{r.doctor_name || `Doctor #${r.doctor_id}`}</TableCell>
                      <TableCell>{r.diagnosis}</TableCell>
                      <TableCell>{r.treatment}</TableCell>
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
