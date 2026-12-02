import { useState } from 'react';
import type { InverterEquipment, PanelEquipment } from './api.ts';
import ContactForm from './ContactForm.tsx';
import {
  CLAMP_GAP_M,
  SETBACK_M,
  calculateRoofLayout,
  type Orientation,
  type RoofLayoutResult,
  type RoofType,
} from './calculator.ts';
import { getMessages, type Locale } from './i18n.ts';
import { useEquipmentCatalog } from './useEquipmentCatalog.ts';

interface CalculatorPageProps {
  locale: Locale;
}

function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}

function readQuerySelection(): { panel: string; inverter: string } {
  const params = new URLSearchParams(window.location.search);
  return {
    panel: params.get('panel') ?? '',
    inverter: params.get('inverter') ?? '',
  };
}

function RoofDiagram({
  roofWidthM,
  roofHeightM,
  layout,
  locale,
}: {
  roofWidthM: number;
  roofHeightM: number;
  layout: RoofLayoutResult;
  locale: Locale;
}) {
  const m = getMessages(locale);

  if (!layout.validDimensions) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-950 p-6 text-center text-sm text-zinc-400">
        {m.roofDimError}
      </div>
    );
  }

  const maxBoxW = 560;
  const maxBoxH = 320;
  const pad = 20;
  const scale = Math.min((maxBoxW - pad * 2) / roofWidthM, (maxBoxH - pad * 2) / roofHeightM);
  const svgW = Math.max(240, Math.round(roofWidthM * scale + pad * 2));
  const svgH = Math.max(180, Math.round(roofHeightM * scale + pad * 2));
  const roofPxW = roofWidthM * scale;
  const roofPxH = roofHeightM * scale;
  const setbackPx = SETBACK_M * scale;
  const usablePxW = Math.max(0, layout.usableWidthM * scale);
  const usablePxH = Math.max(0, layout.usableHeightM * scale);

  const panels: Array<{ key: string; x: number; y: number; w: number; h: number }> = [];
  if (layout.totalPanels > 0) {
    const pW = layout.panelWidthM * scale;
    const pH = layout.panelHeightM * scale;
    const gap = CLAMP_GAP_M * scale;
    const startX = pad + setbackPx;
    const startY = pad + setbackPx;

    for (let row = 0; row < layout.rows; row += 1) {
      for (let col = 0; col < layout.columns; col += 1) {
        panels.push({
          key: `${row}-${col}`,
          x: startX + col * (pW + gap),
          y: startY + row * (pH + gap),
          w: pW,
          h: pH,
        });
      }
    }
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          role="img"
          aria-label={m.visualizerSummary(layout.totalPanels, layout.columns, layout.rows)}
          className="mx-auto max-h-80 w-full"
        >
          <rect
            x={pad}
            y={pad}
            width={roofPxW}
            height={roofPxH}
            rx={4}
            fill="#27272a"
            stroke="#71717a"
            strokeWidth={2}
          />
          {usablePxW > 0 && usablePxH > 0 && (
            <rect
              x={pad + setbackPx}
              y={pad + setbackPx}
              width={usablePxW}
              height={usablePxH}
              fill="#18181b"
              stroke="#f59e0b"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
          )}
          {panels.map((rect) => (
            <rect
              key={rect.key}
              x={rect.x}
              y={rect.y}
              width={Math.max(2, rect.w)}
              height={Math.max(2, rect.h)}
              rx={1.5}
              fill="#1d4ed8"
              stroke="#93c5fd"
              strokeWidth={1}
            />
          ))}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs border border-zinc-500 bg-zinc-800" />
          {m.visualizerLegendRoof}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs border border-dashed border-amber-500 bg-zinc-900" />
          {m.visualizerLegendUsable}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-xs border border-blue-300 bg-blue-700" />
          {m.visualizerLegendPanel}
        </span>
      </div>

      {layout.totalPanels === 0 && (
        <p className="mt-3 rounded-lg bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-300">
          {m.visualizerNoFit}
        </p>
      )}
    </div>
  );
}

export default function CalculatorPage({ locale }: CalculatorPageProps) {
  const m = getMessages(locale);
  const { loadState, retry } = useEquipmentCatalog();
  const [initialQuery] = useState(readQuerySelection);
  const [roofWidthInput, setRoofWidthInput] = useState('10');
  const [roofHeightInput, setRoofHeightInput] = useState('6');
  const [roofType, setRoofType] = useState<RoofType>('tiled');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [selectedPanelId, setSelectedPanelId] = useState(initialQuery.panel);
  const [selectedInverterId, setSelectedInverterId] = useState(initialQuery.inverter);

  const panels =
    loadState.state === 'loaded'
      ? loadState.equipment.filter((item): item is PanelEquipment => item.type === 'panel')
      : [];
  const inverters =
    loadState.state === 'loaded'
      ? loadState.equipment.filter((item): item is InverterEquipment => item.type === 'inverter')
      : [];

  const activePanel = panels.find((item) => item.id === selectedPanelId) ?? panels[0];
  const activeInverter = inverters.find((item) => item.id === selectedInverterId) ?? inverters[0];

  const roofWidthM = Number(roofWidthInput);
  const roofHeightM = Number(roofHeightInput);

  const layout = calculateRoofLayout({
    roofWidthM,
    roofHeightM,
    roofType,
    orientation,
    panel: activePanel,
    inverter: activeInverter,
  });

  const ratioBadgeClass =
    layout.ratioStatus === 'optimal'
      ? 'bg-emerald-500/15 text-emerald-300'
      : layout.ratioStatus === 'oversized'
        ? 'bg-red-500/15 text-red-300'
        : layout.ratioStatus === 'undersized'
          ? 'bg-amber-500/15 text-amber-300'
          : 'bg-zinc-800 text-zinc-300';

  const ratioText =
    layout.ratioStatus === 'optimal'
      ? m.ratioOptimal
      : layout.ratioStatus === 'oversized'
        ? m.ratioOversized
        : layout.ratioStatus === 'undersized'
          ? m.ratioUndersized
          : m.ratioNoPanels;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
            {m.calcEyebrow}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
            {m.calcTitle}
          </h1>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">{m.calcSubtitle}</p>
        </div>

        <a
          href="/catalog"
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:border-zinc-600 hover:bg-zinc-800"
        >
          {m.calcOpenCatalog}
        </a>
      </div>

      {loadState.state === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-400"
        >
          {m.calcLoading}
        </div>
      )}

      {loadState.state === 'error' && (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-red-900/60 bg-red-950/50 p-6 text-red-200"
        >
          <h2 className="text-base font-semibold">{m.calcErrorTitle}</h2>
          <p className="mt-1 text-sm text-red-300">{loadState.message}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
          >
            {m.calcRetry}
          </button>
        </div>
      )}

      {loadState.state === 'loaded' && loadState.equipment.length === 0 && (
        <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
          <h2 className="text-lg font-semibold text-zinc-100">{m.calcEmptyTitle}</h2>
          <p className="mt-2 text-sm text-zinc-400">{m.calcEmptyBody}</p>
        </div>
      )}

      {loadState.state === 'loaded' && loadState.equipment.length > 0 && (
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <section
            aria-labelledby="calc-form-heading"
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6 lg:col-span-5"
          >
            <h2 id="calc-form-heading" className="text-lg font-bold text-zinc-100">
              {m.calcFormHeading}
            </h2>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="roof-width"
                    className="block text-sm font-medium text-zinc-300"
                  >
                    {m.roofWidthLabel}
                  </label>
                  <input
                    id="roof-width"
                    type="number"
                    min="0.5"
                    step="0.1"
                    value={roofWidthInput}
                    onChange={(event) => setRoofWidthInput(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="roof-height"
                    className="block text-sm font-medium text-zinc-300"
                  >
                    {m.roofHeightLabel}
                  </label>
                  <input
                    id="roof-height"
                    type="number"
                    min="0.5"
                    step="0.1"
                    value={roofHeightInput}
                    onChange={(event) => setRoofHeightInput(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {!layout.validDimensions && (
                <p role="alert" className="text-xs font-medium text-red-400">
                  {m.roofDimError}
                </p>
              )}

              <div>
                <label htmlFor="roof-type" className="block text-sm font-medium text-zinc-300">
                  {m.roofTypeLabel}
                </label>
                <select
                  id="roof-type"
                  value={roofType}
                  onChange={(event) => setRoofType(event.target.value as RoofType)}
                  className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="tiled">{m.roofTypeTiled}</option>
                  <option value="metal">{m.roofTypeMetal}</option>
                  <option value="flat">{m.roofTypeFlat}</option>
                </select>
              </div>

              <div>
                <span className="block text-sm font-medium text-zinc-300">
                  {m.orientationLabel}
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2" role="group" aria-label={m.orientationLabel}>
                  {(
                    [
                      ['portrait', m.orientationPortrait],
                      ['landscape', m.orientationLandscape],
                    ] as const
                  ).map(([value, label]) => {
                    const active = orientation === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setOrientation(value)}
                        className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                          active
                            ? 'border-amber-500 bg-amber-500 text-zinc-950'
                            : 'border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="panel-select" className="block text-sm font-medium text-zinc-300">
                  {m.panelSelectLabel}
                </label>
                {panels.length === 0 ? (
                  <p className="mt-1 text-sm text-zinc-400">{m.noPanelsAvailable}</p>
                ) : (
                  <select
                    id="panel-select"
                    value={activePanel?.id ?? ''}
                    onChange={(event) => setSelectedPanelId(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                  >
                    {panels.map((panel) => (
                      <option key={panel.id} value={panel.id}>
                        {panel.brand} {panel.model} ({panel.wattage}W · {panel.widthMm}×
                        {panel.heightMm}mm · {formatMoney(panel.price)})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label
                  htmlFor="inverter-select"
                  className="block text-sm font-medium text-zinc-300"
                >
                  {m.inverterSelectLabel}
                </label>
                {inverters.length === 0 ? (
                  <p className="mt-1 text-sm text-zinc-400">{m.noInvertersAvailable}</p>
                ) : (
                  <select
                    id="inverter-select"
                    value={activeInverter?.id ?? ''}
                    onChange={(event) => setSelectedInverterId(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                  >
                    {inverters.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.brand} {inv.model} ({inv.maxAcKw} kW · {inv.phases}f ·{' '}
                        {formatMoney(inv.price)})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <p className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">
                {m.setbackNote}
              </p>
            </div>
          </section>

          <div className="space-y-6 lg:col-span-7">
            <section
              aria-labelledby="visualizer-heading"
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="visualizer-heading" className="text-lg font-bold text-zinc-100">
                  {m.visualizerHeading}
                </h2>
                <span className="text-sm font-semibold text-amber-400">
                  {m.visualizerSummary(layout.totalPanels, layout.columns, layout.rows)}
                </span>
              </div>

              <div className="mt-4">
                <RoofDiagram
                  roofWidthM={roofWidthM}
                  roofHeightM={roofHeightM}
                  layout={layout}
                  locale={locale}
                />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                  <p className="text-xs font-medium text-zinc-400">{m.usableAreaLabel}</p>
                  <p className="mt-1 text-base font-bold text-zinc-100">
                    {layout.usableWidthM} × {layout.usableHeightM} m
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                  <p className="text-xs font-medium text-zinc-400">{m.totalPanelsLabel}</p>
                  <p className="mt-1 text-base font-bold text-zinc-100">{layout.totalPanels}</p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                  <p className="text-xs font-medium text-zinc-400">{m.totalDcKwLabel}</p>
                  <p className="mt-1 text-base font-bold text-zinc-100">
                    {layout.totalDcKw.toFixed(2)} kW
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                  <p className="text-xs font-medium text-zinc-400">{m.dcAcRatioLabel}</p>
                  <p className="mt-1 text-base font-bold text-zinc-100">
                    {layout.dcToAcRatio !== null ? layout.dcToAcRatio.toFixed(2) : '—'}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${ratioBadgeClass}`}
                >
                  {ratioText}
                </span>
              </div>
            </section>

            <section
              aria-labelledby="bom-heading"
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6"
            >
              <h2 id="bom-heading" className="text-lg font-bold text-zinc-100">
                {m.bomHeading}
              </h2>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 text-xs text-zinc-400 uppercase">
                      <th className="py-2 pr-4 font-semibold">{m.bomItemHeader}</th>
                      <th className="py-2 pr-4 font-semibold">{m.bomQtyHeader}</th>
                      <th className="py-2 text-right font-semibold">{m.bomCostHeader}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80">
                    <tr>
                      <td className="py-2.5 pr-4 text-zinc-200">{m.mountingRailLabel}</td>
                      <td className="py-2.5 pr-4 text-zinc-400">
                        {layout.bom.mountingRailMeters} m ({layout.bom.mountingRailsCount})
                      </td>
                      <td className="py-2.5 text-right text-zinc-500">—</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-zinc-200">{m.midClampLabel}</td>
                      <td className="py-2.5 pr-4 text-zinc-400">{layout.bom.midClamps}</td>
                      <td className="py-2.5 text-right text-zinc-500">—</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-zinc-200">{m.endClampLabel}</td>
                      <td className="py-2.5 pr-4 text-zinc-400">{layout.bom.endClamps}</td>
                      <td className="py-2.5 text-right text-zinc-500">—</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-zinc-200">{m.roofHookLabel}</td>
                      <td className="py-2.5 pr-4 text-zinc-400">{layout.bom.roofHooks}</td>
                      <td className="py-2.5 text-right text-zinc-500">—</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-100">
                        {m.panelsCostLabel}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-400">{layout.totalPanels}</td>
                      <td className="py-2.5 text-right font-medium text-zinc-100">
                        {formatMoney(layout.panelsCost)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-100">
                        {m.inverterCostLabel}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-400">{activeInverter ? 1 : 0}</td>
                      <td className="py-2.5 text-right font-medium text-zinc-100">
                        {formatMoney(layout.inverterCost)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-zinc-100">
                        {m.hardwareCostLabel}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-500">—</td>
                      <td className="py-2.5 text-right font-medium text-zinc-100">
                        {formatMoney(layout.bom.hardwareCost)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-zinc-700">
                      <th scope="row" colSpan={2} className="py-3 pr-4 text-base font-bold text-zinc-100">
                        {m.totalEstimateLabel}
                      </th>
                      <td className="py-3 text-right text-lg font-bold text-amber-400">
                        {formatMoney(layout.totalCost)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      <ContactForm locale={locale} topic={m.contactTopicCalculator} />
    </main>
  );
}
