export function statusBadgeTone(
  status?: string,
): "default" | "secondary" | "destructive" | "outline" {
  const s = (status || "").toLowerCase();
  if (s === "approved") return "default";
  if (s === "completed") return "secondary";
  if (s === "rejected") return "destructive";
  return "outline";
}
