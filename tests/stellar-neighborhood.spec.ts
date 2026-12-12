import { expect, test } from '@playwright/test';
import { Vector3 } from 'three';
import { bigDipper, nearbyStars } from '../src/data/starParallax';
import { starDistance, stellarPosition } from '../src/utils/starDepth';
import { supplyTestTextures } from './support/textures';

test('preserves directions on the sky while restoring measured depth', () => {
  const earth = new Vector3(0, 0, 100);
  for (const star of bigDipper) {
    const pattern = stellarPosition(star, 'pattern').sub(earth);
    const depth = stellarPosition(star, 'depth').sub(earth);
    expect(pattern.length()).toBeCloseTo(100, 8);
    expect(depth.length()).toBeCloseTo(starDistance(star).distance, 8);
    expect(depth.normalize().dot(pattern.normalize())).toBeCloseTo(1, 8);
  }
  expect(starDistance(bigDipper[0]).distance - starDistance(bigDipper[1]).distance).toBeGreaterThan(40);
  expect(stellarPosition(nearbyStars[0], 'nearby').length()).toBeCloseTo(4.2465, 4);
  const { low, high, distance } = starDistance(nearbyStars[0]);
  expect(low).toBeLessThan(distance);
  expect(high).toBeGreaterThan(distance);
});

test('opens measured stars and switches between projection, depth and the solar neighborhood', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T07:38:31Z&play=0');
  await page.getByRole('button', { name: 'Stellar neighborhood' }).click();
  await expect(page.getByRole('heading', { name: 'Stellar neighborhood' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Earth view', exact: true }).locator('canvas')).toBeVisible();
  await expect(page.getByText('122.89 light-years', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Measured depth' }).click();
  await page.getByLabel('Selected star').selectOption({ label: 'Merak' });
  await expect(page.getByText('79.74 light-years', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Solar neighborhood' }).click();
  await expect(page.getByLabel('Selected star')).toHaveValue('Gaia DR3 5853498713190525696');
  await expect(page.getByText('4.25 light-years', { exact: true })).toBeVisible();
  await expect(page.getByText('2022', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Earth view' }).click();
  await expect(page.getByLabel('Selected star')).toHaveValue('HIP 53910');
});
