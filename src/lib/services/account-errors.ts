import { NextResponse } from "next/server";
import { UnauthenticatedError } from "@/lib/auth";
import { DatabaseConfigurationError } from "@/lib/db";

export class ValidationError extends Error {
  readonly status = 400;

  constructor(message = "Invalid request input.") {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  readonly status = 404;

  constructor(message = "Requested record was not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ConflictError extends Error {
  readonly status = 409;

  constructor(message = "Operation conflicts with current record state.") {
    super(message);
    this.name = "ConflictError";
  }
}

export class DatabaseUnavailableError extends Error {
  readonly status = 503;

  constructor(
    message = "The personal concierge database is temporarily unavailable. Please try again."
  ) {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

const DB_ERROR_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "P1001",
  "P1002",
  "P1008",
  "P1017",
  "53000",
  "57P01",
]);

/**
 * Classifies unknown database/Prisma errors into safe service errors without
 * leaking connection strings or internal stack details.
 */
export function classifyAccountError(error: unknown): Error {
  if (
    error instanceof UnauthenticatedError ||
    error instanceof ValidationError ||
    error instanceof NotFoundError ||
    error instanceof ConflictError ||
    error instanceof DatabaseUnavailableError
  ) {
    return error;
  }

  if (error instanceof DatabaseConfigurationError) {
    return new DatabaseUnavailableError();
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code ?? "");
    if (DB_ERROR_CODES.has(code)) {
      return new DatabaseUnavailableError();
    }
  }

  return error instanceof Error
    ? new Error("An unexpected server error occurred.")
    : new Error("An unexpected server error occurred.");
}

/**
 * Maps service errors to structured JSON HTTP responses for protected API routes.
 */
export function accountErrorResponse(error: unknown): NextResponse {
  const classified = classifyAccountError(error);

  if (classified instanceof UnauthenticatedError) {
    return NextResponse.json({ error: classified.message }, { status: 401 });
  }
  if (classified instanceof ValidationError) {
    return NextResponse.json({ error: classified.message }, { status: 400 });
  }
  if (classified instanceof NotFoundError) {
    return NextResponse.json({ error: classified.message }, { status: 404 });
  }
  if (classified instanceof ConflictError) {
    return NextResponse.json({ error: classified.message }, { status: 409 });
  }
  if (classified instanceof DatabaseUnavailableError) {
    return NextResponse.json({ error: classified.message }, { status: 503 });
  }

  return NextResponse.json(
    { error: "Unable to complete request right now." },
    { status: 500 }
  );
}
