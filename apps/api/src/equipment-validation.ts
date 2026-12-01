import type { EquipmentInput } from './db.ts';

export interface FieldError {
  field: string;
  message: string;
}

export type ParseResult =
  | { ok: true; value: EquipmentInput }
  | { ok: false; errors: FieldError[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDecimal(value: number, places: number): boolean {
  return Math.abs(value * 10 ** places - Math.round(value * 10 ** places)) < 1e-9;
}

function readText(
  body: Record<string, unknown>,
  key: string,
  errors: FieldError[],
): string | undefined {
  const value = body[key];
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push({ field: key, message: `${key} is required` });
    return undefined;
  }
  return value.trim();
}

function readNumber(
  body: Record<string, unknown>,
  key: string,
  errors: FieldError[],
  options: { min: number; exclusiveMin: boolean; maxDecimals: number },
): number | undefined {
  const value = body[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    errors.push({ field: key, message: `${key} must be a number` });
    return undefined;
  }
  const tooSmall = options.exclusiveMin ? value <= options.min : value < options.min;
  if (tooSmall) {
    errors.push({
      field: key,
      message: `${key} must be ${options.exclusiveMin ? 'greater than' : 'at least'} ${options.min}`,
    });
    return undefined;
  }
  if (!isDecimal(value, options.maxDecimals)) {
    errors.push({
      field: key,
      message: `${key} must have at most ${options.maxDecimals} decimal places`,
    });
    return undefined;
  }
  return value;
}

function readPositiveInteger(
  body: Record<string, unknown>,
  key: string,
  errors: FieldError[],
): number | undefined {
  const value = body[key];
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    errors.push({ field: key, message: `${key} must be a positive whole number` });
    return undefined;
  }
  return value;
}

function rejectTypeFields(
  body: Record<string, unknown>,
  fields: string[],
  type: string,
  errors: FieldError[],
): void {
  for (const field of fields) {
    if (field in body) {
      errors.push({ field, message: `${field} does not apply to a ${type}` });
    }
  }
}

export function parseCreateEquipment(body: unknown): ParseResult {
  if (!isRecord(body)) {
    return { ok: false, errors: [{ field: 'body', message: 'Request body must be an object' }] };
  }

  const errors: FieldError[] = [];
  const brand = readText(body, 'brand', errors);
  const model = readText(body, 'model', errors);
  const price = readNumber(body, 'price', errors, {
    min: 0,
    exclusiveMin: false,
    maxDecimals: 2,
  });
  const type = body.type;

  if (type !== 'panel' && type !== 'inverter') {
    errors.push({ field: 'type', message: 'type must be "panel" or "inverter"' });
  }

  const base =
    brand !== undefined && model !== undefined && price !== undefined
      ? { brand, model, price }
      : undefined;
  let value: EquipmentInput | undefined;

  if (type === 'panel') {
    rejectTypeFields(body, ['maxAcKw', 'phases'], 'panel', errors);
    const wattage = readPositiveInteger(body, 'wattage', errors);
    const widthMm = readPositiveInteger(body, 'widthMm', errors);
    const heightMm = readPositiveInteger(body, 'heightMm', errors);
    if (errors.length === 0 && base && wattage !== undefined && widthMm !== undefined && heightMm !== undefined) {
      value = { ...base, type: 'panel', wattage, widthMm, heightMm };
    }
  } else if (type === 'inverter') {
    rejectTypeFields(body, ['wattage', 'widthMm', 'heightMm'], 'inverter', errors);
    const maxAcKw = readNumber(body, 'maxAcKw', errors, {
      min: 0,
      exclusiveMin: true,
      maxDecimals: 2,
    });
    const phases = body.phases;
    if (phases !== 1 && phases !== 3) {
      errors.push({ field: 'phases', message: 'phases must be 1 or 3' });
    }
    if (errors.length === 0 && base && maxAcKw !== undefined && (phases === 1 || phases === 3)) {
      value = { ...base, type: 'inverter', maxAcKw, phases };
    }
  }

  return errors.length === 0 && value ? { ok: true, value } : { ok: false, errors };
}

// Updates an existing item. The equipment type cannot change after creation.
export function parseUpdateEquipment(body: unknown, existingType: 'panel' | 'inverter'): ParseResult {
  if (!isRecord(body)) {
    return { ok: false, errors: [{ field: 'body', message: 'Request body must be an object' }] };
  }

  const errors: FieldError[] = [];
  if ('type' in body && body.type !== existingType) {
    errors.push({ field: 'type', message: 'type cannot be changed' });
  }

  const brand = readText(body, 'brand', errors);
  const model = readText(body, 'model', errors);
  const price = readNumber(body, 'price', errors, {
    min: 0,
    exclusiveMin: false,
    maxDecimals: 2,
  });
  const base =
    brand !== undefined && model !== undefined && price !== undefined
      ? { brand, model, price }
      : undefined;
  let value: EquipmentInput | undefined;

  if (existingType === 'panel') {
    rejectTypeFields(body, ['maxAcKw', 'phases'], 'panel', errors);
    const wattage = readPositiveInteger(body, 'wattage', errors);
    const widthMm = readPositiveInteger(body, 'widthMm', errors);
    const heightMm = readPositiveInteger(body, 'heightMm', errors);
    if (errors.length === 0 && base && wattage !== undefined && widthMm !== undefined && heightMm !== undefined) {
      value = { ...base, type: 'panel', wattage, widthMm, heightMm };
    }
  } else {
    rejectTypeFields(body, ['wattage', 'widthMm', 'heightMm'], 'inverter', errors);
    const maxAcKw = readNumber(body, 'maxAcKw', errors, {
      min: 0,
      exclusiveMin: true,
      maxDecimals: 2,
    });
    const phases = body.phases;
    if (phases !== 1 && phases !== 3) {
      errors.push({ field: 'phases', message: 'phases must be 1 or 3' });
    }
    if (errors.length === 0 && base && maxAcKw !== undefined && (phases === 1 || phases === 3)) {
      value = { ...base, type: 'inverter', maxAcKw, phases };
    }
  }

  return errors.length === 0 && value ? { ok: true, value } : { ok: false, errors };
}

export type ActiveParseResult =
  | { ok: true; value: boolean }
  | { ok: false; errors: FieldError[] };

export function parseActiveBody(body: unknown): ActiveParseResult {
  if (!isRecord(body) || typeof body.isActive !== 'boolean') {
    return {
      ok: false,
      errors: [{ field: 'isActive', message: 'isActive must be true or false' }],
    };
  }

  return { ok: true, value: body.isActive };
}
