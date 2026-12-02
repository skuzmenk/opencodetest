import { expect, test } from '@playwright/test';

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

const pages = ['/', '/catalog', '/calculator', '/admin'];
const widths = [320, 390, 768, 1440];

test.beforeEach(async ({ page }) => {
  await page.route('**/api/equipment', (route) => route.fulfill({ json: { equipment } }));
});

for (const path of pages) {
  for (const width of widths) {
    test(`${path} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');

      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        viewport: window.innerWidth,
      }));

      expect(overflow.document, `${path} at ${width}px`).toBeLessThanOrEqual(overflow.viewport);
      expect(overflow.body, `${path} at ${width}px`).toBeLessThanOrEqual(overflow.viewport);
    });
  }
}
