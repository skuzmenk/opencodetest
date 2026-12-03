import { expect, test } from '@playwright/test';

// Needs a migrated and seeded database plus ADMIN_PASSCODE in the environment.
// Without them the test is skipped, so `npm run test:e2e` still works elsewhere.
const passcode = process.env.ADMIN_PASSCODE;

test.skip(
  !passcode || !process.env.DATABASE_URL,
  'Set ADMIN_PASSCODE and DATABASE_URL, then run db:migrate and db:seed',
);

test('admin adds a panel, archives it and hides it from the public catalog', async ({
  page,
  request,
}) => {
  const stamp = Date.now();
  const brand = `E2E Solar ${stamp}`;
  const model = 'Test Panel 100W';

  await page.goto('/admin');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.getByLabel('Admin passcode').fill(passcode ?? '');
  await page.getByRole('button', { name: 'Unlock catalog' }).click();

  await page.getByRole('button', { name: 'Add equipment' }).click();
  await page.getByLabel('Brand').fill(brand);
  await page.getByLabel('Model').fill(model);
  await page.getByLabel('Price').fill('100');
  await page.getByLabel('Wattage (W)').fill('100');
  await page.getByLabel('Width (mm)').fill('1000');
  await page.getByLabel('Height (mm)').fill('1600');
  await page.getByRole('button', { name: 'Save' }).click();

  const row = page.getByRole('row', { name: new RegExp(brand) });
  await expect(row).toContainText('Active');

  await row.getByRole('button', { name: 'Archive' }).click();
  await expect(row).toContainText('Archived');

  const response = await request.get('/api/equipment');
  expect(response.ok()).toBe(true);
  const body = (await response.json()) as { equipment: Array<{ brand: string }> };
  expect(body.equipment.some((item) => item.brand === brand)).toBe(false);
});
