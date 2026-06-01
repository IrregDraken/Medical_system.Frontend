import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, Stethoscope } from "lucide-react";

import { PortalLayout } from "@/components/PortalLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/api";

export const Route = createFileRoute("/patient/doctors")({
  head: () => ({ meta: [{ title: "Our Doctors — Riverside General" }] }),
  component: () => (
    <PortalLayout role="patient">
      <DoctorsList />
    </PortalLayout>
  ),
});

function DoctorsList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => api.getDoctors(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Our doctors</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse our specialists and reach out for consultations.
        </p>
      </div>
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Could not load doctors.
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors yet" description="Check back soon." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((d: any) => (
            <Card key={d.id}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{d.full_name}</div>
                    <div className="text-xs text-muted-foreground">{d.specialty}</div>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  {d.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" /> {d.email}
                    </div>
                  )}
                  {d.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" /> {d.phone}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
