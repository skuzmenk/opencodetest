import { describe, expect, it } from 'vitest';
import {
  parseActiveBody,
  parseCreateEquipment,
  parseUpdateEquipment,
  type FieldError,
} from './equipment-validation.ts';

const panel = {
  type: 'panel',
  brand: 'Jinko Solar',
  model: 'Tiger Neo 440W',
  price: 145,
  wattage: 440,
  widthMm: 1134,
  heightMm: 1762,
};

const inverter = {
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000-5KTL-L1',
  price: 1150,
  maxAcKw: 5,
  phases: 1,
};

function fields(result: ReturnType<typeof parseCreateEquipment>): string[] {
  return result.ok ? [] : result.errors.map((error: FieldError) => error.field);
}

describe('parseCreateEquipment', () => {
  it('accepts a valid panel and trims brand and model', () => {
    const result = parseCreateEquipment({ ...panel, brand: ' Jinko ', model: ' Neo ' });

    expect(result).toEqual({
      ok: true,
      value: { ...panel, brand: 'Jinko', model: 'Neo' },
    });
  });

  it('accepts a valid inverter', () => {
    expect(parseCreateEquipment(inverter)).toEqual({ ok: true, value: inverter });
  });

  it('accepts a zero price but not a negative one', () => {
    expect(parseCreateEquipment({ ...panel, price: 0 }).ok).toBe(true);
    expect(fields(parseCreateEquipment({ ...panel, price: -1 }))).toContain('price');
  });

  it('rejects missing brand, model and price', () => {
    const result = parseCreateEquipment({ type: 'panel' });
    expect(fields(result)).toEqual(expect.arrayContaining(['brand', 'model', 'price']));
  });

  it('rejects more than two decimal places', () => {
    expect(fields(parseCreateEquipment({ ...panel, price: 1.234 }))).toContain('price');
    expect(fields(parseCreateEquipment({ ...inverter, maxAcKw: 5.555 }))).toContain('maxAcKw');
  });

  it('rejects zero or negative panel dimensions and wattage', () => {
    const result = parseCreateEquipment({ ...panel, wattage: 0, widthMm: -1, heightMm: 1.5 });
    expect(fields(result)).toEqual(expect.arrayContaining(['wattage', 'widthMm', 'heightMm']));
  });

  it('rejects panel fields on an inverter and inverter fields on a panel', () => {
    expect(fields(parseCreateEquipment({ ...panel, maxAcKw: 5 }))).toContain('maxAcKw');
    expect(fields(parseCreateEquipment({ ...inverter, wattage: 440 }))).toContain('wattage');
  });

  it('rejects unknown types and non-object bodies', () => {
    expect(fields(parseCreateEquipment({ ...panel, type: 'battery' }))).toContain('type');
    expect(fields(parseCreateEquipment('nope'))).toContain('body');
    expect(fields(parseCreateEquipment(null))).toContain('body');
  });

  it('rejects phases other than 1 or 3', () => {
    expect(fields(parseCreateEquipment({ ...inverter, phases: 2 }))).toContain('phases');
  });
});

describe('parseUpdateEquipment', () => {
  it('accepts an update without a type', () => {
    const withoutType: Record<string, unknown> = { ...panel };
    delete withoutType.type;
    expect(parseUpdateEquipment(withoutType, 'panel')).toEqual({
      ok: true,
      value: panel,
    });
  });

  it('rejects changing the type', () => {
    const result = parseUpdateEquipment({ ...panel, type: 'inverter' }, 'panel');
    expect(fields(result)).toContain('type');
  });

  it('uses the existing type for validation', () => {
    expect(fields(parseUpdateEquipment({ ...inverter, phases: 2 }, 'inverter'))).toContain(
      'phases',
    );
  });
});

describe('parseActiveBody', () => {
  it('accepts booleans and rejects everything else', () => {
    expect(parseActiveBody({ isActive: false })).toEqual({ ok: true, value: false });
    expect(parseActiveBody({ isActive: true })).toEqual({ ok: true, value: true });
    expect(parseActiveBody({ isActive: 'false' }).ok).toBe(false);
    expect(parseActiveBody({}).ok).toBe(false);
  });
});
