import { useState } from 'react';
import CalculatorPage from './CalculatorPage.tsx';
import CatalogPage from './CatalogPage.tsx';
import HomePage from './HomePage.tsx';
import PublicCatalogPage from './PublicCatalogPage.tsx';
import { getMessages, type Locale } from './i18n.ts';

function readInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem('solarfit_locale');
    return saved === 'en' ? 'en' : 'uk';
  } catch {
    return 'uk';
  }
}

function Header({
  locale,
  onLocaleChange,
  pathname,
}: {
  locale: Locale;
  onLocaleChange: (next: Locale) => void;
  pathname: string;
}) {
  const m = getMessages(locale);
  const isCalculator = pathname.startsWith('/calculator');
  const isCatalog = pathname.startsWith('/catalog');
  const isAdmin = pathname.startsWith('/admin');
  const isHome = !isCalculator && !isCatalog && !isAdmin;

  return (
    <header className="border-b border-zinc-800 bg-zinc-900/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-6">
          <a href="/" className="flex items-center gap-2 text-lg font-bold text-zinc-100">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-sm font-extrabold text-zinc-950"
            >
              SF
            </span>
            <span>SolarFit</span>
          </a>

          <nav aria-label={m.navLabel} className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            <a
              href="/"
              aria-current={isHome ? 'page' : undefined}
              className={
                isHome ? 'text-amber-400' : 'text-zinc-400 transition hover:text-zinc-100'
              }
            >
              {m.navHome}
            </a>
            <a
              href="/catalog"
              aria-current={isCatalog ? 'page' : undefined}
              className={
                isCatalog ? 'text-amber-400' : 'text-zinc-400 transition hover:text-zinc-100'
              }
            >
              {m.navCatalog}
            </a>
            <a
              href="/calculator"
              aria-current={isCalculator ? 'page' : undefined}
              className={
                isCalculator ? 'text-amber-400' : 'text-zinc-400 transition hover:text-zinc-100'
              }
            >
              {m.navCalculator}
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label={m.langLabel}
            className="inline-flex rounded-lg border border-zinc-700 bg-zinc-800 p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              aria-pressed={locale === 'uk'}
              onClick={() => onLocaleChange('uk')}
              className={`rounded-md px-2.5 py-1 transition ${
                locale === 'uk' ? 'bg-amber-500 text-zinc-950 shadow-xs' : 'text-zinc-300 hover:text-white'
              }`}
            >
              UA
            </button>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => onLocaleChange('en')}
              className={`rounded-md px-2.5 py-1 transition ${
                locale === 'en' ? 'bg-amber-500 text-zinc-950 shadow-xs' : 'text-zinc-300 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <a
            href="/admin"
            aria-current={isAdmin ? 'page' : undefined}
            className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
              isAdmin
                ? 'border-amber-500 bg-amber-500 text-zinc-950'
                : 'border-zinc-700 bg-zinc-800 text-zinc-100 hover:border-zinc-600 hover:bg-zinc-700'
            }`}
          >
            {m.navAdmin}
          </a>
        </div>
      </div>
    </header>
  );
}

function Footer({ locale }: { locale: Locale }) {
  const m = getMessages(locale);

  return (
    <footer className="border-t border-zinc-800 bg-zinc-900 text-zinc-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-zinc-100">SolarFit</p>
          <p className="mt-2 text-sm text-zinc-400">{m.brandTagline}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wider text-zinc-100 uppercase">
            {m.footerLinksHeading}
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href="/" className="text-zinc-400 transition hover:text-zinc-100">
                {m.navHome}
              </a>
            </li>
            <li>
              <a href="/catalog" className="text-zinc-400 transition hover:text-zinc-100">
                {m.navCatalog}
              </a>
            </li>
            <li>
              <a href="/calculator" className="text-zinc-400 transition hover:text-zinc-100">
                {m.navCalculator}
              </a>
            </li>
            <li>
              <a href="/admin" className="text-zinc-400 transition hover:text-zinc-100">
                {m.navAdmin}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold tracking-wider text-zinc-100 uppercase">
            {m.footerContactHeading}
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href="tel:+380971234567" className="font-medium text-amber-400 hover:text-amber-300">
                +380971234567
              </a>
            </li>
            <li>
              <a
                href="mailto:example@gmail.com"
                className="font-medium text-amber-400 hover:text-amber-300"
              >
                example@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-800 px-4 py-4 text-center text-xs text-zinc-500">
        {m.footerCopyright}
      </div>
    </footer>
  );
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
  const pathname = window.location.pathname;
  const isCalculator = pathname.startsWith('/calculator');
  const isCatalog = pathname.startsWith('/catalog');
  const isAdmin = pathname.startsWith('/admin');

  function handleLocaleChange(next: Locale) {
    setLocale(next);
    try {
      window.localStorage.setItem('solarfit_locale', next);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <Header locale={locale} onLocaleChange={handleLocaleChange} pathname={pathname} />
      {isAdmin ? (
        <CatalogPage locale={locale} />
      ) : isCatalog ? (
        <PublicCatalogPage locale={locale} />
      ) : isCalculator ? (
        <CalculatorPage locale={locale} />
      ) : (
        <HomePage locale={locale} />
      )}
      <Footer locale={locale} />
    </div>
  );
}
