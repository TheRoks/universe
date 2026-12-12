import { expect, test } from '@playwright/test';
import { missionFlybys } from '../src/data/missionReplays';
import { getFlybyOffset } from '../src/utils/flyby';
import { secondsPerLightAu } from '../src/utils/astronomyUnits';
import { toEquatorial } from '../src/utils/trajectory';
import { supplyTestTextures } from './support/textures';

test('uses the near-encounter samples and a common equatorial frame', () => {
  const titan = missionFlybys.cassini!;
  const offset = getFlybyOffset(titan.spacecraft, titan.target, new Date(titan.closest));
  expect(offset).not.toBeNull();
  expect(Math.abs(offset!.length() - titan.bodyRadiusKm - 1174)).toBeLessThan(80);
  const equatorial = toEquatorial([0, 1, 0]);
  expect(equatorial[2]).toBeCloseTo(0.397777, 5);
  expect(secondsPerLightAu).toBeCloseTo(499.0048, 3);
});

test('sets the 3D scene to the mission encounter instant', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T18:00:00Z&body=voyager2&play=0');
  await expect(page.getByRole('img', { name: 'Voyager 2 trajectory relative to Neptune' })).toBeVisible();
  await expect(page.getByText('1.18 Neptune radii from center')).toBeVisible();
  await page.getByRole('button', { name: 'Closest approach' }).click();
  await expect(page.getByRole('region', { name: 'Simulation timeline' }).locator('time')).toHaveAttribute('datetime', '1989-08-25T03:56:36.000Z');
  await expect(page.getByText('One-way signal time')).toBeVisible();
  await expect(page).toHaveURL(/[?&]paths=1(&|$)/);
});
