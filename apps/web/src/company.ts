// Public company name shown in the UI, the page title and the consultation email.
// Override it with VITE_COMPANY_NAME in .env; Vite embeds it in the frontend build.
const DEFAULT_COMPANY_NAME = 'SolarFit';

function readCompanyName(value: string | undefined): string {
  return value?.trim() || DEFAULT_COMPANY_NAME;
}

export const COMPANY_NAME = readCompanyName(import.meta.env.VITE_COMPANY_NAME);

// "SolarFit" -> "SF", "Acme Solar" -> "AS", "Sun" -> "SU".
function buildInitials(name: string): string {
  const parts = name
    .split(/[\s-]+/)
    .flatMap((word) => word.split(/(?=[A-ZА-ЯІЇЄҐ])/))
    .filter(Boolean);

  const initials =
    parts.length > 1 ? parts.map((part) => part.charAt(0)).join('') : name.slice(0, 2);

  return initials.slice(0, 2).toUpperCase();
}

export const COMPANY_INITIALS = buildInitials(COMPANY_NAME);
