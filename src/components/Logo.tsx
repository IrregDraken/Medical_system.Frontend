import { Activity } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground shadow-sm">
        <Activity className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-sm font-bold text-foreground">Riverside General</div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Hospital System
          </div>
        </div>
      )}
    </div>
  );
}
