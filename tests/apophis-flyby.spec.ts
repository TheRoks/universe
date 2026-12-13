import { expect, test } from '@playwright/test';
import { apophisCoverage, apophisMotion, bestApophisWindow, observeApophis } from '../src/utils/apophisObserver';
import { observerCities } from '../src/utils/earthDaylight';
import { apophisStart, apophisVectors } from '../src/data/apophisVectors';
import { apophisClosest, apophisEnd, apophisState, apophisStraightLine, earthMeanRadiusKm } from '../src/utils/apophis';
import { supplyTestTextures } from './support/textures';

test('interpolates the Horizons states and finds the 2029 closest approach', () => {
  expect(apophisState(apophisStart).position).toEqual(apophisVectors[0].slice(0, 3));
  expect(apophisState(apophisEnd).velocity).toEqual(apophisVectors.at(-1)?.slice(3));
  expect(apophisClosest).toBeGreaterThan(Date.parse('2029-04-13T21:45:03Z'));
  expect(apophisClosest).toBeLessThan(Date.parse('2029-04-13T21:45:04Z'));

  const closest = apophisState(apophisClosest);
  // Independently reported by SBDB CAD orbit 220, with differences in the Earth center solution and fitting.
  expect(Math.abs(closest.distance - 38011.459)).toBeLessThan(0.2);
  expect(closest.distance - earthMeanRadiusKm).toBeCloseTo(31640.34, 1);
  expect(closest.speed).toBeCloseTo(7.42254, 4);
  expect(apophisStraightLine(apophisStart)).toEqual(apophisState(apophisStart).position);
  expect(apophisState(apophisClosest - 300_000).distance).toBeGreaterThan(closest.distance);
  expect(apophisState(apophisClosest + 300_000).distance).toBeGreaterThan(closest.distance);
});

test('scrubs the predicted flyby, compares paths, and restores an exact link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await supplyTestTextures(page);
  await page.goto('/?view=apophis-flyby&play=0');
  await expect(page.getByRole('heading', { name: 'Apophis close approach' })).toBeVisible();
  await expect(page.locator('.apophis-canvas canvas')).toBeVisible();
  await expect(page.getByText('31,640 km', { exact: true })).toBeVisible();

  await page.getByLabel('Compare a straight-line path').check();
  await expect(page.getByText(/paths are [0-9,]+ km apart/)).toBeVisible();
  await page.getByRole('button', { name: 'Full 20 hours' }).click();
  const time = page.getByRole('slider', { name: 'Flyby time' });
  await time.fill(String(apophisStart));
  await expect(time).toHaveAttribute('aria-valuetext', '2029-04-13 12:00:00 UTC');
  await expect(page.getByText(/paths are 0 km apart/)).toBeVisible();
  await page.getByRole('button', { name: 'Share experience' }).click();
  const link = await page.getByRole('textbox', { name: 'Experience link' }).inputValue();
  expect(new URL(link).searchParams.get('date')).toBe('2029-04-13T12:00:00.000Z');
  await page.goto(link);
  await expect(time).toHaveAttribute('aria-valuetext', '2029-04-13 12:00:00 UTC');

  await page.getByRole('button', { name: 'Jump to closest approach' }).click();
  await expect(page.getByText('31,640 km', { exact: true })).toBeVisible();
});

test('distinguishes geometric visibility, bright skies and dark-sky viewing windows', () => {
  const amsterdam = observerCities[0];
  const newYork = observerCities.find(({ name }) => name === 'New York')!;
  const sydney = observerCities.find(({ name }) => name === 'Sydney')!;
  const close = observeApophis(apophisClosest, amsterdam);
  expect(close.altitude).toBeGreaterThan(35);
  expect(close.altitude).toBeLessThan(45);
  expect(close.sunAltitude).toBeLessThan(-6);
  expect(observeApophis(apophisClosest, newYork).sunAltitude).toBeGreaterThan(0);
  expect(observeApophis(apophisClosest, sydney).altitude).toBeLessThan(0);
  expect(apophisMotion(apophisClosest, amsterdam)).toBeGreaterThan(30);
  const best = bestApophisWindow(amsterdam)!;
  expect(best.magnitude).toBeLessThan(close.magnitude);
  expect(observeApophis(best.timestamp, amsterdam).altitude).toBeGreaterThanOrEqual(10);
  expect(apophisCoverage(apophisClosest).afterTwilight).not.toBe('');
});

test('opens the city visibility map and jumps to a local viewing instant', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?view=apophis-flyby');
  await page.getByRole('button', { name: 'Local visibility' }).click();
  await expect(page.getByRole('img', { name: /World map of where Apophis/ })).toBeVisible();
  await page.getByLabel('Observer city').selectOption({ label: 'London' });
  await expect(page.getByRole('img', { name: /altitude through the flyby from London/ })).toBeVisible();
  await page.getByRole('button', { name: /Jump to brightest candidate/ }).click();
  await expect(page.getByRole('slider', { name: 'Flyby time' })).toHaveAttribute('aria-valuetext', /2029-04-13 20:40:00 UTC/);
});
