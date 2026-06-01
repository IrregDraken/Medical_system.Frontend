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
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/doctor/records")({
  head: () => ({ meta: [{ title: "Medical Records — Riverside General" }] }),
  component: () => (
    <PortalLayout role="doctor">
      <DoctorRecords />
    </PortalLayout>
  ),
});

function DoctorRecords() {
  const { session } = useAuth();
  const did = session?.doctor_id;
  const qc = useQueryClient();

  const recordsQ = useQuery({ queryKey: ["records"], queryFn: () => api.getRecords() });
  const patientsQ = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });

  const [patientId, setPatientId] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatment, setTreatment] = useState("");
  const [date, setDate] = useState("");

  const create = useMutation({
    mutationFn: () =>
      api.createRecord({
        patient_id: Number(patientId),
        doctor_id: did,
        diagnosis,
        treatment,
        date,
      }),
    onSuccess: () => {
      toast.success("Record saved");
      setPatientId("");
      setDiagnosis("");
      setTreatment("");
      setDate("");
      qc.invalidateQueries({ queryKey: ["records"] });
    },
    onError: (err: any) => toast.error(err?.message || "Failed to save"),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !diagnosis || !treatment) {
      toast.error("Patient, diagnosis and treatment are required.");
      return;
    }
    create.mutate();
  };

  const records = (recordsQ.data || []).filter((r: any) => !did || r.doctor_id === did);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Medical records</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create new record</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Patient</Label>
              <Select value={patientId} onValueChange={setPatientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose patient" />
                </SelectTrigger>
                <SelectContent>
                  {(patientsQ.data || []).map((p: any) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.full_name} — {p.card_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Diagnosis</Label>
              <Input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Treatment</Label>
              <Textarea value={treatment} onChange={(e) => setTreatment(e.target.value)} rows={3} />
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
        <CardHeader>
          <CardTitle>All records</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recordsQ.isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : records.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={FileText} title="No records yet" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Diagnosis</TableHead>
                    <TableHead>Treatment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell>{r.date || "—"}</TableCell>
                      <TableCell>{r.patient_name || `Patient #${r.patient_id}`}</TableCell>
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
