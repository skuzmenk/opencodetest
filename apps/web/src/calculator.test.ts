import { describe, expect, it } from 'vitest';
import type { InverterEquipment, PanelEquipment } from './api.ts';
import { calculateRoofLayout } from './calculator.ts';

const panel: PanelEquipment = {
  id: 'p1',
  type: 'panel',
  brand: 'Jinko Solar',
  model: 'Tiger Neo 440W',
  price: 150,
  wattage: 440,
  widthMm: 1134,
  heightMm: 1762,
};

const inverter: InverterEquipment = {
  id: 'i1',
  type: 'inverter',
  brand: 'Huawei',
  model: 'SUN2000-5KTL',
  price: 1200,
  maxAcKw: 5,
  phases: 1,
};

describe('calculateRoofLayout', () => {
  it('computes usable area, portrait fit, DC power and BOM hardware', () => {
    const result = calculateRoofLayout({
      roofWidthM: 10,
      roofHeightM: 6,
      roofType: 'tiled',
      orientation: 'portrait',
      panel,
      inverter,
    });

    expect(result.validDimensions).toBe(true);
    expect(result.usableWidthM).toBe(9.4);
    expect(result.usableHeightM).toBe(5.4);
    expect(result.columns).toBe(8);
    expect(result.rows).toBe(3);
    expect(result.totalPanels).toBe(24);
    expect(result.totalDcKw).toBe(10.56);
    expect(result.dcToAcRatio).toBe(2.11);
    expect(result.ratioStatus).toBe('oversized');
    expect(result.bom.mountingRailsCount).toBe(6);
    expect(result.bom.endClamps).toBe(12);
    expect(result.bom.midClamps).toBe(42);
    expect(result.bom.roofHooks).toBe(60);
    expect(result.panelsCost).toBe(3600);
    expect(result.inverterCost).toBe(1200);
  });

  it('handles landscape orientation and smaller roofs', () => {
    const result = calculateRoofLayout({
      roofWidthM: 5,
      roofHeightM: 4,
      roofType: 'metal',
      orientation: 'landscape',
      panel,
      inverter,
    });

    expect(result.columns).toBe(2);
    expect(result.rows).toBe(2);
    expect(result.totalPanels).toBe(4);
    expect(result.totalDcKw).toBe(1.76);
    expect(result.ratioStatus).toBe('undersized');
  });

  it('returns zero panels when roof is smaller than setbacks plus one panel', () => {
    const result = calculateRoofLayout({
      roofWidthM: 1.2,
      roofHeightM: 1.5,
      roofType: 'flat',
      orientation: 'portrait',
      panel,
      inverter,
    });

    expect(result.totalPanels).toBe(0);
    expect(result.bom.mountingRailMeters).toBe(0);
    expect(result.ratioStatus).toBe('none');
  });

  it('marks invalid non-positive dimensions', () => {
    const result = calculateRoofLayout({
      roofWidthM: 0,
      roofHeightM: 5,
      roofType: 'tiled',
      orientation: 'portrait',
      panel,
      inverter,
    });

    expect(result.validDimensions).toBe(false);
    expect(result.totalPanels).toBe(0);
  });
});
