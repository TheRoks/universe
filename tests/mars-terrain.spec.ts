import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { marsProfile, olympusCaldera, olympusMeasurements, olympusSun, readMarsHeights } from '../src/utils/marsTerrain';
import { terrainContours } from '../src/utils/terrainContours';
import { nearestProfileIndex } from '../src/utils/terrainGrid';
import { olympus } from '../src/utils/marsTerrain';
import { supplyTestTextures } from './support/textures';

test('preserves the published MOLA summit cell and profile units', async () => {
  const bytes = await readFile(new URL('../public/data/olympus-mola.bin', import.meta.url));
  const map = readMarsHeights(Uint8Array.from(bytes).buffer);
  const measured = olympusMeasurements(map);
  expect(map.length).toBe(272 * 240);
  expect(measured.max).toBeCloseTo(21.171, 4);
  expect(measured.min).toBeCloseTo(-3.196, 4);
  expect(measured.latitude).toBe(17.34375);
  expect(measured.longitude).toBe(226.96875);

  const crossing = marsProfile(map, [0.1, olympusCaldera[1]], [0.9, olympusCaldera[1]]);
  expect(nearestProfileIndex(olympus, crossing.points, crossing.points[33].point)).toBe(33);
  const contours = terrainContours(olympus, map, 2);
  const summitContour = contours.find(({ level }) => level === 20);
  expect(summitContour?.segments.length).toBeGreaterThan(0);
  expect(summitContour?.segments.flat(2).every((coordinate) => coordinate >= 0 && coordinate <= 1)).toBe(true);
  expect(crossing.distance).toBeGreaterThan(700);
  expect(crossing.distance).toBeLessThan(800);
  expect(Math.max(...crossing.points.map(({ height }) => height))).toBeGreaterThan(19);
  expect(olympusSun(new Date('2026-12-13T04:30:00Z')).length()).toBeCloseTo(1, 8);
});

test('opens the Mars atlas and changes relief, lighting and the transect', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-13T04:30:00Z&body=mars&play=0');
  await page.getByRole('button', { name: 'Explore Olympus Mons' }).click();
  await expect(page.getByRole('heading', { name: 'Olympus Mons' })).toBeVisible();
  await expect(page.locator('.olympus-terrain canvas')).toBeVisible();
  await expect(page.getByText('21.17 km', { exact: true })).toBeVisible();

  const chart = page.locator('.olympus-profile figcaption');
  const original = await chart.textContent();
  const sample = page.getByRole('slider', { name: /Inspect elevation profile/ });
  await sample.press('Home');
  await expect(sample).toHaveAttribute('aria-valuetext', /^0\.0 km from A/);
  await sample.press('End');
  await expect(sample).toHaveAttribute('aria-valuetext', /^7[0-9]{2}\.[0-9] km from A/);
  await page.getByRole('button', { name: 'Cross the summit' }).click();
  await expect(chart).not.toHaveText(original ?? '');
  await page.getByText('Adjust profile endpoints').click();
  await page.getByRole('slider', { name: 'A west to east' }).fill('0.2');
  await expect(chart).toHaveText(/666 km across/);

  await page.getByRole('button', { name: '5× vertical relief' }).click();
  await expect(page.getByRole('button', { name: '5× vertical relief' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Sun at scene time' }).click();
  await expect(page.getByRole('slider', { name: 'Mars sunlight time' })).toBeVisible();
  await expect(page.getByText(/^Sun altitude -?\d+\.\d°$/)).toBeVisible();
  await page.getByRole('button', { name: 'Contours' }).click();
  await expect(page.getByRole('img', { name: /Olympus Mons contour map/ })).toBeVisible();
  await page.getByRole('button', { name: 'Geologic context' }).click();
  await expect(page.getByRole('link', { name: /Published USGS geologic map/ })).toBeVisible();
  await page.getByRole('button', { name: /Open Tycho crater at this instant/ }).click();
  await expect(page.getByRole('heading', { name: 'Tycho crater' })).toBeVisible();
});
