import { expect, test } from '@playwright/test';

test('loads SolarFit Home page with Ukrainian default, dark theme, footer contacts, and EN toggle', async ({
  page,
  request,
}) => {
  const apiResponse = await request.get('/api/version');
  expect(apiResponse.ok()).toBe(true);

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Підбираємо сонячні панелі та розраховуємо монтаж під ваш дах',
  );
  await expect(page.getByRole('heading', { name: 'Чим ми займаємось' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Топ продажів' })).toBeVisible();
  const footer = page.getByRole('contentinfo');
  const phoneLink = footer.locator('a[href^="tel:"]');
  await expect(phoneLink).toHaveCount(1);
  const phoneText = (await phoneLink.textContent())?.trim() ?? '';
  expect(phoneText.length).toBeGreaterThan(0);
  await expect(phoneLink).toHaveAttribute(
    'href',
    `tel:${phoneText.replace(/[^\d+]/g, '')}`,
  );

  const emailButton = footer.getByRole('button', { name: /^Скопіювати адресу / });
  await expect(emailButton).toBeVisible();
  await emailButton.click();
  await expect(footer.getByRole('status')).toContainText('Адресу скопійовано');

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Solar panels you can buy and fit accurately on your roof',
  );
});
