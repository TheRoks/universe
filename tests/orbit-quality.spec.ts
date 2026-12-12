import { expect, test } from '@playwright/test';
import { getOrbitPixelRatio } from '../src/utils/orbitQuality';
import { supplyTestTextures } from './support/textures';

test.use({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });

test('caps the pixel budget independently of the physical screen density', () => {
  const ratio = getOrbitPixelRatio('detail', 2000, 1500, 3);
  expect(2000 * 1500 * ratio ** 2).toBeCloseTo(5_000_000);
  expect(getOrbitPixelRatio('efficient', 390, 844, 3)).toBeCloseTo(0.8);
  expect(getOrbitPixelRatio('automatic', 390, 844, 3)).toBeCloseTo(1.5);
});

test('applies separate Orbit draw sizes and remembers the preference across visits', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T07:38:31Z&play=0&body=earth');
  const canvas = page.getByRole('main', { name: 'Solar system model' }).locator('canvas');
  await expect(canvas).toBeVisible();
  const explore = page.getByRole('navigation', { name: 'Open panels' }).getByRole('button', { name: 'Explore' });
  const settings = page.locator('summary').filter({ hasText: 'Layers & tools' });
  const quality = page.getByLabel('Orbit visual quality');
  await explore.click();
  await settings.click();
  await expect(quality).toHaveValue('automatic');
  await quality.selectOption('efficient');
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width)).toBeLessThan(1280);

  await quality.selectOption('detail');
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width)).toBe(2560);
  await page.reload();
  await explore.click();
  await settings.click();
  await expect(quality).toHaveValue('detail');
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width)).toBe(2560);
  await expect(page).not.toHaveURL(/quality/);
});
