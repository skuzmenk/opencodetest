import type { EquipmentInput } from './db.ts';

export type SeedEquipment = EquipmentInput & { id: string; isActive: boolean };

interface UnknownRecord {
  [key: string]: unknown;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(path: string, message: string): never {
  throw new Error(`Invalid seed data at ${path}: ${message}`);
}

function readString(record: UnknownRecord, key: string, path: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.trim() === '') {
    fail(`${path}.${key}`, 'must be a non-empty string');
  }
  return value.trim();
}

function readNumber(record: UnknownRecord, key: string, path: string): number {
  const value = record[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(`${path}.${key}`, 'must be a number');
  }
  return value;
}

function readPositiveInteger(record: UnknownRecord, key: string, path: string): number {
  const value = readNumber(record, key, path);
  if (!Number.isInteger(value) || value <= 0) {
    fail(`${path}.${key}`, 'must be a positive whole number');
  }
  return value;
}

// Validates the seed file and converts one entry into the shape the database uses.
// installQuotes are intentionally ignored until the quote feature exists.
export function parseSeedFile(data: unknown): SeedEquipment[] {
  if (!isRecord(data) || !Array.isArray(data.equipment)) {
    fail('root', 'expected an "equipment" array');
  }

  const seen = new Set<string>();
  const items = data.equipment.map((entry, index): SeedEquipment => {
    const path = `equipment[${index}]`;
    if (!isRecord(entry)) {
      fail(path, 'must be an object');
    }

    const id = readString(entry, 'id', path);
    if (seen.has(id)) {
      fail(`${path}.id`, `duplicate id "${id}"`);
    }
    seen.add(id);

    const type = entry.type;
    if (type !== 'panel' && type !== 'inverter') {
      fail(`${path}.type`, 'must be "panel" or "inverter"');
    }

    const base = {
      id,
      type,
      brand: readString(entry, 'brand', path),
      model: readString(entry, 'model', path),
      price: readNumber(entry, 'price', path),
      isActive: entry.isActive !== false,
    };

    if (type === 'panel') {
      const dimensions = entry.dimensionsMm;
      if (!isRecord(dimensions)) {
        fail(`${path}.dimensionsMm`, 'must be an object with width and height');
      }
      return {
        ...base,
        type: 'panel',
        wattage: readPositiveInteger(entry, 'wattage', path),
        widthMm: readPositiveInteger(dimensions, 'width', `${path}.dimensionsMm`),
        heightMm: readPositiveInteger(dimensions, 'height', `${path}.dimensionsMm`),
      };
    }

    const phases = entry.phases;
    if (phases !== 1 && phases !== 3) {
      fail(`${path}.phases`, 'must be 1 or 3');
    }
    return {
      ...base,
      type: 'inverter',
      maxAcKw: readNumber(entry, 'maxAcKw', path),
      phases,
    };
  });

  return items;
}
