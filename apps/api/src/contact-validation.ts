import type { FieldError } from './equipment-validation.ts';

export interface ContactMessageInput {
  name: string;
  email: string;
  phone: string;
  message: string;
  topic?: string;
}

export type ContactParseResult =
  | { ok: true; value: ContactMessageInput }
  | { ok: false; errors: FieldError[] };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^[+()\d\s.-]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(
  body: Record<string, unknown>,
  key: string,
  maxLength: number,
  errors: FieldError[],
): string | undefined {
  const value = body[key];
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field: key, message: `${key} is required` });
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    errors.push({ field: key, message: `${key} must be at most ${maxLength} characters` });
    return undefined;
  }

  return trimmed;
}

function readOptionalText(
  body: Record<string, unknown>,
  key: string,
  maxLength: number,
  errors: FieldError[],
): string | undefined {
  const value = body[key];
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') {
    errors.push({ field: key, message: `${key} must be text` });
    return undefined;
  }

  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    errors.push({ field: key, message: `${key} must be at most ${maxLength} characters` });
    return undefined;
  }

  return trimmed || undefined;
}

export function parseContactMessage(body: unknown): ContactParseResult {
  if (!isRecord(body)) {
    return {
      ok: false,
      errors: [{ field: 'body', message: 'Request body must be a JSON object' }],
    };
  }

  const errors: FieldError[] = [];
  const name = readText(body, 'name', 120, errors);
  const email = readText(body, 'email', 254, errors);
  const phone = readText(body, 'phone', 40, errors);
  const message = readText(body, 'message', 4000, errors);
  const topic = readOptionalText(body, 'topic', 200, errors);

  if (email && !EMAIL_PATTERN.test(email)) {
    errors.push({ field: 'email', message: 'email must be a valid email address' });
  }

  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!PHONE_ALLOWED_PATTERN.test(phone) || digits.length < 7 || digits.length > 15) {
      errors.push({ field: 'phone', message: 'phone must be a valid phone number' });
    }
  }

  if (errors.length > 0 || !name || !email || !phone || !message) {
    return { ok: false, errors };
  }

  return { ok: true, value: { name, email, phone, message, ...(topic ? { topic } : {}) } };
}
