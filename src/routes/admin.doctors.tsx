import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Stethoscope } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";

export const Route = createFileRoute("/admin/doctors")({
  head: () => ({ meta: [{ title: "Doctors — Admin" }] }),
  component: () => (
    <PortalLayout role="admin">
      <AdminDoctors />
    </PortalLayout>
  ),
});

function AdminDoctors() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["doctors"], queryFn: () => api.getDoctors() });
  const [form, setForm] = useState<any>({});

  const create = useMutation({
    mutationFn: () => api.createDoctor(form),
    onSuccess: () => {
      toast.success("Doctor added");
      setForm({});
      qc.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err: any) => toast.error(err?.message || "Failed"),
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.username || !form.password) {
      toast.error("Name, username and password are required.");
      return;
    }
    create.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Doctors</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add new doctor</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <F label="Full Name"><Input value={form.full_name || ""} onChange={set("full_name")} /></F>
            <F label="Specialty"><Input value={form.specialty || ""} onChange={set("specialty")} /></F>
            <F label="Email"><Input type="email" value={form.email || ""} onChange={set("email")} /></F>
            <F label="Phone Number"><Input value={form.phone || ""} onChange={set("phone")} /></F>
            <F label="Username"><Input value={form.username || ""} onChange={set("username")} /></F>
            <F label="Password"><Input type="password" value={form.password || ""} onChange={set("password")} /></F>
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add doctor
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All doctors</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {q.isLoading ? (
            <Skeleton className="m-6 h-24" />
          ) : !q.data || q.data.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={Stethoscope} title="No doctors yet" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {q.data.map((d: any) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.full_name}</TableCell>
                      <TableCell>{d.specialty}</TableCell>
                      <TableCell>{d.email}</TableCell>
                      <TableCell>{d.phone}</TableCell>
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
