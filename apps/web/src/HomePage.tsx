import type { Equipment } from './api.ts';
import ContactForm from './ContactForm.tsx';
import { COMPANY_NAME } from './company.ts';
import EquipmentCard from './EquipmentCard.tsx';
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
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-12 lg:py-14">
      <section className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800/80 p-5 shadow-lg sm:p-8 lg:p-12">
        <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
          {m.homeEyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl text-2xl font-bold tracking-tight text-zinc-100 sm:text-4xl lg:text-5xl">
          {m.homeTitle}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          {m.homeSubtitle(COMPANY_NAME)}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
          <a
            href="/catalog"
            className="inline-flex w-full items-center justify-center rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 sm:w-auto"
          >
            {m.homeCtaCatalog}
          </a>
          <a
            href="/calculator"
            className="inline-flex w-full items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:border-zinc-600 hover:bg-zinc-700 sm:w-auto"
          >
            {m.homeCtaCalculator}
          </a>
        </div>
      </section>

      <section aria-labelledby="about-heading" className="mt-10 sm:mt-12">
        <h2 id="about-heading" className="text-xl font-bold text-zinc-100 sm:text-2xl">
          {m.homeAboutHeading}
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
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
          <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {topSellers.map((item) => (
              <EquipmentCard key={item.id} item={item} locale={locale} variant="home" />
            ))}
          </div>
        )}
      </section>

      <ContactForm locale={locale} topic={m.contactTopicHome} />
    </main>
  );
}
