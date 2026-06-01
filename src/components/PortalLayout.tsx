import { Outlet, useRouter } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { RoleSidebar } from "@/components/RoleSidebar";
import { useAuth, type Role } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";

export function PortalLayout({ role, children }: { role: Role; children?: ReactNode }) {
  const { session, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.navigate({ to: "/login" });
    } else if (session.role !== role) {
      // wrong role — bounce to login
      router.navigate({ to: "/login" });
    }
  }, [loading, session, role, router]);

  if (loading || !session || session.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-sm space-y-3 p-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <RoleSidebar role={role} />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-card/80 px-4 backdrop-blur">
            <SidebarTrigger />
            <div className="text-sm font-medium capitalize text-muted-foreground">
              {role} Portal
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children ?? <Outlet />}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
