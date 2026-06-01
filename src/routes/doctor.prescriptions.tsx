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
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/doctor/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — Riverside General" }] }),
  component: () => (
    <PortalLayout role="doctor">
      <DoctorPrescriptions />
    </PortalLayout>
  ),
});

function DoctorPrescriptions() {
  const { session } = useAuth();
  const did = session?.doctor_id;
  const qc = useQueryClient();

  const q = useQuery({ queryKey: ["prescriptions"], queryFn: () => api.getPrescriptions() });
  const patientsQ = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });

  const [patientId, setPatientId] = useState("");
  const [drug, setDrug] = useState("");
  const [dosage, setDosage] = useState("");

  const create = useMutation({
    mutationFn: () =>
      api.createPrescription({
        patient_id: Number(patientId),
        doctor_id: did,
        drug_name: drug,
        dosage,
      }),
    onSuccess: () => {
      toast.success("Prescription saved");
      setPatientId("");
      setDrug("");
      setDosage("");
      qc.invalidateQueries({ queryKey: ["prescriptions"] });
    },
    onError: (err: any) => toast.error(err?.message || "Failed to save"),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !drug || !dosage) {
      toast.error("All fields are required.");
      return;
    }
    create.mutate();
  };

  const items = (q.data || []).filter((p: any) => !did || p.doctor_id === did);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Prescriptions</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create prescription</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Patient</Label>
              <Select value={patientId} onValueChange={setPatientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose patient" />
                </SelectTrigger>
                <SelectContent>
                  {(patientsQ.data || []).map((p: any) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Drug name</Label>
              <Input value={drug} onChange={(e) => setDrug(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Dosage</Label>
              <Input value={dosage} onChange={(e) => setDosage(e.target.value)} />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save prescription
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All prescriptions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {q.isLoading ? (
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
                    <TableHead>Patient</TableHead>
                    <TableHead>Drug</TableHead>
                    <TableHead>Dosage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.patient_name || `Patient #${p.patient_id}`}</TableCell>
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
