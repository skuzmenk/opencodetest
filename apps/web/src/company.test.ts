import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('company', () => {
  it('falls back to SolarFit and derives the SF mark', async () => {
    vi.resetModules();
    const company = await import('./company.ts');

    expect(company.COMPANY_NAME).toBe('SolarFit');
    expect(company.COMPANY_INITIALS).toBe('SF');
  });

  it('reads VITE_COMPANY_NAME and derives initials from the new name', async () => {
    vi.stubEnv('VITE_COMPANY_NAME', '  Acme Solar  ');
    vi.resetModules();
    const company = await import('./company.ts');

    expect(company.COMPANY_NAME).toBe('Acme Solar');
    expect(company.COMPANY_INITIALS).toBe('AS');
  });

  it('blanks out to the fallback name', async () => {
    vi.stubEnv('VITE_COMPANY_NAME', '   ');
    vi.resetModules();
    const company = await import('./company.ts');

    expect(company.COMPANY_NAME).toBe('SolarFit');
  });
});
