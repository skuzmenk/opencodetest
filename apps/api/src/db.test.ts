import { describe, expect, it } from 'vitest';
import {
  mapAdminEquipmentRow,
  mapEquipmentRow,
  resolveSsl,
  type EquipmentRow,
} from './db.ts';

const panelRow: EquipmentRow = {
  id: 'p1',
  type: 'panel',
  brand: 'Jinko',
  model: 'Neo',
  price: '145.00',
  wattage: 440,
  width_mm: 1134,
  height_mm: 1762,
  max_ac_kw: null,
  phases: null,
  is_active: true,
};

const inverterRow: EquipmentRow = {
  id: 'i1',
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000',
  price: '1150.00',
  wattage: null,
  width_mm: null,
  height_mm: null,
  max_ac_kw: '5.00',
  phases: 1,
  is_active: false,
};

describe('equipment row mapping', () => {
  it('maps a panel row and converts the numeric price', () => {
    expect(mapEquipmentRow(panelRow)).toEqual({
      id: 'p1',
      type: 'panel',
      brand: 'Jinko',
      model: 'Neo',
      price: 145,
      wattage: 440,
      widthMm: 1134,
      heightMm: 1762,
    });
  });

  it('maps an inverter row and converts the AC rating', () => {
    expect(mapEquipmentRow(inverterRow)).toEqual({
      id: 'i1',
      type: 'inverter',
      brand: 'Huawei',
      model: 'SUN2000',
      price: 1150,
      maxAcKw: 5,
      phases: 1,
    });
  });

  it('includes isActive for the admin catalog', () => {
    expect(mapAdminEquipmentRow(panelRow)).toMatchObject({ isActive: true });
    expect(mapAdminEquipmentRow(inverterRow)).toMatchObject({ isActive: false });
  });

  it('defaults isActive to true when the column is absent', () => {
    const rowWithoutActive: EquipmentRow = { ...panelRow };
    delete rowWithoutActive.is_active;
    expect(mapAdminEquipmentRow(rowWithoutActive).isActive).toBe(true);
  });

  it('fails loudly when a panel row is missing a required column', () => {
    expect(() => mapEquipmentRow({ ...panelRow, wattage: null })).toThrow(/wattage/);
    expect(() => mapEquipmentRow({ ...inverterRow, max_ac_kw: null })).toThrow(/max_ac_kw/);
    expect(() => mapEquipmentRow({ ...inverterRow, phases: null })).toThrow(/phases/);
  });
});

describe('resolveSsl', () => {
  it('enables TLS for hosted databases', () => {
    expect(
      resolveSsl('postgresql://user:pw@aws-0-eu-central-1.pooler.supabase.com:6543/postgres'),
    ).toEqual({ rejectUnauthorized: false });
    expect(resolveSsl('postgresql://user:pw@db.example.com/postgres?sslmode=require')).toEqual({
      rejectUnauthorized: false,
    });
  });

  it('leaves local and explicitly disabled connections unencrypted', () => {
    expect(resolveSsl('postgresql://postgres:postgres@localhost:5432/app')).toBeUndefined();
    expect(resolveSsl('postgresql://postgres@127.0.0.1:5432/app')).toBeUndefined();
    expect(resolveSsl('postgresql://user:pw@db.example.com/app?sslmode=disable')).toBeUndefined();
  });
});
