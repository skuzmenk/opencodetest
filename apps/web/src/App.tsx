import { useState } from 'react';
import CalculatorPage from './CalculatorPage.tsx';
import CatalogPage from './CatalogPage.tsx';
import HomePage from './HomePage.tsx';
import PublicCatalogPage from './PublicCatalogPage.tsx';
import { CONTACT_EMAIL, CONTACT_MAILTO, PHONE_HREF, PHONE_NUMBER } from './contact.ts';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const isCalculator = pathname.startsWith('/calculator');
  const isCatalog = pathname.startsWith('/catalog');
  const isAdmin = pathname.startsWith('/admin');
  const isHome = !isCalculator && !isCatalog && !isAdmin;

  const navLinkClass = (active: boolean) =>
    `block rounded-lg px-3 py-2.5 transition md:inline-block md:rounded-md md:px-0 md:py-0 ${
      active
        ? 'bg-amber-500/10 text-amber-400 md:bg-transparent'
        : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 md:hover:bg-transparent'
    }`;

  return (
    <header className="border-b border-zinc-800 bg-zinc-900/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <a href="/" className="order-1 flex items-center gap-2 text-lg font-bold text-zinc-100">
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-sm font-extrabold text-zinc-950"
          >
            SF
          </span>
          <span>SolarFit</span>
        </a>

        <nav
          id="primary-navigation"
          aria-label={m.navLabel}
          className={`${
            menuOpen ? 'flex' : 'hidden'
          } order-3 w-full flex-col gap-1 border-t border-zinc-800 pt-3 text-sm font-semibold md:order-2 md:flex md:w-auto md:flex-row md:items-center md:gap-4 md:border-0 md:pt-0`}
        >
          <a href="/" aria-current={isHome ? 'page' : undefined} className={navLinkClass(isHome)}>
            {m.navHome}
          </a>
          <a
            href="/catalog"
            aria-current={isCatalog ? 'page' : undefined}
            className={navLinkClass(isCatalog)}
          >
            {m.navCatalog}
          </a>
          <a
            href="/calculator"
            aria-current={isCalculator ? 'page' : undefined}
            className={navLinkClass(isCalculator)}
          >
            {m.navCalculator}
          </a>
        </nav>

        <div className="order-2 flex items-center gap-2 md:order-3 md:gap-3">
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
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
              isAdmin
                ? 'border-amber-500 bg-amber-500 text-zinc-950'
                : 'border-zinc-700 bg-zinc-800 text-zinc-100 hover:border-zinc-600 hover:bg-zinc-700'
            }`}
          >
            {m.navAdmin}
          </a>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={m.navMenuToggle}
            onClick={() => setMenuOpen((previous) => !previous)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-200 transition hover:bg-zinc-700 md:hidden"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-5 w-5">
              {menuOpen ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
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
              <a href={PHONE_HREF} className="font-medium text-amber-400 hover:text-amber-300">
                {PHONE_NUMBER}
              </a>
            </li>
            <li>
              <a
                href={CONTACT_MAILTO}
                className="font-medium text-amber-400 hover:text-amber-300"
              >
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-800 px-4 py-4 pb-20 text-center text-xs text-zinc-500 sm:pb-4">
        {m.footerCopyright}
      </div>
    </footer>
  );
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
  const m = getMessages(locale);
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
      <a
        href={PHONE_HREF}
        aria-label={m.callPhoneLabel(PHONE_NUMBER)}
        title={m.callPhoneLabel(PHONE_NUMBER)}
        className="fixed right-4 bottom-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-zinc-950 shadow-lg shadow-black/50 transition hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:right-6 sm:bottom-6"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="h-6 w-6"
        >
          <path
            fillRule="evenodd"
            d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.855 1.412l1.06 3.536a1.875 1.875 0 0 1-.45 1.851l-1.05 1.05a1.125 1.125 0 0 0-.263 1.086 12.39 12.39 0 0 0 5.42 5.42 1.125 1.125 0 0 0 1.086-.262l1.05-1.05a1.875 1.875 0 0 1 1.851-.451l3.536 1.061a1.875 1.875 0 0 1 1.412 1.855V19.5a3 3 0 0 1-3 3h-.75C9.51 22.5 1.5 14.49 1.5 7.5V4.5Z"
            clipRule="evenodd"
          />
        </svg>
      </a>
    </div>
  );
}
