import { expect, test } from '@playwright/test';
import { getCuriosityPhotoTime, getMarsSky } from '../src/utils/marsSky';
import { supplyTestTextures } from './support/textures';

test('reconstructs the dusk observation with Earth and Moon above Gale’s horizon', () => {
  const instant = getCuriosityPhotoTime();
  const sky = getMarsSky(instant);
  expect(new Date(instant).toISOString().slice(0, 10)).toBe('2014-01-31');
  expect(sky.sun.altitude).toBeLessThan(-10);
  expect(sky.earth.altitude).toBeGreaterThan(0);
  expect(sky.moon.altitude).toBeGreaterThan(0);
  expect(sky.separationDegrees).toBeGreaterThan(0.03);
  expect(sky.earth.distanceKm / 1e6).toBeCloseTo(160, -1);
});

test('descends to Gale Crater and compares the Curiosity photograph with the modeled sky', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T00:00:00Z&body=mars&play=0');
  await page.getByRole('button', { name: 'Descend to Gale Crater' }).click();
  await expect(page.getByRole('heading', { name: 'Earth from Mars' })).toBeVisible();
  await page.getByRole('button', { name: /Recreate Curiosity/ }).click();
  await expect(page.getByRole('img', { name: /Curiosity’s wide view/ })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Earth and Moon separation enlarged' })).toBeVisible();
  const reveal = page.getByRole('slider', { name: 'Reveal archived photo' });
  await reveal.fill('85');
  await expect(page.getByText('Reveal archived photo · 85%')).toBeVisible();
  await expect(page.getByText('20° × 15°')).toBeVisible();
  await page.getByRole('button', { name: 'Open instant in Orbit' }).click();
  await expect(page.getByRole('region', { name: 'Simulation timeline' }).locator('time')).toHaveAttribute('datetime', new Date(getCuriosityPhotoTime()).toISOString());
});
