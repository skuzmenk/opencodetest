import { useState } from 'react';
import ContactForm from './ContactForm.tsx';
import EquipmentCard from './EquipmentCard.tsx';
import { getMessages, type Locale } from './i18n.ts';
import { useEquipmentCatalog } from './useEquipmentCatalog.ts';

type TypeFilter = 'all' | 'panel' | 'inverter';

interface PublicCatalogPageProps {
  locale: Locale;
}

export default function PublicCatalogPage({ locale }: PublicCatalogPageProps) {
  const m = getMessages(locale);
  const { loadState, retry } = useEquipmentCatalog();
  const [filter, setFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const filtered =
    loadState.state === 'loaded'
      ? loadState.equipment.filter((item) => {
          if (filter !== 'all' && item.type !== filter) return false;
          if (!normalizedQuery) return true;
          return `${item.brand} ${item.model}`.toLowerCase().includes(normalizedQuery);
        })
      : [];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-12">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
          {m.catalogEyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
          {m.catalogTitle}
        </h1>
        <p className="mt-3 text-sm text-zinc-400 sm:text-base">{m.catalogSubtitle}</p>
      </div>

      {loadState.state === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-400"
        >
          {m.catalogLoading}
        </div>
      )}

      {loadState.state === 'error' && (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-red-900/60 bg-red-950/50 p-6 text-red-200"
        >
          <h2 className="text-base font-semibold">{m.catalogErrorTitle}</h2>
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
          <h2 className="text-lg font-semibold text-zinc-100">{m.catalogEmptyTitle}</h2>
          <p className="mt-2 text-sm text-zinc-400">{m.catalogEmptyBody}</p>
        </div>
      )}

      {loadState.state === 'loaded' && loadState.equipment.length > 0 && (
        <>
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label={m.catalogFilterAll}>
              {(
                [
                  ['all', m.catalogFilterAll],
                  ['panel', m.catalogFilterPanels],
                  ['inverter', m.catalogFilterInverters],
                ] as const
              ).map(([value, label]) => {
                const active = filter === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(value)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="w-full sm:max-w-xs">
              <label
                htmlFor="catalog-search"
                className="block text-xs font-medium text-zinc-400"
              >
                {m.catalogSearchLabel}
              </label>
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={m.catalogSearchPlaceholder}
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center text-sm text-zinc-400">
              {m.catalogNoMatches}
            </p>
          ) : (
            <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {filtered.map((item) => (
                <EquipmentCard key={item.id} item={item} locale={locale} variant="catalog" />
              ))}
            </div>
          )}
        </>
      )}

      <ContactForm locale={locale} topic={m.contactTopicCatalog} />
    </main>
  );
}
