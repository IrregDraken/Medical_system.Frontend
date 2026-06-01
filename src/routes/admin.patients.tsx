import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, Users } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/patients")({
  head: () => ({ meta: [{ title: "Patients — Admin" }] }),
  component: () => (
    <PortalLayout role="admin">
      <AdminPatients />
    </PortalLayout>
  ),
});

function AdminPatients() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["patients"], queryFn: () => api.getPatients() });
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<any>({});

  const create = useMutation({
    mutationFn: () => api.registerPatient(form),
    onSuccess: () => {
      toast.success("Patient registered");
      setForm({});
      qc.invalidateQueries({ queryKey: ["patients"] });
    },
    onError: (err: any) => toast.error(err?.message || "Failed"),
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.card_number) {
      toast.error("Full name and card number are required.");
      return;
    }
    create.mutate();
  };

  const patients = q.data || [];
  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    if (!s) return patients;
    return patients.filter(
      (p: any) =>
        (p.full_name || "").toLowerCase().includes(s) ||
        (p.card_number || "").toLowerCase().includes(s) ||
        (p.phone || "").toLowerCase().includes(s),
    );
  }, [patients, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Patients</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Register new patient</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <F label="Full Name"><Input value={form.full_name || ""} onChange={set("full_name")} /></F>
            <F label="Age"><Input value={form.age || ""} onChange={set("age")} /></F>
            <F label="Gender"><Input value={form.gender || ""} onChange={set("gender")} /></F>
            <F label="Phone Number"><Input value={form.phone || ""} onChange={set("phone")} /></F>
            <F label="Hospital Card Number"><Input value={form.card_number || ""} onChange={set("card_number")} /></F>
            <F label="Address"><Input value={form.address || ""} onChange={set("address")} /></F>
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Register patient
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle>All patients</CardTitle>
          <Input
            placeholder="Search by name, card or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </CardHeader>
        <CardContent className="p-0">
          {q.isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Users} title="No patients found" />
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
                    <TableHead>Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.full_name}</TableCell>
                      <TableCell>{p.age}</TableCell>
                      <TableCell>{p.gender}</TableCell>
                      <TableCell>{p.phone}</TableCell>
                      <TableCell>{p.card_number}</TableCell>
                      <TableCell>{p.address}</TableCell>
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

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
