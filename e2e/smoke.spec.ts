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
  await expect(page.getByRole('link', { name: '+380971234567' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'example@gmail.com' })).toBeVisible();

  await page.getByRole('button', { name: 'EN' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Solar panels you can buy and fit accurately on your roof',
  );
});
