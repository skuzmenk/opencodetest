import type { InverterEquipment, PanelEquipment } from './api.ts';

export const SETBACK_M = 0.3;
export const CLAMP_GAP_M = 0.02;
export const ROOF_HOOK_SPACING_M = 1.0;

export const RAIL_PRICE_PER_M = 18;
export const CLAMP_UNIT_PRICE = 3;
export const HOOK_PRICE_BY_ROOF: Record<RoofType, number> = {
  tiled: 12,
  metal: 9,
  flat: 15,
};

export type Orientation = 'portrait' | 'landscape';
export type RoofType = 'tiled' | 'metal' | 'flat';

export interface RoofLayoutInput {
  roofWidthM: number;
  roofHeightM: number;
  roofType: RoofType;
  orientation: Orientation;
  panel?: PanelEquipment;
  inverter?: InverterEquipment;
}

export interface HardwareBom {
  mountingRailMeters: number;
  mountingRailsCount: number;
  midClamps: number;
  endClamps: number;
  roofHooks: number;
  hardwareCost: number;
}

export type RatioStatus = 'optimal' | 'oversized' | 'undersized' | 'none';

export interface RoofLayoutResult {
  validDimensions: boolean;
  usableWidthM: number;
  usableHeightM: number;
  panelWidthM: number;
  panelHeightM: number;
  columns: number;
  rows: number;
  totalPanels: number;
  totalDcKw: number;
  dcToAcRatio: number | null;
  ratioStatus: RatioStatus;
  bom: HardwareBom;
  panelsCost: number;
  inverterCost: number;
  totalCost: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function fitCount(availableM: number, itemSizeM: number): number {
  if (availableM < itemSizeM || itemSizeM <= 0) {
    return 0;
  }
  return Math.floor((availableM + CLAMP_GAP_M) / (itemSizeM + CLAMP_GAP_M));
}

function classifyRatio(totalPanels: number, ratio: number | null): RatioStatus {
  if (totalPanels === 0 || ratio === null) {
    return 'none';
  }
  if (ratio > 1.35) {
    return 'oversized';
  }
  if (ratio < 0.75) {
    return 'undersized';
  }
  return 'optimal';
}

export function calculateRoofLayout(input: RoofLayoutInput): RoofLayoutResult {
  const validDimensions =
    Number.isFinite(input.roofWidthM) &&
    Number.isFinite(input.roofHeightM) &&
    input.roofWidthM > 0 &&
    input.roofHeightM > 0;

  const usableWidthM = validDimensions ? round2(Math.max(0, input.roofWidthM - 2 * SETBACK_M)) : 0;
  const usableHeightM = validDimensions ? round2(Math.max(0, input.roofHeightM - 2 * SETBACK_M)) : 0;

  let panelWidthM = 0;
  let panelHeightM = 0;
  if (input.panel) {
    const shortM = Math.min(input.panel.widthMm, input.panel.heightMm) / 1000;
    const longM = Math.max(input.panel.widthMm, input.panel.heightMm) / 1000;
    panelWidthM = input.orientation === 'portrait' ? shortM : longM;
    panelHeightM = input.orientation === 'portrait' ? longM : shortM;
  }

  const columns =
    validDimensions && input.panel ? fitCount(usableWidthM, panelWidthM) : 0;
  const rows =
    validDimensions && input.panel ? fitCount(usableHeightM, panelHeightM) : 0;
  const totalPanels = columns * rows;

  const totalDcKw = input.panel ? round2((totalPanels * input.panel.wattage) / 1000) : 0;
  const dcToAcRatio =
    input.inverter && input.inverter.maxAcKw > 0 && totalPanels > 0
      ? round2(totalDcKw / input.inverter.maxAcKw)
      : null;

  let bom: HardwareBom = {
    mountingRailMeters: 0,
    mountingRailsCount: 0,
    midClamps: 0,
    endClamps: 0,
    roofHooks: 0,
    hardwareCost: 0,
  };

  if (totalPanels > 0) {
    const rowSpanM = columns * panelWidthM + Math.max(0, columns - 1) * CLAMP_GAP_M;
    const mountingRailsCount = rows * 2;
    const mountingRailMeters = round2(mountingRailsCount * rowSpanM);
    const midClamps = rows * 2 * Math.max(0, columns - 1);
    const endClamps = rows * 4;
    const hooksPerRail = Math.floor(rowSpanM / ROOF_HOOK_SPACING_M) + 1;
    const roofHooks = rows * 2 * hooksPerRail;

    const hardwareCost = round2(
      mountingRailMeters * RAIL_PRICE_PER_M +
        (midClamps + endClamps) * CLAMP_UNIT_PRICE +
        roofHooks * HOOK_PRICE_BY_ROOF[input.roofType],
    );

    bom = {
      mountingRailMeters,
      mountingRailsCount,
      midClamps,
      endClamps,
      roofHooks,
      hardwareCost,
    };
  }

  const panelsCost = input.panel ? round2(totalPanels * input.panel.price) : 0;
  const inverterCost = input.inverter ? round2(input.inverter.price) : 0;
  const totalCost = round2(panelsCost + inverterCost + bom.hardwareCost);

  return {
    validDimensions,
    usableWidthM,
    usableHeightM,
    panelWidthM,
    panelHeightM,
    columns,
    rows,
    totalPanels,
    totalDcKw,
    dcToAcRatio,
    ratioStatus: classifyRatio(totalPanels, dcToAcRatio),
    bom,
    panelsCost,
    inverterCost,
    totalCost,
  };
}
