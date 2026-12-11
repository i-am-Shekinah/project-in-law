import type { EffectiveBookingStatus } from "@/types";
import { Badge } from "@/components/ui/badge";

export function BookingStatusBadge({
  status,
}: {
  status: EffectiveBookingStatus;
}) {
  if (status === "upcoming") {
    return <Badge variant="success">Upcoming (Fictional)</Badge>;
  }
  if (status === "completed") {
    return <Badge variant="ivory">Completed</Badge>;
  }
  return <Badge variant="burgundy">Cancelled</Badge>;
}
