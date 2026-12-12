import { expect, test } from '@playwright/test';
import { Body, GeoVector } from 'astronomy-engine';
import { Quaternion, Vector3 } from 'three';
import { setPlanetOrientation } from '../src/utils/planetOrientation';
import { supplyTestTextures } from './support/textures';

test.use({ reducedMotion: 'reduce' });

test('keeps the lunar prime meridian on the side facing Earth', () => {
  const date = new Date('2027-01-19T00:00:00Z');
  const moon = GeoVector(Body.Moon, date, true);
  const towardsEarth = new Vector3(-moon.x, -moon.y, -moon.z).normalize();
  const orientation = new Quaternion();
  setPlanetOrientation(Body.Moon, date, orientation);
  expect(new Vector3(1, 0, 0).applyQuaternion(orientation).dot(towardsEarth)).toBeGreaterThan(0.98);
});

test('loads lunar detail on approach and updates Saturn ring opening with time', async ({ page }) => {
  await supplyTestTextures(page);
  await page.goto('/?date=2026-12-12T12:00:00Z&play=0');
  await page.getByRole('button', { name: 'Moon', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Lunar landmarks' })).toBeVisible();
  await page.getByLabel('Center the Moon on').selectOption({ label: 'Tycho' });
  await expect(page.getByText('A young impact crater', { exact: false })).toBeVisible();
  await expect.poll(() => page.evaluate(() => performance.getEntriesByName(location.origin + '/textures/moon-lroc-close.webp').length)).toBeGreaterThan(0);

  await page.goto('/?body=saturn&date=2026-12-12T12:00:00Z&play=0');
  const opening = page.getByText(/Opening from Earth/).locator('..');
  const initial = await opening.innerText();
  await page.getByLabel('Inspect a ring or division').selectOption({ label: 'A ring' });
  await expect(page.getByText(/122,340–136,780 km/)).toBeVisible();
  await page.getByLabel('Choose simulation date').fill('2031-12-12');
  await expect(opening).not.toHaveText(initial);
});
