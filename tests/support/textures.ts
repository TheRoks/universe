import type { Page } from '@playwright/test';

export const supplyTestTextures = (page: Page) => page.route(
  'https://raw.githubusercontent.com/jeromeetienne/threex.planets/**',
  (route) => route.fulfill({
    contentType: 'image/png',
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVR4nGNoAAMGCAUAKg4GARWeQtcAAAAASUVORK5CYII=', 'base64'),
  }),
);
