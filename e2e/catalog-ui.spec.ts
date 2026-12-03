import { expect, test } from '@playwright/test';

// The catalog API is mocked so this UI test runs without a database.
const equipment = [
  {
    id: 'p1',
    type: 'panel',
    brand: 'Jinko Solar',
    model: 'Tiger Neo 440W',
    price: 150,
    wattage: 440,
    widthMm: 1134,
    heightMm: 1762,
  },
  {
    id: 'i1',
    type: 'inverter',
    brand: 'Huawei',
    model: 'SUN2000-5KTL',
    price: 1200,
    maxAcKw: 5,
    phases: 1,
  },
];

test('product cards expand details, offer a call button, and adapt to mobile', async ({ page }) => {
  await page.route('**/api/equipment', (route) =>
    route.fulfill({ json: { equipment } }),
  );

  let contactPayload: unknown;
  await page.route('**/api/contact', async (route) => {
    contactPayload = route.request().postDataJSON();
    await route.fulfill({ json: { contactMessage: { sent: true } } });
  });

  await page.goto('/catalog');

  const toggle = page.getByRole('button', { name: /Jinko Solar Tiger Neo 440W/ });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();

  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Площа модуля')).toBeVisible();
  await expect(page.getByText('$0.34 / W')).toBeVisible();

  const floatingCall = page.locator('a[aria-label^="Зателефонувати "]');
  await expect(floatingCall).toHaveCount(1);
  await expect(floatingCall).toHaveAttribute('href', /^tel:\+?\d/);

  await expect(page.getByRole('heading', { name: 'Потрібна консультація?' })).toBeVisible();
  const consultation = page.locator('#consultation');
  await expect(consultation.locator('a[href^="tel:"]')).toHaveAttribute(
    'href',
    /^tel:\+?\d/,
  );
  await expect(
    consultation.getByRole('button', { name: /^Скопіювати адресу / }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Перейти до блоку консультації' }).click();
  await expect(consultation).toBeInViewport();

  await consultation.getByLabel('Ваше ім’я').fill('Тест');
  await consultation.getByLabel('Email').fill('test@example.com');
  await expect(consultation.getByText('+38', { exact: true })).toBeVisible();
  await consultation.getByLabel('Телефон').fill('+380971234567');
  await consultation.getByLabel('Повідомлення').fill('Потрібна консультація щодо панелей.');
  await consultation.getByRole('button', { name: 'Надіслати повідомлення' }).click();
  await expect(consultation.getByRole('status')).toContainText('Повідомлення надіслано');
  expect(contactPayload).toEqual({
    name: 'Тест',
    email: 'test@example.com',
    phone: '+380971234567',
    message: 'Потрібна консультація щодо панелей.',
    topic: 'Консультація щодо обладнання з каталогу',
  });

  await page.setViewportSize({ width: 390, height: 844 });

  const menuToggle = page.getByRole('button', { name: 'Меню навігації' });
  await expect(menuToggle).toBeVisible();
  await menuToggle.click();
  const nav = page.getByRole('navigation', { name: 'Головна навігація' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Калькулятор даху' })).toBeVisible();
  await expect(floatingCall).toBeVisible();
});
