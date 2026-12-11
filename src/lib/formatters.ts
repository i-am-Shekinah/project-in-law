import { format } from "date-fns";
import { TZDate } from "@date-fns/tz";
import { isValidCalendarDate, isValidTimeString } from "./booking-lifecycle";
import { LAGOS_TIMEZONE } from "./constants";

const ngnFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatNGN(amount: number): string {
  return ngnFormatter.format(Math.round(amount));
}

export function formatBookingDate(dateStr: string): string {
  if (!dateStr) return "Not selected";
  if (!isValidCalendarDate(dateStr)) return "Invalid date";
  const [year, month, day] = dateStr.split("-").map(Number);
  const lagosDate = new TZDate(year, month - 1, day, 12, 0, 0, LAGOS_TIMEZONE);
  return format(lagosDate, "EEEE, d MMMM yyyy");
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return "—";
  if (!isValidCalendarDate(dateStr)) return "Invalid date";
  const [year, month, day] = dateStr.split("-").map(Number);
  const lagosDate = new TZDate(year, month - 1, day, 12, 0, 0, LAGOS_TIMEZONE);
  return format(lagosDate, "d MMM yyyy");
}

export function formatTimeWAT(timeStr: string): string {
  if (!timeStr) return "Not selected";
  if (!isValidTimeString(timeStr)) return timeStr;
  const [hoursStr, minutesStr] = timeStr.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period} WAT`;
}

export function formatDuration(hours: number): string {
  return hours === 1 ? "1 hour" : `${hours} hours`;
}

export function getTodayLagosDateString(): string {
  const now = new TZDate(new Date(), LAGOS_TIMEZONE);
  return format(now, "yyyy-MM-dd");
}

export function getCurrentLagosMinutes(): number {
  const now = new TZDate(new Date(), LAGOS_TIMEZONE);
  return now.getHours() * 60 + now.getMinutes();
}
