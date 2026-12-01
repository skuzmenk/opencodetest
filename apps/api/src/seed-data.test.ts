import { describe, expect, it } from 'vitest';
import { parseSeedFile } from './seed-data.ts';

const seed = {
  equipment: [
    {
      id: 'jinko-tiger-neo-440w',
      type: 'panel',
      brand: 'Jinko Solar',
      model: 'Tiger Neo 440W',
      price: 145,
      wattage: 440,
      dimensionsMm: { width: 1134, height: 1762 },
      isActive: true,
    },
    {
      id: 'huawei-sun2000-5ktl-l1',
      type: 'inverter',
      brand: 'Huawei',
      model: 'SUN2000-5KTL-L1',
      price: 1150,
      maxAcKw: 5,
      phases: 1,
    },
  ],
  installQuotes: [{ customerName: 'Ignored for now' }],
};

describe('parseSeedFile', () => {
  it('maps panels and inverters and ignores quotes', () => {
    const items = parseSeedFile(seed);

    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({
      id: 'jinko-tiger-neo-440w',
      type: 'panel',
      brand: 'Jinko Solar',
      model: 'Tiger Neo 440W',
      price: 145,
      wattage: 440,
      widthMm: 1134,
      heightMm: 1762,
      isActive: true,
    });
    expect(items[1]).toMatchObject({ type: 'inverter', maxAcKw: 5, phases: 1, isActive: true });
  });

  it('rejects duplicate ids', () => {
    const duplicate = {
      equipment: [seed.equipment[0], { ...seed.equipment[1], id: 'jinko-tiger-neo-440w' }],
    };
    expect(() => parseSeedFile(duplicate)).toThrow(/duplicate id/);
  });

  it('rejects a panel without dimensions', () => {
    const invalid = { equipment: [{ ...seed.equipment[0], dimensionsMm: undefined }] };
    expect(() => parseSeedFile(invalid)).toThrow(/dimensionsMm/);
  });

  it('rejects an inverter with invalid phases', () => {
    const invalid = { equipment: [{ ...seed.equipment[1], phases: 2 }] };
    expect(() => parseSeedFile(invalid)).toThrow(/phases/);
  });

  it('rejects a missing equipment array', () => {
    expect(() => parseSeedFile({})).toThrow(/equipment/);
  });
});
