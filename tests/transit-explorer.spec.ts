import { expect, test } from '@playwright/test';
import { fittedTransitFlux, transitFit, transitPoints } from '../src/utils/transitCurve';

test('fits the dip in measured TESS flux without altering the observation bins', () => {
  expect(transitPoints.length).toBeGreaterThan(35);
  expect(transitPoints.every(({ error, count }) => error > 0 && count >= 3)).toBe(true);
  expect(transitFit.depth).toBeGreaterThan(0.009);
  expect(transitFit.depth).toBeLessThan(0.012);
  expect(2 * transitFit.halfWidth).toBeGreaterThan(1.7);
  expect(fittedTransitFlux(-3)).toBe(1);
  expect(fittedTransitFlux(0)).toBeLessThan(0.991);
});

test('scrubs the model and controls measurement uncertainties', async ({ page }) => {
  await page.goto('/?view=transit-explorer');
  await expect(page.getByRole('heading', { name: 'Find a planet in a dip of light' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Actual TESS flux/ })).toBeVisible();
  await page.getByRole('slider', { name: /Transit time/ }).fill('2.5');
  await expect(page.getByText('0.00% modeled dimming')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Show uncertainty' }).uncheck();
  await expect(page.getByRole('checkbox', { name: 'Show uncertainty' })).not.toBeChecked();
  await page.getByRole('button', { name: 'Reset to midpoint' }).click();
  await expect(page.getByRole('slider', { name: /Transit time/ })).toHaveAttribute('aria-valuetext', 'Predicted mid-transit');
});
