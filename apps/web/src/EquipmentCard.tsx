import { useId, useState } from 'react';
import type { Equipment } from './api.ts';
import { getMessages, type Locale } from './i18n.ts';

interface EquipmentCardProps {
  item: Equipment;
  locale: Locale;
  variant: 'home' | 'catalog';
}

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export default function EquipmentCard({ item, locale, variant }: EquipmentCardProps) {
  const m = getMessages(locale);
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();

  const HeadingTag = variant === 'home' ? 'h3' : 'h2';
  const toggleLabel = expanded ? m.productDetailsHide : m.productDetailsShow;

  return (
    <article
      className={`relative flex flex-col justify-between rounded-2xl border bg-zinc-900 p-4 transition focus-within:border-amber-400 sm:p-5 ${
        expanded
          ? 'border-amber-500/70 shadow-lg shadow-amber-500/5'
          : 'border-zinc-800 hover:border-amber-500/60'
      }`}
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        aria-label={`${toggleLabel}: ${item.brand} ${item.model}`}
        onClick={() => setExpanded((previous) => !previous)}
        className="absolute inset-0 z-0 cursor-pointer rounded-2xl focus:outline-none"
      />

      <div className="pointer-events-none relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {variant === 'home' ? (
            <>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                {m.homeTopBadge}
              </span>
              <span className="text-xs font-medium text-zinc-400">
                {item.type === 'panel' ? m.adminTypePanel : m.adminTypeInverter}
              </span>
            </>
          ) : (
            <>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  item.type === 'panel'
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-sky-500/15 text-sky-400'
                }`}
              >
                {item.type === 'panel' ? m.adminTypePanel : m.adminTypeInverter}
              </span>
              <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                {item.type === 'panel' ? m.badgeBuyAndInstall : m.badgeInverterCompatible}
              </span>
            </>
          )}
        </div>

        <div className="mt-3 flex items-start justify-between gap-2">
          <HeadingTag
            className={
              variant === 'home'
                ? 'text-base font-bold text-zinc-100'
                : 'text-lg font-bold text-zinc-100'
            }
          >
            {item.brand} {item.model}
          </HeadingTag>
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md border bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium transition ${
              expanded
                ? 'border-amber-500/50 text-amber-300'
                : 'border-zinc-700/80 text-zinc-300'
            }`}
          >
            <span>{toggleLabel}</span>
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </div>

        <dl className="mt-4 space-y-2 border-t border-zinc-800 pt-3 text-sm">
          {item.type === 'panel' ? (
            <>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-400">{m.specWattage}</dt>
                <dd className="font-semibold text-zinc-100">{item.wattage} W</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-400">{m.specDimensions}</dt>
                <dd className="font-medium text-zinc-300">
                  {item.widthMm} × {item.heightMm} mm
                </dd>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-400">{m.specMaxAcKw}</dt>
                <dd className="font-semibold text-zinc-100">{item.maxAcKw} kW</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-400">{m.specPhases}</dt>
                <dd className="font-medium text-zinc-300">
                  {item.phases} {m.specPhaseUnit}
                </dd>
              </div>
            </>
          )}
          <div className="flex justify-between gap-2 border-t border-zinc-800 pt-2">
            <dt className="text-zinc-400">{m.specPrice}</dt>
            <dd className="text-base font-bold text-amber-400">{formatPrice(item.price)}</dd>
          </div>
        </dl>

        {expanded && (
          <div
            id={detailsId}
            className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs"
          >
            <dl className="space-y-1.5">
              {item.type === 'panel' ? (
                <>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specArea}</dt>
                    <dd className="font-medium text-zinc-200">
                      {((item.widthMm * item.heightMm) / 1_000_000).toFixed(2)} m²
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specDensity}</dt>
                    <dd className="font-medium text-zinc-200">
                      {Math.round(item.wattage / ((item.widthMm * item.heightMm) / 1_000_000))} W/m²
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specOrientationSize}</dt>
                    <dd className="font-medium text-zinc-200">
                      {(item.widthMm / 1000).toFixed(2)} × {(item.heightMm / 1000).toFixed(2)} m
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specPricePerWatt}</dt>
                    <dd className="font-medium text-amber-300">
                      ${(item.price / item.wattage).toFixed(2)} / W
                    </dd>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specAcOutput}</dt>
                    <dd className="font-medium text-zinc-200">
                      {item.maxAcKw} kW ({Math.round(item.maxAcKw * 1000)} W)
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specRecommendedDc}</dt>
                    <dd className="font-medium text-zinc-200">
                      {(item.maxAcKw * 0.85).toFixed(1)}–{(item.maxAcKw * 1.25).toFixed(1)} kW
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zinc-400">{m.specPricePerKw}</dt>
                    <dd className="font-medium text-amber-300">
                      ${(item.price / item.maxAcKw).toFixed(2)} / kW
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-2 border-t border-zinc-800/80 pt-1.5">
                <dt className="text-zinc-400">{m.specAvailability}</dt>
                <dd className="font-medium text-emerald-400">{m.specAvailabilityActive}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <a
        href={
          item.type === 'panel'
            ? `/calculator?panel=${encodeURIComponent(item.id)}`
            : `/calculator?inverter=${encodeURIComponent(item.id)}`
        }
        className="pointer-events-auto relative z-10 mt-5 inline-flex items-center justify-center rounded-xl bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-amber-500 hover:text-zinc-950"
      >
        {item.type === 'panel' ? m.usePanelInCalc : m.useInverterInCalc}
      </a>
    </article>
  );
}
