import type { BookingStatus } from "@/types";
import { Badge } from "@/components/ui/badge";

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  if (status === "confirmed") {
    return <Badge variant="success">Upcoming (Fictional)</Badge>;
  }
  if (status === "completed") {
    return <Badge variant="ivory">Completed</Badge>;
  }
  return <Badge variant="burgundy">Cancelled</Badge>;
}
