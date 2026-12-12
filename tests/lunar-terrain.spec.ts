import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { lunarProfile, readLunarHeights } from '../src/utils/lunarTerrain';
import { supplyTestTextures } from './support/textures';

test('reads lunar elevations with their original scale and samples a crater profile', async () => {
  const bytes = await readFile(new URL('../public/data/tycho-lola.bin', import.meta.url));
  const map = readLunarHeights(Uint8Array.from(bytes).buffer);
  expect(Math.min(...map)).toBeCloseTo(-3.4895, 3);
  const profile = lunarProfile(map, [0.21, 0.51], [0.76, 0.51]);
  expect(profile.distance).toBeGreaterThan(110);
  expect(Math.min(...profile.points.map(({ height }) => height))).toBeLessThan(-2);
});

test('sets profile endpoints and changes terrain lighting and color', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T00:00:00Z&body=moon&play=0');
  await page.getByRole('button', { name: 'Open Tycho terrain atlas' }).click();
  await expect(page.getByRole('heading', { name: 'Tycho crater' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Measured elevation profile between points A and B' })).toBeVisible();
  const caption = page.locator('.lunar-profile figcaption');
  const previous = await caption.innerText();
  await page.getByRole('slider', { name: 'A west to east' }).fill('0.4');
  await expect(caption).not.toHaveText(previous);
  await page.getByRole('button', { name: 'Natural color' }).click();
  await expect(page.getByRole('button', { name: 'Natural color' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Jump to low morning Sun' }).click();
  await expect(page.getByText(/^Sun altitude [5-7]\./)).toBeVisible();
});
