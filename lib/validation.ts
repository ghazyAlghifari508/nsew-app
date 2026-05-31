// NSEW Phase 2 Frontend — Form Validation Module
//
// Zod schemas (`loginSchema`, `commentSchema`, `newLogSchema`) for the App's
// three validating forms, plus their inferred TypeScript input types and a set
// of PURE, total, deterministic predicate helpers.
//
// Per the design's "Form Validation Approach", the schemas are consumed by
// `react-hook-form` + `@hookform/resolvers/zod`, while the predicate helpers
// expose the exact same rules independent of the form runtime so they can be
// exercised by the correctness property tests (Properties 25, 26, 27). Every
// helper delegates to the corresponding schema via `safeParse(...).success`, so
// the predicates can never drift from the schema rules.
//
// `LogType` / `VisibilityOption` are imported from the shared types module and
// the schema enums are pinned to those union types at compile time (see the
// `AssertNever` guards below). No `any` is used anywhere (Requirement 1.8).

import { z } from "zod";
import type { LogType, VisibilityOption } from "@/types";

// ---- Rule bounds (single source of truth for the limits) ----

/** Maximum email length accepted by the login form (R3.3). */
export const LOGIN_EMAIL_MAX_LENGTH = 254;
/** Maximum password length accepted by the login form (R3.4). */
export const LOGIN_PASSWORD_MAX_LENGTH = 128;
/** Maximum comment length accepted by the comment form (R8.9). */
export const COMMENT_MAX_LENGTH = 1000;
/** Maximum new-log content length accepted by the new-log form (R9.10). */
export const LOG_CONTENT_MAX_LENGTH = 5000;
/** Minimum length of a single tag (R9.11). */
export const TAG_MIN_LENGTH = 1;
/** Maximum length of a single tag (R9.11). */
export const TAG_MAX_LENGTH = 30;
/** Maximum number of tags on a new log (R9.11). */
export const MAX_TAGS = 10;

// ---- Enum value sets pinned to the shared union types ----
//
// Each value set is derived from a `Record<Union, true>` flag map. The Record
// type forces the map to list EVERY member of the union (exhaustiveness) and
// only valid members (validity), so the enum arrays cannot drift from `@/types`
// — if a member is added/removed there, this file fails to type-check.

const LOG_TYPE_FLAGS: Record<LogType, true> = {
  experience: true,
  insight: true,
  knowledge: true,
  question: true,
};

const VISIBILITY_FLAGS: Record<VisibilityOption, true> = {
  teacher_only: true,
  teacher_senior: true,
  teacher_intermediate: true,
  teacher_senior_intermediate: true,
  public: true,
};

/** The four Log_Type values (Glossary: Log_Type). */
const LOG_TYPE_VALUES = Object.keys(LOG_TYPE_FLAGS) as [LogType, ...LogType[]];

/** The five Visibility_Option values (R10 full value space). */
const VISIBILITY_VALUES = Object.keys(VISIBILITY_FLAGS) as [
  VisibilityOption,
  ...VisibilityOption[],
];

// ---- Reusable field schemas ----

/** Format-only email check (`local-part@domain`), reused by schema + helper. */
const emailFormat = z.email();

const emailField = z
  .string()
  .min(1, { message: "Email is required" })
  .max(LOGIN_EMAIL_MAX_LENGTH, {
    message: `Email must be ${LOGIN_EMAIL_MAX_LENGTH} characters or fewer`,
  })
  .refine((value) => emailFormat.safeParse(value).success, {
    message: "Enter a valid email address",
  });

const passwordField = z
  .string()
  .min(1, { message: "Password is required" })
  .max(LOGIN_PASSWORD_MAX_LENGTH, {
    message: `Password must be ${LOGIN_PASSWORD_MAX_LENGTH} characters or fewer`,
  });

const commentContentField = z
  .string()
  .min(1, { message: "Comment is required" })
  .max(COMMENT_MAX_LENGTH, {
    message: `Comment must be ${COMMENT_MAX_LENGTH} characters or fewer`,
  })
  .refine((value) => isNonWhitespace(value), {
    message: "Comment cannot be empty or only whitespace",
  });

const logContentField = z
  .string()
  .min(1, { message: "Content is required" })
  .max(LOG_CONTENT_MAX_LENGTH, {
    message: `Content must be ${LOG_CONTENT_MAX_LENGTH} characters or fewer`,
  })
  .refine((value) => isNonWhitespace(value), {
    message: "Content cannot be empty or only whitespace",
  });

const tagField = z
  .string()
  .min(TAG_MIN_LENGTH, { message: "A tag cannot be empty" })
  .max(TAG_MAX_LENGTH, {
    message: `A tag must be ${TAG_MAX_LENGTH} characters or fewer`,
  });

const tagsField = z
  .array(tagField)
  .max(MAX_TAGS, { message: `You can add at most ${MAX_TAGS} tags` })
  .optional();

// ---- Schemas ----

/**
 * Login form schema (R3.2, R3.3, R3.4):
 *   - email: required, valid `local-part@domain` format, ≤ 254 chars
 *   - password: required (non-empty), ≤ 128 chars
 */
export const loginSchema = z.object({
  email: emailField,
  password: passwordField,
});

/**
 * Comment form schema (R8.4, R8.5, R8.9): content of 1–1000 chars that
 * contains at least one non-whitespace character.
 */
export const commentSchema = z.object({
  content: commentContentField,
});

/**
 * New-log form schema (R9.3, R9.4, R9.5, R9.9, R9.10, R9.11):
 *   - log_type: required, one of the four Log_Type values
 *   - content: required, non-whitespace, ≤ 5000 chars
 *   - visibility: required, a Visibility_Option
 *   - tags: optional, at most 10, each 1–30 chars
 *   - anonymous: optional boolean
 */
export const newLogSchema = z.object({
  log_type: z.enum(LOG_TYPE_VALUES, { message: "Select a log type" }),
  content: logContentField,
  visibility: z.enum(VISIBILITY_VALUES, { message: "Select a visibility" }),
  tags: tagsField,
  anonymous: z.boolean().optional(),
});

// ---- Inferred input types ----

/** Parsed login form payload. */
export type LoginInput = z.infer<typeof loginSchema>;
/** Parsed comment form payload. */
export type CommentInput = z.infer<typeof commentSchema>;
/** Parsed new-log form payload. */
export type NewLogInput = z.infer<typeof newLogSchema>;

// ---- Pure predicate helpers ----
//
// Each helper is total (defined for every input), deterministic (no I/O, no
// randomness, no mutation), and reflects the corresponding schema rule exactly.

/**
 * True iff `value` contains at least one non-whitespace character — the rule
 * shared by comment content (R8.5) and new-log content (R9.3).
 */
export function isNonWhitespace(value: string): boolean {
  return value.trim().length > 0;
}

/** True iff `email` satisfies the login email rule (R3.2, R3.3). */
export function isValidEmail(email: string): boolean {
  return emailField.safeParse(email).success;
}

/** True iff `password` satisfies the login password rule (R3.4). */
export function isValidPassword(password: string): boolean {
  return passwordField.safeParse(password).success;
}

/**
 * True iff the email/password pair passes login validation — backs Property 25
 * (R3.2, R3.3, R3.4, R20.7).
 */
export function isValidLogin(email: string, password: string): boolean {
  return loginSchema.safeParse({ email, password }).success;
}

/**
 * True iff `content` passes comment validation (1–1000 chars, non-whitespace) —
 * backs Property 26 (R8.4, R8.5, R8.9, R20.7).
 */
export function isValidComment(content: string): boolean {
  return commentSchema.safeParse({ content }).success;
}

/** True iff a single tag is within the 1–30 character bound (R9.11). */
export function isValidTag(tag: string): boolean {
  return tagField.safeParse(tag).success;
}

/**
 * True iff the tag list is valid: at most 10 tags, each 1–30 chars (R9.11).
 * `undefined` (no tags) is valid because the tag control is optional (R9.1).
 */
export function isValidTagList(tags: readonly string[] | undefined): boolean {
  return tagsField.safeParse(tags).success;
}

/**
 * True iff `input` passes new-log validation — backs Property 27 (R9.3, R9.4,
 * R9.5, R9.9, R9.10, R9.11, R20.4, R20.7). Accepts `unknown` so property tests
 * can throw arbitrary candidate shapes at it without type friction.
 */
export function isValidNewLog(input: unknown): boolean {
  return newLogSchema.safeParse(input).success;
}
