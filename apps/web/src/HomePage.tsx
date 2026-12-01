import type { Equipment } from './api.ts';
import { getMessages, type Locale } from './i18n.ts';
import { useEquipmentCatalog } from './useEquipmentCatalog.ts';

interface HomePageProps {
  locale: Locale;
}

function selectTopSellers(equipment: Equipment[]): Equipment[] {
  const panels = equipment.filter((item) => item.type === 'panel').slice(0, 3);
  const inverters = equipment.filter((item) => item.type === 'inverter').slice(0, 1);
  return [...panels, ...inverters];
}

export default function HomePage({ locale }: HomePageProps) {
  const m = getMessages(locale);
  const { loadState, retry } = useEquipmentCatalog();

  const topSellers =
    loadState.state === 'loaded' ? selectTopSellers(loadState.equipment) : [];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:py-14">
      <section className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800/80 p-8 shadow-lg sm:p-12">
        <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
          {m.homeEyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-zinc-100 sm:text-5xl">
          {m.homeTitle}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300">
          {m.homeSubtitle}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="/catalog"
            className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            {m.homeCtaCatalog}
          </a>
          <a
            href="/calculator"
            className="inline-flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:border-zinc-600 hover:bg-zinc-700"
          >
            {m.homeCtaCalculator}
          </a>
        </div>
      </section>

      <section aria-labelledby="about-heading" className="mt-12">
        <h2 id="about-heading" className="text-2xl font-bold text-zinc-100">
          {m.homeAboutHeading}
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-zinc-100">{m.homeFeature1Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{m.homeFeature1Body}</p>
          </article>

          <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-zinc-100">{m.homeFeature2Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{m.homeFeature2Body}</p>
          </article>

          <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-zinc-100">{m.homeFeature3Title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{m.homeFeature3Body}</p>
          </article>
        </div>
      </section>

      <section aria-labelledby="top-sales-heading" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="top-sales-heading" className="text-2xl font-bold text-zinc-100">
              {m.homeTopSalesHeading}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">{m.homeTopSalesSubtitle}</p>
          </div>
          <a
            href="/catalog"
            className="text-sm font-semibold text-amber-400 transition hover:text-amber-300"
          >
            {m.homeTopSalesAll}
          </a>
        </div>

        {loadState.state === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center text-sm text-zinc-400"
          >
            {m.catalogLoading}
          </div>
        )}

        {loadState.state === 'error' && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-900/60 bg-red-950/50 p-6 text-red-200"
          >
            <h3 className="text-base font-semibold">{m.catalogErrorTitle}</h3>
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

        {loadState.state === 'loaded' && topSellers.length === 0 && (
          <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <h3 className="text-base font-semibold text-zinc-100">{m.catalogEmptyTitle}</h3>
            <p className="mt-1 text-sm text-zinc-400">{m.catalogEmptyBody}</p>
          </div>
        )}

        {loadState.state === 'loaded' && topSellers.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {topSellers.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-amber-500/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                      {m.homeTopBadge}
                    </span>
                    <span className="text-xs font-medium text-zinc-400">
                      {item.type === 'panel' ? m.adminTypePanel : m.adminTypeInverter}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-zinc-100">
                    {item.brand} {item.model}
                  </h3>

                  <dl className="mt-4 space-y-1.5 border-t border-zinc-800 pt-3 text-sm">
                    {item.type === 'panel' ? (
                      <>
                        <div className="flex justify-between">
                          <dt className="text-zinc-400">{m.specWattage}</dt>
                          <dd className="font-semibold text-zinc-200">{item.wattage} W</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-zinc-400">{m.specDimensions}</dt>
                          <dd className="text-zinc-300">
                            {item.widthMm} × {item.heightMm} mm
                          </dd>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <dt className="text-zinc-400">{m.specMaxAcKw}</dt>
                          <dd className="font-semibold text-zinc-200">{item.maxAcKw} kW</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-zinc-400">{m.specPhases}</dt>
                          <dd className="text-zinc-300">
                            {item.phases} {m.specPhaseUnit}
                          </dd>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between border-t border-zinc-800 pt-2">
                      <dt className="text-zinc-400">{m.specPrice}</dt>
                      <dd className="text-base font-bold text-amber-400">
                        ${item.price.toFixed(2)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <a
                  href={
                    item.type === 'panel'
                      ? `/calculator?panel=${encodeURIComponent(item.id)}`
                      : `/calculator?inverter=${encodeURIComponent(item.id)}`
                  }
                  className="mt-5 inline-flex items-center justify-center rounded-xl bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-amber-500 hover:text-zinc-950"
                >
                  {item.type === 'panel' ? m.usePanelInCalc : m.useInverterInCalc}
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
