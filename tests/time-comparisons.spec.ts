import { expect, test } from '@playwright/test';
import { daylightHours, venusAppearance } from '../src/utils/timeComparisons';
import { supplyTestTextures } from './support/textures';

test('models opposite seasons and changing Venus apparent size', () => {
  const summer = new Date('2026-06-21T12:00:00Z');
  const winter = new Date('2026-12-21T12:00:00Z');
  expect(daylightHours(summer, 52.3676) - daylightHours(winter, 52.3676)).toBeGreaterThan(8);
  expect(daylightHours(summer, 90)).toBe(24);
  expect(daylightHours(winter, 90)).toBe(0);
  expect(Math.abs(venusAppearance(summer).angularDiameter - venusAppearance(winter).angularDiameter)).toBeGreaterThan(10);
});

test('preserves the UTC clock in seasonal comparisons and links the Venus chart', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T07:38:31Z&body=earth&play=0');
  await page.getByText('Compare across time').click();
  await page.getByRole('button', { name: /21 June/ }).click();
  const clock = page.getByRole('region', { name: 'Simulation timeline' }).locator('time');
  await expect(clock).toHaveAttribute('datetime', '2026-06-21T07:38:31.000Z');
  await page.getByRole('button', { name: /21 December/ }).click();
  await expect(clock).toHaveAttribute('datetime', '2026-12-21T07:38:31.000Z');
  await page.goto('/?date=2026-12-12T07:38:31Z&body=venus&play=0');
  await page.getByText('Compare across time').click();
  await page.getByRole('button', { name: 'Diameter', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Venus apparent diameter in 2026' })).toBeVisible();
  await page.getByRole('slider', { name: 'Compare date' }).fill('180');
  await expect(clock).toHaveAttribute('datetime', '2026-06-30T07:38:31.000Z');
  await expect(page.getByRole('button', { name: 'View from Earth' })).toHaveAttribute('aria-pressed', 'true');
});
