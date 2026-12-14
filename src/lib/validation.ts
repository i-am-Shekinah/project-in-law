import { z } from "zod";
import {
  isValidCalendarDate,
  isValidTimeString,
  parseLagosDateTime,
} from "./booking-lifecycle";
import { getCurrentLagosMinutes, getTodayLagosDateString } from "./formatters";

export const companionSelectionSchema = z.object({
  companionId: z.string().min(1, "Please select a gentleman to continue."),
});

export const occasionSelectionSchema = z.object({
  occasion: z.enum(
    [
      "christmas-dinner",
      "church-service",
      "family-reunion",
      "wedding",
      "introduction",
      "ex-revenge",
    ],
    { message: "Please select an occasion for your appearance." }
  ),
  venuePreference: z.enum(
    ["family-home", "restaurant", "church", "event-venue", "somewhere-dramatic"],
    { message: "Please choose a fictional venue preference." }
  ),
});

export const scheduleSelectionSchema = z
  .object({
    date: z
      .string()
      .refine((val) => isValidCalendarDate(val), {
        message: "Please choose a valid calendar date.",
      })
      .refine((val) => val >= getTodayLagosDateString(), {
        message: "Booking date cannot be in the past (Africa/Lagos time).",
      }),
    startTime: z
      .string()
      .refine((val) => isValidTimeString(val), {
        message: "Please enter a valid start time.",
      }),
    durationHours: z
      .number()
      .int()
      .refine((val) => [1, 3, 6, 12, 24].includes(val), {
        message: "Select one of our available duration packages.",
      }),
  })
  .superRefine((data, ctx) => {
    const parsed = parseLagosDateTime(data.date, data.startTime);
    if (!parsed) return;

    const today = getTodayLagosDateString();
    if (data.date === today) {
      const [hours, minutes] = data.startTime.split(":").map(Number);
      const selectedMinutes = hours * 60 + minutes;
      if (selectedMinutes <= getCurrentLagosMinutes()) {
        ctx.addIssue({
          code: "custom",
          path: ["startTime"],
          message: "For today's bookings, please choose a future time in WAT.",
        });
      }
    }
  });

export const experienceCustomisationSchema = z.object({
  addOnIds: z.array(z.string()),
  dressCode: z.enum(
    [
      "Traditional Attire",
      "Corporate Suit",
      "Smart Casual",
      "Christmas-Themed Outfit",
      "Custom Formal Wear",
    ],
    { message: "Please choose a dress code." }
  ),
  interactionPreferences: z
    .array(
      z.enum([
        "Speak respectfully to elders",
        "Participate in family conversations",
        "Help with serving food",
        "Discuss career and business",
        "Participate in family photographs",
        "Remain mysterious and sophisticated",
      ])
    )
    .min(1, "Select at least one interaction preference."),
});

export const bookingConfirmationInputSchema = z
  .object({
    ...companionSelectionSchema.shape,
    ...occasionSelectionSchema.shape,
    ...experienceCustomisationSchema.shape,
  })
  .and(scheduleSelectionSchema);

export const customerProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(50, "Display name cannot exceed 50 characters."),
  preferredTier: z
    .enum(["nonchalant", "decent", "devoted", "ceo"])
    .nullable(),
  preferredDressCode: z.enum([
    "Traditional Attire",
    "Corporate Suit",
    "Smart Casual",
    "Christmas-Themed Outfit",
    "Custom Formal Wear",
  ]),
});

export const personalProfileUpdateSchema = customerProfileSchema;

export const resourceIdSchema = z
  .string()
  .trim()
  .min(1, "Identifier is required.")
  .max(128, "Identifier is too long.");

export const notificationMarkReadSchema = z.object({
  notificationId: resourceIdSchema,
});

export const personalBookingCreateSchema = z
  .object({
    ...companionSelectionSchema.shape,
    ...occasionSelectionSchema.shape,
    ...experienceCustomisationSchema.shape,
    notes: z
      .string()
      .trim()
      .max(500, "Notes cannot exceed 500 characters.")
      .optional()
      .nullable(),
    idempotencyKey: z
      .string()
      .trim()
      .min(8, "Idempotency key must be at least 8 characters.")
      .max(128, "Idempotency key is too long.")
      .optional(),
  })
  .and(scheduleSelectionSchema);
