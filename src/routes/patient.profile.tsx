import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/patient/profile")({
  head: () => ({ meta: [{ title: "My Profile — Riverside General" }] }),
  component: () => (
    <PortalLayout role="patient">
      <PatientProfile />
    </PortalLayout>
  ),
});

function PatientProfile() {
  const { session } = useAuth();
  const id = session?.patient_id;
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["patient", id],
    queryFn: () => api.getPatient(id!),
    enabled: !!id,
  });

  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    try {
      await api.updatePatient(id, form);
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["patient", id] });
    } catch (err: any) {
      toast.error(err?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">My profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your personal and contact details up to date.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name">
                <Input value={form.full_name || ""} onChange={set("full_name")} />
              </Field>
              <Field label="Age">
                <Input value={form.age || ""} onChange={set("age")} />
              </Field>
              <Field label="Gender">
                <Input value={form.gender || ""} onChange={set("gender")} />
              </Field>
              <Field label="Phone Number">
                <Input value={form.phone || ""} onChange={set("phone")} />
              </Field>
              <Field label="Hospital Card Number">
                <Input value={form.card_number || ""} onChange={set("card_number")} />
              </Field>
              <Field label="Address">
                <Input value={form.address || ""} onChange={set("address")} />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save changes
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
