import { expect, test } from '@playwright/test';
import { getMoonGeometry, getMoonPerspective } from '../src/utils/moonPerspectives';

const reference = new Date('2026-01-01T00:00:00Z');
const amsterdam = { latitude: 52.3676, longitude: 4.9041, timeZone: 'Europe/Amsterdam' };
const capeTown = { latitude: -33.9249, longitude: 18.4241, timeZone: 'Africa/Johannesburg' };
const separation = (left: number, right: number) => Math.abs((left - right + 540) % 360 - 180);

test('matches NASA’s lunar geometry and changes display roll with the local horizon', () => {
  const geometry = getMoonGeometry(reference);
  const geocentricKm = geometry.geocentric.length() * 149_597_870.7;
  // NASA SVS Moon Phase and Libration 2026, January 1 at 00:00 UTC.
  expect(Math.abs(geocentricKm - 361_045)).toBeLessThan(60);
  expect(Math.abs(geometry.subEarth.latitude - (-6.556))).toBeLessThan(0.3);
  expect(Math.abs(geometry.subEarth.longitude - (-1.279))).toBeLessThan(0.3);

  const localLeft = getMoonPerspective(geometry, amsterdam, 'horizon');
  const localRight = getMoonPerspective(geometry, capeTown, 'horizon');
  const northLeft = getMoonPerspective(geometry, amsterdam, 'celestial');
  const northRight = getMoonPerspective(geometry, capeTown, 'celestial');
  expect(Math.abs(localLeft.illuminated - 0.914)).toBeLessThan(0.012);
  expect(localLeft.illuminated).toBe(northLeft.illuminated);
  expect(localLeft.altitude).toBe(northLeft.altitude);
  expect(separation(localLeft.northAngle, localRight.northAngle)).toBeGreaterThan(70);
  expect(separation(northLeft.northAngle, northRight.northAngle)).toBeLessThan(3);
  expect(separation(northLeft.northAngle, 360 - 349.893)).toBeLessThan(2);
});

test('compares two lunar views, changes alignment, jumps to a phase and opens Sky', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?view=moon-perspectives&date=2026-01-01T00:00:00Z&play=0');
  await expect(page.getByRole('heading', { name: 'One Moon, two horizons' })).toBeVisible();
  await expect(page.locator('.moon-pair-canvas canvas')).toHaveCount(1);
  const caption = page.locator('.moon-perspective-figure figcaption');
  await expect(caption).toHaveText(/Waxing gibbous · [0-9]+° between lunar north directions/);
  const previous = await caption.textContent();

  await page.getByRole('button', { name: 'Celestial north up' }).click();
  await expect(caption).not.toHaveText(previous ?? '');
  await page.getByRole('combobox', { name: 'Right observer' }).selectOption('Sydney');
  await expect(page.getByRole('button', { name: 'Open Sydney in Sky' })).toBeVisible();
  await page.getByRole('button', { name: 'Next first quarter' }).click();
  await expect(caption).toHaveText(/^First quarter/);
  const time = page.getByLabel('Scene time · UTC');
  const phaseTime = await time.inputValue();
  await page.getByRole('combobox', { name: 'Right observer' }).selectOption('Cape Town');
  await page.getByRole('button', { name: 'Both above horizon' }).click();
  await expect(time).not.toHaveValue(phaseTime);
  await expect(page.getByRole('region', { name: 'Left observer readings' })).toContainText('Moon above horizon');
  await expect(page.getByRole('region', { name: 'Right observer readings' })).toContainText('Moon above horizon');
  await page.getByRole('combobox', { name: 'Right observer' }).selectOption('Sydney');

  await page.getByRole('button', { name: 'Open Sydney in Sky' }).click();
  await expect(page.getByRole('heading', { name: 'Tonight from here' })).toBeVisible();
  await expect(page.getByLabel('Altitude chart target')).toHaveValue('moon');
  await expect(page.locator('.observer-heading')).toContainText('Sydney');
});
